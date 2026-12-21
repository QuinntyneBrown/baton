// Acceptance Test
// Traces to: L2-035, L2-036, L2-037, L2-043
// Description: Verify no private data survives a rejected dependency or session teardown.
import { test, expect } from '@playwright/test';
test.beforeEach(async ({ context }) => {
  await context.route('https://tutti.local/api/jobs**', (r) => r.fulfill({ json: { items: [] } }));
});
test.use({ channel: 'chrome', baseURL: 'https://baton.local' });
test.beforeEach(async ({ page }) => {
  await page.route('https://tutti.local/api/client', (r) =>
    r.fulfill({ json: { id: 'a', name: 'Studio' } }),
  );
  await page.goto('/connect');
  await page.locator('#tok').fill('tutti_' + 'x'.repeat(43));
  await page.locator('[type=submit]').click();
});
test('L2-035.3 L2-036.4 L2-037.1 removes private data and masks dependency refusals', async ({
  page,
}) => {
  const marker = 'PRIVATE-PROMPT-035';
  const events: string[] = [];
  page.on('console', (m) => events.push(m.text()));
  page.on('request', (r) => events.push(r.url()));
  await page.route('https://tutti.local/api/jobs', (r) =>
    r.fulfill({ status: 400, json: { errors: { dependsOn: ['There is no job foreign-id.'] } } }),
  );
  await page.locator('.composer__text').fill(marker);
  await page.locator('.composer__text').press('Enter');
  await expect(page.locator('.composer__error')).toHaveText(
    'Job unavailable. Check the prerequisites.',
    { timeout: 2000 },
  );
  await page.getByRole('button', { name: /Sign out and/ }).click();
  await page.getByRole('dialog').getByText('Sign out', { exact: true }).click();
  await page.waitForURL('/connect');
  const storage = await page.context().storageState({ indexedDB: true });
  expect(JSON.stringify(storage)).not.toContain(marker);
  expect(JSON.stringify(storage)).not.toContain('tutti_' + 'x'.repeat(43));
  expect(events.join(' ')).not.toContain(marker);
});
test('L2-043.1 L2-043.2 L2-037.4 records only safe transport and recovery metadata', async ({
  page,
}) => {
  await page.waitForURL('/new');
  const inspect = () =>
    page.evaluate(() =>
      performance.getEntriesByName('baton.operation').map((e) => (e as PerformanceMark).detail),
    );
  const marker = 'PRIVATE-043';
  let offline = true;
  await page.route('https://tutti.local/api/client', (r) =>
    offline ? r.abort() : r.fulfill({ json: { id: 'a', name: 'Studio' } }),
  );
  await page.route('https://tutti.local/api/jobs', (r) =>
    r.fulfill({ status: 400, json: { errors: { prompt: [marker] } } }),
  );
  await page.locator('.composer__text').fill(marker);
  await page.locator('.composer__text').press('Enter');
  await expect(page.locator('.composer__error')).toHaveText(marker);
  await page.evaluate(() => window.dispatchEvent(new Event('offline')));
  await expect(page.locator('.banner--danger')).toBeVisible();
  offline = false;
  await page.getByRole('button', { name: 'Check connection' }).click();
  await expect(page.locator('.banner--success')).toBeVisible();
  const entries = await inspect();
  expect(entries).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ operation: 'identity', outcome: 'network' }),
      expect.objectContaining({ operation: 'submit', status: 400, outcome: 'rejected' }),
      expect.objectContaining({ operation: 'recovery', updates: 0, duration: expect.any(Number) }),
    ]),
  );
  expect(JSON.stringify(entries)).not.toMatch(/PRIVATE|https:|tutti_|Bearer/);
  for (const e of entries) {
    expect(e.version).toMatch(/^\d+\.\d+\.\d+$/);
    expect(e.duration).toBeGreaterThanOrEqual(0);
    expect(e.retries).toBeGreaterThanOrEqual(0);
    expect(Date.parse(e.timestamp)).toBeGreaterThan(0);
  }
});
