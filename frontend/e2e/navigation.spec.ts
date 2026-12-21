// Acceptance Test
// Traces to: L2-007, L2-038, L2-040
// Description: Check public recovery, guarded navigation and responsive layout.
import { test, expect } from '@playwright/test';
test.beforeEach(async({context})=>{
  await context.route('https://tutti.local/api/jobs**', r=>r.fulfill({json:{items:[]}}));
});
test.use({ channel: 'chrome', baseURL: 'https://baton.local' });

test('L2-007.4 L2-007.1 L2-038.1 L2-038.2 L2-038.3 L2-040.1 guards navigation', async ({
  page,
}) => {
  await page.route('https://tutti.local/api/client', (route) =>
    route.fulfill({ json: { name: 'Studio', id: 'a' } }),
  );
  await page.goto('/missing');
  await expect(page.locator('h1')).toContainText('isn’t part');
  await page.getByRole('link', { name: 'New job' }).click();
  await expect(page).toHaveURL(/\/connect$/);
  await page.locator('#tok').fill('tutti_' + 'a'.repeat(43));
  await page.locator('[type=submit]').click();
  await expect(page).toHaveURL(/\/new$/);
  const nav = page.getByRole('navigation', { name: 'Workspace' });
  for (const width of [320, 767, 768, 991, 992, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    if (width < 992) {
      const menu = page.getByRole('button', { name: 'Navigation' });
      await menu.click();
      await expect(nav).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(menu).toBeFocused();
      await expect(nav).toBeHidden();
    } else await expect(nav).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
  }
  await nav.getByRole('link', { name: /Connection/ }).click();
  await expect(nav.locator('[aria-current=page]')).toContainText('Studio');
  await page.goBack();
  await expect(page.locator('.newjob')).toBeVisible();
  await page.goto('/missing');
  await page.getByRole('link', { name: 'New job' }).click();
  await expect(page.locator('.newjob')).toBeVisible();
});
