// Acceptance Test
// Traces to: L2-002, L2-006, L2-035
// Description: Guard private content through initial verification and a delayed restart.
import { test, expect } from '@playwright/test';

test.beforeEach(async({context})=>{
  await context.route('https://tutti.local/api/jobs**', r=>r.fulfill({json:{items:[]}}));
});
test.use({ channel: 'chrome', baseURL: 'https://baton.local' });

test('L2-035.1 L2-002.1 L2-035.2 guards entry and rejected restore', async ({ page }) => {
  let calls = 0;
  const gate = Promise.withResolvers<void>();
  await page.route('https://tutti.local/api/client', async (route) => {
    if (++calls === 1) return route.fulfill({ json: { id: '1', name: 'Studio' } });
    await gate.promise;
    return route.fulfill({ status: 401 });
  });
  await page.goto('/new');
  await expect(page).toHaveURL(/\/connect$/);
  expect(calls).toBe(0);
  await page.clock.install();
  await page.clock.pauseAt(new Date(Date.now() + 2000));
  await page.locator('#tok').fill('tutti_' + 'a'.repeat(43));
  await page.locator('[type=submit]').click();
  await expect
    .poll(async () => {
      await page.clock.runFor(1);
      return page.getByRole('status').textContent();
    })
    .toContain('Studio');
  await page.clock.runFor(598);
  await expect(page).toHaveURL(/\/connect$/);
  await page.clock.runFor(2);
  await expect(page).toHaveURL(/\/new$/);
  await page.clock.resume();
  await expect(page.locator('h1')).toHaveText('What should Tutti build?');
  await page.reload();
  await expect.poll(() => calls).toBe(2);
  await expect(page.locator('body')).not.toContainText('Studio');
  await expect(page.locator('.newjob')).toHaveCount(0);
  gate.resolve();
  await expect(page).toHaveURL(/\/connect$/);
  await expect(page.getByRole('alert')).toContainText('revoked');
  await page.getByRole('button', { name: 'Sign in again' }).click();
  await expect(page.locator('#tok')).toHaveValue('');
  await page.reload();
  await expect(page.locator('#tok')).toBeVisible();
  expect(calls).toBe(2);
});

test('L2-002.2 L2-002.3 L2-002.4 limits retries and never saves failures', async ({ page }) => {
  let calls = 0;
  await page.route('https://tutti.local/api/client', (route) => {
    if (++calls === 1)
      return route.fulfill({
        status: 429,
        headers: { 'Retry-After': '42', 'Access-Control-Expose-Headers': 'Retry-After' },
      });
    if (calls === 2) return route.abort();
    return route.fulfill({ status: 401 });
  });
  await page.goto('/connect');
  await page.clock.install();
  const submit = page.locator('[type=submit]');
  await page.locator('#tok').fill('tutti_' + 'x'.repeat(43));
  await submit.click();
  await expect(page.getByRole('status')).toContainText('0:42');
  await page.clock.fastForward(41000);
  await expect(submit).toBeDisabled();
  await page.locator('form').evaluate((form) => (form as HTMLFormElement).requestSubmit());
  expect(calls).toBe(1);
  await page.clock.fastForward(1000);
  await expect(page.getByRole('status')).toContainText('0:00');
  await expect(submit).toBeEnabled();
  expect(calls).toBe(1);
  await submit.click();
  await expect(page.getByRole('status')).toContainText('tutti.local');
  await submit.click();
  await expect(page.locator('#tok')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.getByRole('status')).toContainText('new token');
  await page.reload();
  await expect(page.locator('#tok')).toHaveValue('');
  expect(calls).toBe(3);
});

test('L2-006.1 L2-006.2 L2-006.3 L2-035.5 signs out every tab offline', async ({
  page,
  context,
}) => {
  let calls = 0;
  await context.route('https://tutti.local/api/client', (route) => {
    calls++;
    return route.fulfill({ json: { id: '1', name: 'Studio' } });
  });
  await page.goto('/connect');
  await page.locator('#tok').fill('tutti_' + 'a'.repeat(43));
  await page.locator('[type=submit]').click();
  const trigger = page.getByRole('button', { name: 'Sign out and forget token' });
  await trigger.click({ timeout: 3000 });
  const dialog = page.getByRole('dialog', { name: /tutti.local/ });
  await expect(dialog).toContainText('keep running');
  await expect(dialog).toContainText('same token');
  await page.getByText('Stay signed in').click();
  await expect(trigger).toBeFocused();
  const other = await context.newPage();
  await other.goto('https://baton.local/new');
  await expect(other.locator('.newjob')).toContainText('Studio');
  await other.locator('a.skip-link').focus();
  await other.keyboard.press('Enter');
  await expect(other).toHaveURL(/\/new#main$/);
  await trigger.click();
  await expect(dialog).toBeVisible();
  const before = calls;
  await context.setOffline(true);
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Sign out', exact: true }).click();
  for (const tab of [page, other]) {
    await expect(tab).toHaveURL(/\/connect$/);
    await expect(tab.locator('body')).not.toContainText('Studio');
    await expect(tab.getByRole('status')).toContainText('Signed out');
  }
  expect(calls).toBe(before);
  await context.setOffline(false);
  await other.goBack();
  await expect(other.locator('#tok')).toBeVisible();
  await page.reload();
  await expect(page.locator('#tok')).toHaveValue('');
  expect(calls).toBe(before);
});

test('L2-035.5 a delayed identity cannot restore a signed-out tab', async ({ page, context }) => {
  const pending = Promise.withResolvers<void>();
  const release = Promise.withResolvers<void>();
  let calls = 0;
  await context.route('https://tutti.local/api/client', async (route) => {
    if (++calls === 2) {
      pending.resolve();
      await release.promise;
    }
    await route.fulfill({ json: { id: '1', name: 'Studio' } });
  });
  await page.goto('/connect');
  await page.locator('#tok').fill('tutti_' + 'a'.repeat(43));
  await page.locator('[type=submit]').click();
  await expect(page.locator('.newjob')).toBeVisible();
  const other = await context.newPage();
  await other.goto('https://baton.local/new');
  await pending.promise;
  await page.getByRole('button', { name: 'Sign out and forget token' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Sign out', exact: true }).click();
  await expect(other.getByRole('status')).toContainText('Signed out');
  release.resolve();
  await expect(other.locator('#tok')).toHaveValue('');
  await other.reload();
  await expect(other.locator('#tok')).toBeVisible();
  expect(calls).toBe(2);
});
