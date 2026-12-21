// Acceptance Test
// Traces to: L2-019, L2-021, L2-037
// Description: Inspect paged job history without rendering untrusted markup.
import { test, expect } from '@playwright/test';
test.use({ channel: 'chrome', baseURL: 'https://baton.local' });
const rows = ['Running', 'Queued', 'Blocked', 'Succeeded', 'Failed', 'Cancelled', 'Succeeded'].map(
  (status, i) => ({
    jobId: 'abcd1234-0000-0000-0000-00000000000' + i,
    status,
    kind: 'review',
    title: i ? 'Review ' + i : '<img src=x onerror=alert(1)>',
    createdAt: new Date(Date.now() - i * 60000).toISOString(),
    reason: i === 4 ? 'Timed out' : undefined,
  }),
);
test.beforeEach(async ({ page }) => {
  await page.route('https://tutti.local/api/client', (r) =>
    r.fulfill({ json: { id: 'a', name: 'Studio' } }),
  );
  await page.goto('/connect');
  await page.locator('#tok').fill('tutti_' + 'x'.repeat(43));
  await page.locator('[type=submit]').click();
});
test('L2-019.1 L2-019.2 L2-021.1 L2-037.1 merges overlapping pages by full id', async ({
  page,
}) => {
  const gate = Promise.withResolvers<void>();
  await page.route('https://tutti.local/api/jobs?*', async (r) => {
    await gate.promise;
    const next = new URL(r.request().url()).searchParams.get('cursor');
    await r.fulfill({
      json:
        next === 'abc+'
          ? { items: rows.slice(3) }
          : { items: rows.slice(0, 4), nextCursor: 'abc+' },
    });
  });
  await page.getByRole('link', { name: 'All jobs' }).click({ timeout: 3000 });
  const main = page.locator('main');
  await expect(main.getByRole('status')).toContainText('Loading');
  gate.resolve();
  await expect(main.locator('.joblist__row')).toHaveCount(7);
  await expect(main.locator('.joblist__row').first()).toContainText('<img');
  await expect(main.locator('img')).toHaveCount(0);
  for (const text of [
    'All 7',
    'In progress 3',
    'Succeeded 2',
    'Failed 1',
    'Cancelled 1',
    'Timed out',
    'abcd1234',
    'review',
  ])
    await expect(main).toContainText(text);
});
test('L2-021.2 L2-021.3 retry distinguishes failure and empty history', async ({ page }) => {
  let calls = 0;
  await page.route('https://tutti.local/api/jobs?*', (r) =>
    ++calls === 1 ? r.abort() : r.fulfill({ json: { items: [] } }),
  );
  await page.getByRole('link', { name: 'All jobs' }).click();
  await expect(page.getByRole('link', { name: 'Check connection' })).toHaveAttribute(
    'href',
    '/connection',
  );
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.locator('main')).toContainText('No jobs yet');
  await page.locator('main').getByText('New job').click();
  await expect(page).toHaveURL(/\/new$/);
});
