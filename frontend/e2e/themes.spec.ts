// Acceptance Test
// Traces to: L2-039, L2-040
// Description: Check brand palettes and keyboard operation in the deployed shell.
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

test.beforeEach(async ({ context }) => {
  await context.route('https://tutti.local/api/jobs**', (r) => r.fulfill({ json: { items: [] } }));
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

test('L2-040.2 L2-040.3 exposes validation, modal focus and live regions to keyboard users', async ({
  page,
}) => {
  await page.route('https://tutti.local/api/client', (r) =>
    r.fulfill({ json: { name: 'Studio', id: 'sample' } }),
  );
  await page.goto('/connect');
  await page.locator('#tok').fill('tutti_' + 'x'.repeat(43));
  await page.locator('[type=submit]').press('Enter');
  const editor = page.locator('.composer__text');
  await expect(editor).toBeVisible();
  await page.getByRole('link', { name: /Connection for/ }).press('Enter');
  await expect(page.locator('app-connection main')).toBeFocused();
  for (const name of ['Change address', 'Replace token', 'Sign out and forget token']) {
    const trigger = page.getByRole('button', { name, exact: true });
    await trigger.press('Enter');
    const dialog = page.getByRole('dialog');
    await expect(dialog).toHaveAccessibleName(name.startsWith('Sign') ? /Sign out/ : name);
    for (const key of ['Tab', 'Tab', 'Tab', 'Tab', 'Tab', 'Shift+Tab']) {
      await page.keyboard.press(key);

      await expect(dialog.locator(':focus')).toHaveCount(1);
    }
    if (!name.startsWith('Sign')) {
      const input = dialog.locator('input');
      await input.fill('bad');
      await dialog
        .getByRole('button', { name: name === 'Change address' ? 'Check and save' : name })
        .press('Enter');
      await expect(input).toHaveAccessibleDescription(/Enter/, { timeout: 1000 });
      await expect(input).toHaveAttribute('aria-invalid', 'true');
    }
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
  }
  await page.getByRole('link', { name: 'New job' }).press('Enter');
  await editor.fill('Writing');
  await expect(page.locator('.toast-region')).toHaveAttribute('aria-live', 'polite');
  await expect(editor).toBeFocused();
});
