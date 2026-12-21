// Acceptance Test
// Traces to: L2-003, L2-043
// Description: Verify public connection details, a single pending check and outage recovery.
import { test, expect } from '@playwright/test';
import { version } from '../package.json';

test.beforeEach(async({context})=>{
  await context.route('https://tutti.local/api/jobs**', r=>r.fulfill({json:{items:[]}}));
});
test.use({ channel: 'chrome', baseURL: 'https://baton.local' });

test('L2-003.1 L2-003.2 L2-003.3 L2-043.3 retains settings and recovers', async ({ page }) => {
  const id = 'dc8f2619-970f-4bbf-aff0-3b040d927e2a';
  const token = 'tutti_' + 'a'.repeat(43);
  const gate = Promise.withResolvers<void>();
  let calls = 0;
  await page.route('https://tutti.local/api/client', async (route) => {
    if (++calls === 2) {
      await gate.promise;
      return route.abort();
    }
    return route.fulfill({ json: { name: 'Studio', id } });
  });
  await page.goto('/connect');
  await page.locator('#tok').fill(token);
  await page.locator('[type=submit]').click();
  await page.getByRole('link', { name: /Connection/ }).click({ timeout: 3500 });
  await expect(page).toHaveURL(/\/connection$/);
  const main = page.locator('main');
  for (const value of [
    'Studio',
    id,
    'https://tutti.local',
    '••••',
    'Last checked',
    'Baton ' + version,
  ])
    await expect(main).toContainText(value);
  await expect(main).not.toContainText(token);
  await expect(page.getByRole('switch')).toBeDisabled();
  const check = page.getByRole('button', { name: 'Check', exact: true });
  await check.click();
  await expect(check).toBeDisabled();
  await expect(main).toContainText('Checking');
  await expect(main).toContainText(id);
  expect(calls).toBe(2);
  gate.resolve();
  await expect(main).toContainText('Unreachable');
  await expect(main).toContainText(id);
  await check.click();
  await expect(main.getByRole('status').first()).toHaveText('Connected');
  expect(calls).toBe(3);
  await page.reload();
  await expect(page.locator('h1')).toHaveText('Connection');
});
