// Acceptance Test
// Traces to: L2-039, L2-040
// Description: Check brand palettes and keyboard operation in the deployed shell.
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

test.beforeEach(async({context})=>{
  await context.route('https://tutti.local/api/jobs**', r=>r.fulfill({json:{items:[]}}));
});
test.use({ channel: 'chrome', baseURL: 'https://baton.local' });

test('L2-039.1 L2-039.2 L2-040.1 toggles accessible palettes from Connect and New job', async ({
  page,
}) => {
  const pairs = JSON.parse(
    readFileSync('../docs/design-system/tokens/contrast-pairs.json', 'utf8'),
  ).pairs;
  await page.route('https://tutti.local/api/client', (route) =>
    route.fulfill({ json: { id: 'a', name: 'Studio' } }),
  );
  await page.goto('/connect');
  const toggle = page.getByRole('button', { name: 'Light theme' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('.mock-bar,.mock-note')).toHaveCount(0);
  await page.keyboard.press('Tab');
  await expect(page.locator('.skip-link')).toBeFocused();
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    for (const theme of ['light', 'dark']) {
      await toggle.focus();
      await page.keyboard.press('Space');
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      await expect(toggle).toHaveAttribute('aria-pressed', String(theme === 'light'));
      const failures = await page.evaluate((pairs) => {
        const styles = getComputedStyle(document.documentElement);
        function luminance(name: string) {
          const hex = styles.getPropertyValue(name).trim();
          if (!/^#[0-9a-f]{6}$/i.test(hex)) throw Error(name + ' ' + hex);
          return [0.2126, 0.7152, 0.0722].reduce((sum, k, i) => {
            const c = parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255;
            return sum + k * (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
          }, 0);
        }
        return pairs.filter(({ fg, bg, min }) => {
          const a = luminance(fg),
            b = luminance(bg);
          return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) < min;
        });
      }, pairs);
      expect(failures).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width,
      );
    }
  }
  await toggle.click();
  await page.reload();
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#tok').fill('tutti_' + 'x'.repeat(43));
  await page.locator('[type=submit]').click();
  await expect(page.locator('.newjob')).toContainText('Studio');
  await toggle.press('Enter');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});
