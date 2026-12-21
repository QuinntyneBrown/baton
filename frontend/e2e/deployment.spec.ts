// Acceptance Test
// Traces to: L2-043, L2-001
// Description: Verify the installed release in a fresh browser with standard certificate trust.
import { test, expect } from '@playwright/test';
import { version } from '../package.json';

test.use({ channel: 'chrome' });

test('L2-043.3 L2-001.1 serves the deployed version on direct navigation', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  for (const path of ['/', '/connect', '/new', '/jobs', '/connection']) {
    const response = await page.goto('https://baton.local' + path);
    expect(response?.status()).toBe(200);
    await expect(page.locator('link[rel=stylesheet][onload]')).toHaveCount(0);
    await expect(page.locator('link[rel=stylesheet]')).toHaveAttribute(
      'href',
      /^styles-[\w-]+\.css$/,
    );
    await expect(page.locator('script[src^=main-]')).toHaveCount(1);
    await expect(page.locator('.auth')).toHaveCSS('display', 'grid');
    await expect(page.getByText('Baton ' + version, { exact: true })).toBeVisible();
    await expect(page.getByLabel('Tutti address')).toHaveValue('https://tutti.local');
    await expect(page.getByLabel('Client token', { exact: true })).toHaveAttribute(
      'type',
      'password',
    );
  }
  expect(errors).toEqual([]);
});
