// Acceptance Test
// Traces to: L2-035, L2-036, L2-037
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
