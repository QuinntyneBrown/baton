// Acceptance Test
// Traces to: L2-024, L2-036, L2-037, L2-008
// Description: Follow authenticated execution updates.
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
const jobId = 'abcd1234-1234-1234-1234-123456789012';
const api = 'https://tutti.local/api/jobs/' + jobId;
const job = {
  jobId,
  status: 'Running',
  nodeName: 'Studio Mac',
  attemptCount: 1,
  startedAt: '2026-01-01T00:00:00Z',
  draft: { title: 'Compile', prompt: 'Run build', kind: 'implement', timeLimitSeconds: 2700 },
};
test('L2-024.1 L2-024.2 L2-024.3 L2-024.4 L2-036.3 L2-037.1 L2-037.3 L2-008.3 streams ordered events to completion', async ({
  page,
}) => {
  await page.waitForURL('/new');
  await page.clock.setFixedTime(new Date('2026-01-01T00:04:12Z'));
  let done = false;
  await page.route(api, (r) =>
    r.fulfill({
      json: done ? { ...job, status: 'Succeeded', completedAt: '2026-01-01T00:04:13Z' } : job,
    }),
  );
  await page.route('https://tutti.local/api/jobs?*', (r) =>
    r.fulfill({
      json: {
        items: [
          {
            ...job,
            title: 'Compile',
            createdAt: job.startedAt,
            status: done ? 'Succeeded' : 'Running',
          },
        ],
      },
    }),
  );
  const release = Promise.withResolvers<void>();
  await page.route(api + '/events', async (r) => {
    expect(r.request().headers()['authorization']).toMatch(/^Bearer tutti_/);
    expect(r.request().headers()['accept']).toBe('text/event-stream');
    await release.promise;
    done = true;
    const body =
      [
        ': keepalive',
        'event: status\nid: 1-0-0\ndata: ' +
          JSON.stringify({ jobId, status: 'Running', attempt: 2, computer: 'Studio Mac' }),
        'event: output\ndata: {',
        'event: output\nid: 1-1-0\ndata: ' +
          JSON.stringify({ line: 'café <img src=x>', at: job.startedAt }),
        'event: status\nid: 2-1-0\ndata: ' + JSON.stringify({ jobId, status: 'Succeeded' }),
      ].join('\r\n\r\n') + '\r\n\r\n';
    await r.fulfill({ contentType: 'text/event-stream', body });
  });
  await page.goto('/jobs/' + jobId);
  const main = page.locator('main');
  await expect(main).toContainText('4:12');
  await expect(main).toContainText('Studio Mac');
  await expect(main).toContainText('Attempt 2');
  await expect(page.getByRole('progressbar')).toHaveAccessibleName(/4:12 of 45:00/);
  await expect(main).toContainText('9%');
  await page.clock.setFixedTime(new Date('2026-01-01T01:00:00Z'));
  await expect(main).toContainText('100%');
  release.resolve();
  await expect(main.locator('.status')).toHaveText('Succeeded');
  await expect(main.locator('.log__text')).toHaveText(['Running', 'café <img src=x>', 'Succeeded']);
  await expect(main.locator('.log__count')).toContainText('3');
  await expect(main.locator('img')).toHaveCount(0);
  await expect(main).toContainText('unreadable');
  await expect(main).toContainText('4:13');
  await expect(page.getByRole('list', { name: 'Earlier' })).toContainText('Compile');
});
