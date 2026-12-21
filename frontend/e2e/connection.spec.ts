// Acceptance Test
// Traces to: L2-003, L2-043, L2-034, L2-037, L2-005, L2-035, L2-036, L2-004
// Description: Verify public connection details, a single pending check and outage recovery.
import { test, expect } from '@playwright/test';
import { version } from '../package.json';

test.beforeEach(async ({ context }) => {
  await context.route('https://tutti.local/api/jobs**', (r) => r.fulfill({ json: { items: [] } }));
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
  await expect(page.getByRole('switch')).toHaveAttribute('aria-checked', 'false');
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

test('L2-034.1 L2-034.2 L2-034.3 L2-034.4 L2-037.4 opts into private device alerts only on activation', async ({
  page,
}) => {
  await page.clock.install();
  await page.addInitScript(() => {
    const state = window as any;
    state.sent = [];
    state.requests = 0;
    Object.defineProperty(document, 'hidden', { get: () => !!state.hidden });
    state.Notification = class {
      static permission = 'default';
      static async requestPermission() {
        state.requests++;
        return (this.permission = state.allow ? 'granted' : 'denied');
      }
      constructor(
        public title: string,
        public options: unknown,
      ) {
        state.sent.push(this);
      }
      close() {}
    };
  });
  const id = 'abababab-1111-1111-1111-111111111111';
  let status = 'Running';
  await page.route('https://tutti.local/api/client', (r) =>
    r.fulfill({ json: { id: 'a', name: 'Studio' } }),
  );
  await page.route('https://tutti.local/api/jobs?*', (r) =>
    r.fulfill({
      json: {
        items: [
          { jobId: id, status, title: 'PRIVATE MARKER', createdAt: new Date().toISOString() },
        ],
      },
    }),
  );
  await page.goto('/connect');
  await page.locator('#tok').fill('tutti_' + 'x'.repeat(43));
  await page.locator('[type=submit]').click();
  await page.getByRole('button', { name: 'Turn on' }).click({ timeout: 3000 });
  await expect(page.getByText(/permission denied/i)).toBeVisible();
  await page.getByRole('link', { name: /Connection/ }).click();
  const toggle = page.getByRole('switch');
  await expect(toggle).toHaveAttribute('aria-checked', 'false');
  await page.evaluate(() => {
    (Notification as any).permission = 'default';
    (window as any).allow = true;
  });
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-checked', 'true');
  await page.evaluate(() => {
    (window as any).hidden = true;
  });
  status = 'Succeeded';
  await page.clock.fastForward(15000);
  await expect.poll(() => page.evaluate(() => (window as any).sent.length)).toBe(1);
  await page.clock.fastForward(15000);
  expect(await page.evaluate(() => JSON.stringify((window as any).sent))).not.toContain('PRIVATE');
  await page.evaluate(() => (window as any).sent[0].onclick());
  await expect(page).toHaveURL('/jobs/' + id);
  await page.getByRole('link', { name: /Connection/ }).click();
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-checked', 'false');
  await page.getByRole('button', { name: /Sign out and/ }).click();
  await page.getByRole('dialog').getByText('Sign out', { exact: true }).click();
  await page.waitForURL('/connect');
  await page.evaluate(() => (window as any).sent[0].onclick());
  await expect(page).toHaveURL('/connect');
});
test('L2-034.2 retains settings on browsers without device notifications', async ({ page }) => {
  await page.addInitScript(() => {
    delete (window as any).Notification;
  });
  await page.route('https://tutti.local/api/client', (r) =>
    r.fulfill({ json: { id: 'a', name: 'Studio' } }),
  );
  await page.goto('/connect');
  await page.locator('#tok').fill('tutti_' + 'x'.repeat(43));
  await page.locator('[type=submit]').click();
  await page.getByRole('link', { name: /Connection/ }).click();
  await page.getByRole('switch').click();
  await expect(page.getByText(/unsupported/)).toBeVisible();
  await expect(page.getByRole('switch')).toHaveAttribute('aria-checked', 'false');
});
test('L2-005.1 L2-005.2 L2-005.3 L2-005.4 L2-035.5 L2-036.1 verifies before switching clients across tabs', async ({
  page,
  context,
}) => {
  const next = 'tutti_' + 'b'.repeat(43);
  const gate = Promise.withResolvers<void>();
  let calls = 0;
  await context.route('https://tutti.local/api/client', async (r) => {
    if (r.request().headers()['authorization'] === 'Bearer ' + next) {
      if (++calls === 1) return r.fulfill({ status: 401 });
      await gate.promise;
      return r.fulfill({ json: { id: 'b', name: 'Second client' } });
    }
    return r.fulfill({ json: { id: 'a', name: 'First client' } });
  });
  await page.goto('/connect');
  await page.locator('#tok').fill('tutti_' + 'a'.repeat(43));
  await page.locator('[type=submit]').click();
  await page.locator('.composer__text').fill('Prior draft');
  const other = await context.newPage();
  await other.goto('https://baton.local/new');
  await expect(other.locator('.newjob')).toBeVisible();
  await page.getByRole('link', { name: /Connection/ }).click();
  const trigger = page.getByRole('button', { name: 'Replace token' });
  const dialog = page.getByRole('dialog');
  const token = dialog.getByLabel('New client token');
  await trigger.click({ timeout: 2000 });
  await token.fill('tutti_' + 'b'.repeat(36));
  await dialog.getByRole('button', { name: 'Replace token' }).click();
  await expect(dialog).toContainText('36 of 43');
  await dialog.getByText('Cancel').click();
  await trigger.click();
  await expect(token).toHaveValue('');
  await token.fill(next);
  await expect(token).toHaveAttribute('type', 'password');
  await dialog.getByRole('button', { name: 'Replace token' }).click();
  await dialog.getByText('Try again').click();
  await expect(dialog.getByText('Checking token…')).toBeDisabled();
  expect(calls).toBe(2);
  gate.resolve();
  await expect(page.locator('main')).toContainText('Second client');
  await expect(other).toHaveURL(/\/connect$/);
  await page.getByRole('link', { name: 'New job' }).click();
  await expect(page.locator('.composer__text')).toHaveValue('');
  await page.reload();
  await expect(page.locator('main')).toContainText('Second client');
});
test('L2-004.1 L2-004.2 L2-004.3 L2-004.4 L2-036.2 verifies a trusted alias and rejects redirects', async ({
  page,
}) => {
  const alias = 'https://tutti.local:9443';
  let calls = 0,
    lists = 0;
  const client = { name: 'One', id: 'one' };
  await page.route('https://tutti.local/api/client', (r) => r.fulfill({ json: client }));
  await page.route(alias + '/api/jobs**', (r) => {
    lists++;
    return r.fulfill({ json: { items: [] } });
  });
  const gate = Promise.withResolvers<void>();
  await page.route(alias + '/api/client', async (r) => {
    expect(r.request().headers()['authorization']).toMatch(/^Bearer tutti_/);
    if (++calls === 1) return r.abort('timedout');
    if (calls === 2)
      return r.fulfill({ status: 302, headers: { Location: 'https://tutti.local/api/client' } });
    if (calls === 3) return r.fulfill({ json: { name: 'Two', id: 'two' } });
    await gate.promise;
    return r.fulfill({ json: client });
  });
  await page.goto('/connect');
  await page.locator('#tok').fill('tutti_' + 'x'.repeat(43));
  await page.locator('[type=submit]').click();
  await page.getByRole('link', { name: /Connection/ }).click();
  const trigger = page.getByRole('button', { name: 'Change address' });
  const dialog = page.getByRole('dialog');
  await trigger.click({ timeout: 2000 });
  await dialog.getByText('Cancel').click();
  await trigger.click();
  const field = dialog.getByLabel('New Tutti address');
  await field.fill(alias + '/bad');
  await dialog.getByRole('button', { name: 'Check and save' }).click();
  await expect(dialog).toContainText('HTTPS');
  await field.fill(alias);
  await expect(dialog).toContainText(alias);
  expect(calls).toBe(0);
  await dialog.getByRole('button', { name: 'Check and save' }).click();
  for (let i = 0; i < 3; i++) await dialog.getByText('Try again').click();
  await expect(dialog.getByText('Checking address…')).toBeDisabled();
  await expect.poll(() => calls).toBe(4);
  gate.resolve();
  await expect(dialog).toHaveCount(0);
  await expect(page.locator('main')).toContainText(alias);
  await expect.poll(() => lists).toBeGreaterThan(0);
  await page.reload();
  await expect(page.locator('main')).toContainText(alias);
});
