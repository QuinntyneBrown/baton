// Acceptance Test
// Traces to: L2-024, L2-036, L2-037, L2-008, L2-025, L2-030, L2-014, L2-023, L2-015, L2-026, L2-028, L2-029, L2-027, L2-043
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

test('L2-025.1 L2-025.3 L2-037.1 copies separate text results and handles denial', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.waitForURL('/new');
  const result = { summary: 'Run complete', output: 'First line\n<img src=x>\nLast line' };
  await page.route(api, (r) =>
    r.fulfill({
      json: { ...job, status: 'Succeeded', completedAt: '2026-01-01T00:04:12Z', result },
    }),
  );
  await page.goto('/jobs/' + jobId);
  await page.reload();
  const output = page.locator('.output');
  await expect(output.locator('pre')).toHaveJSProperty('textContent', result.output);
  await expect(output.locator('img')).toHaveCount(0);
  await expect(output).toContainText('4:12');
  await expect(output.locator('time')).toHaveAttribute('datetime', '2026-01-01T00:04:12Z');
  for (const field of ['summary', 'output'] as const) {
    await output.getByText('Copy ' + field).click();
    await expect
      .poll(() => page.evaluate(() => navigator.clipboard.readText()))
      .toBe(result[field]);
  }
  await page.evaluate(() => {
    navigator.clipboard.writeText = async () => {
      throw Error();
    };
  });
  await output.getByText('Copy output').click();
  await expect(page.getByText(/copy it manually/)).toBeVisible();
});

test('L2-030.1 L2-030.2 L2-030.3 resumes with a cursor, replaces expired replay and releases retries', async ({
  page,
}) => {
  await page.waitForURL('/new');
  await page.clock.install();
  let calls = 0;
  const line = (i: number) =>
    'id: 1-' +
    i +
    '-0\nevent: output\ndata: ' +
    JSON.stringify({ at: job.startedAt, line: 'line ' + i }) +
    '\n\n';
  await page.route(api, (r) => r.fulfill({ json: job }));
  await page.route(api + '/events', async (r) => {
    calls++;
    if (calls > 1)
      expect(r.request().headers()['last-event-id']).toBe(calls < 7 ? '1-1-0' : '1-3-0');
    if (calls > 1 && calls < 6) return r.abort();
    const body =
      calls === 1
        ? line(1)
        : calls === 6
          ? line(1) + line(2) + line(3)
          : 'event: reset\ndata: {}\n\n' + line(4);
    await r.fulfill({ contentType: 'text/event-stream', body });
  });
  await page.goto('/jobs/' + jobId);
  await expect(page.getByText(/Reconnecting/)).toBeVisible();
  const lines = page.locator('.log__text');
  await expect(lines).toHaveText(['line 1']);
  for (const [i, delay] of [1000, 2000, 5000, 10000, 10000].entries()) {
    await page.clock.fastForward(delay);
    await expect.poll(() => calls).toBe(i + 2);
    await page.waitForTimeout(60);
  }
  await expect(lines).toHaveText(['line 1', 'line 2', 'line 3']);
  await page.clock.fastForward(1000);
  await expect(lines).toHaveText(['line 4']);
  await page.getByRole('link', { name: 'New job' }).click();
  await page.clock.fastForward(20000);
  expect(calls).toBe(7);
});

test('L2-014.3 L2-014.4 reassigns in place and stops on failure', async ({ page }) => {
  await page.waitForURL('/new');
  let posts = 0;
  await page.route('https://tutti.local/api/jobs', (r) => {
    posts++;
    return r.abort();
  });
  await page.route(api, (r) => r.fulfill({ json: { ...job, status: 'Queued' } }));
  const release = Promise.withResolvers<void>();
  await page.route(api + '/events', async (r) => {
    await release.promise;
    const body = ['Running', 'Running', 'Failed']
      .map(
        (status, i) =>
          'id: ' +
          i +
          '-0-0\nevent: status\ndata: ' +
          JSON.stringify({ jobId, status, computer: i ? 'Second' : 'First', attempt: i ? 2 : 1 }) +
          '\n\n',
      )
      .join('');
    await r.fulfill({ contentType: 'text/event-stream', body });
  });
  await page.goto('/jobs/' + jobId);
  await expect(page.locator('main .status')).toHaveText('Queued');
  await expect(page.getByRole('progressbar')).toHaveCount(0);
  release.resolve();
  await expect(page.locator('main .status')).toHaveText('Failed');
  await expect(page.locator('main')).toContainText('Second · Attempt 2');
  await expect(page.locator('.log__text')).toHaveText(['Running', 'Running', 'Failed']);
  expect(posts).toBe(0);
});

test('L2-023.1 L2-023.2 L2-023.3 L2-015.4 explains waiting and preserves the log on start', async ({
  page,
}) => {
  await page.waitForURL('/new');
  const parent = 'facade00' + jobId.slice(8);
  let status = 'Blocked';
  await page.route('https://tutti.local/api/jobs?*', (r) =>
    r.fulfill({
      json: {
        items: [
          {
            jobId: parent,
            status: 'Failed',
            title: 'Build first',
            node: 'Mac',
            createdAt: job.startedAt,
          },
        ],
      },
    }),
  );
  await page.route(api, (r) =>
    r.fulfill({
      json: {
        ...job,
        status,
        waiting: { message: 'All computers busy' },
        draft: { ...job.draft, dependsOn: [parent] },
      },
    }),
  );
  const gate = Promise.withResolvers<void>();
  await page.route(api + '/events', async (r) => {
    await gate.promise;
    const body = ['Queued', 'Running']
      .map(
        (status, i) =>
          'id: ' + i + '-0-0\nevent: status\ndata: ' + JSON.stringify({ jobId, status }) + '\n\n',
      )
      .join('');
    await r.fulfill({ contentType: 'text/event-stream', body });
  });
  await page.goto('/jobs/' + jobId);
  const main = page.locator('main');
  const link = main.getByRole('link', { name: /Build first/ });
  await expect(link).toHaveAttribute('href', '/jobs/' + parent, { timeout: 2000 });
  await expect(link).toContainText('facade00');
  await expect(link).toContainText('Mac');
  await expect(main).toContainText('cannot start');
  status = 'Queued';
  await page.reload();
  await expect(main).toContainText('Waiting for a computer');
  await expect(main).toContainText('All computers busy');
  await expect(page.getByRole('progressbar')).toHaveCount(0);
  status = 'Running';
  gate.resolve();
  await expect(main.locator('.log__text')).toHaveText(['Queued', 'Running']);
  await expect(main).not.toContainText('Waiting for a computer');
});

test('L2-026.1 L2-026.2 L2-026.3 describes failure, loss history and cancellation facts', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.waitForURL('/new');
  let status = 'Failed';
  await page.route(api, (r) =>
    r.fulfill({
      json: {
        ...job,
        status,
        attemptCount: 2,
        draft: { ...job.draft, maxAttempts: 2, pushBranch: true },
        reason: '<img> worker timeout',
        result: { summary: 'Stopped early', branch: 'tutti/fixture' },
        cancelledBy: { name: 'Studio A' },
        completedAt: job.startedAt,
      },
    }),
  );
  await page.route(api + '/events', (r) =>
    r.fulfill({
      json: [
        {
          type: 'JobRequeued',
          jobId,
          node: 'Computer A',
          reason: 'lost computer',
          at: job.startedAt,
        },
      ],
    }),
  );
  await page.goto('/jobs/' + jobId);
  const main = page.locator('main');
  await expect(main).toContainText('Attempt 2 of 2', { timeout: 2000 });
  await expect(main).toContainText('<img> worker timeout');
  await expect(main.locator('img')).toHaveCount(0);
  await expect(main).toContainText('tutti/fixture');
  await main.getByText('Copy summary').click();
  await expect
    .poll(() => page.evaluate(() => navigator.clipboard.readText()))
    .toBe('Stopped early');
  status = 'Cancelled';
  await page.reload();
  await expect(main).toContainText('Cancelled by Studio A');
  await expect(main.locator('time[datetime]')).toHaveAttribute('datetime', job.startedAt);
  await expect(main.locator('.log')).toContainText('lost computer');
  await expect(main.getByText('Cancel job', { exact: true })).toHaveCount(0);
  await expect(main.locator('.composer__text')).toBeEditable();
});

test('L2-028.1 L2-028.2 L2-029.1 L2-029.2 confirms once and waits for the terminal event', async ({
  page,
}) => {
  await page.waitForURL('/new');
  let posts = 0;
  const gate = Promise.withResolvers<void>();
  await page.route(api, (r) => r.fulfill({ json: job }));
  await page.route('https://tutti.local/api/jobs?*', (r) =>
    r.fulfill({
      json: {
        items: [
          {
            jobId: 'abcde000' + jobId.slice(8),
            title: 'Dependent',
            createdAt: job.startedAt,
            status: 'Blocked',
            dependsOn: [jobId],
          },
        ],
      },
    }),
  );
  await page.route(api + '/cancel', (r) => {
    posts++;
    expect(r.request().method()).toBe('POST');
    return r.fulfill({ status: 202, json: { jobId, status: 'Running', cancelRequested: true } });
  });
  await page.route(api + '/events', async (r) => {
    await gate.promise;
    await r.fulfill({
      contentType: 'text/event-stream',
      body: 'event: status\ndata: ' + JSON.stringify({ jobId, status: 'Cancelled' }) + '\n\n',
    });
  });
  await page.goto('/jobs/' + jobId);
  const button = page.getByRole('button', { name: 'Cancel job', exact: true });
  const dialog = page.getByRole('dialog');
  for (const action of ['Close', 'Keep running', 'Escape']) {
    await button.click({ timeout: 2000 });
    await expect(dialog).toContainText('Compile');
    await expect(dialog).toContainText('unpushed');
    await expect(dialog).toContainText('Dependent');
    if (action === 'Escape') await page.keyboard.press(action);
    else await dialog.getByRole('button', { name: action }).click();
    await expect(button).toBeFocused();
  }
  expect(posts).toBe(0);
  await button.click();
  await dialog.getByText('Cancel job').click();
  await expect(page.getByRole('button', { name: 'Cancelling' })).toBeDisabled();
  await expect(page.locator('main .status')).toHaveText('Running');
  gate.resolve();
  await expect(page.locator('main .status')).toHaveText('Cancelled');
  await expect(button).toHaveCount(0);
  expect(posts).toBe(1);
});
test('L2-029.3 L2-029.4 retries an uncertain cancellation and reconciles conflict', async ({
  page,
}) => {
  await page.waitForURL('/new');
  let calls = 0;
  await page.route(api, (r) =>
    r.fulfill({ json: { ...job, status: calls === 2 ? 'Succeeded' : 'Running' } }),
  );
  await page.route(api + '/cancel', (r) =>
    ++calls === 1 ? r.abort() : r.fulfill({ status: 409 }),
  );
  await page.goto('/jobs/' + jobId);
  await page.getByRole('button', { name: 'Cancel job' }).click();
  await page.getByRole('dialog').getByText('Cancel job').click();
  await page.locator('main').getByText('Try again').click();
  await expect(page.locator('main .status')).toHaveText('Succeeded');
  await expect(page.getByText('Cancel job')).toHaveCount(0);
  expect(
    await page.evaluate(() =>
      performance
        .getEntriesByName('baton.operation')
        .some(
          (e) =>
            (e as PerformanceMark).detail.operation === 'cancel' &&
            (e as PerformanceMark).detail.status === 409,
        ),
    ),
  ).toBe(true);
  expect(calls).toBe(2);
});

test('L2-027.1 L2-027.2 reuses all options without modifying the original', async ({ page }) => {
  await page.waitForURL('/new');
  const draft = {
    ...job.draft,
    priority: 'high',
    maxAttempts: 4,
    requiredCapabilities: ['mac'],
    pushBranch: true,
    repository: { url: 'https://example.invalid/test', ref: 'dev' },
    output: { format: 'json', schema: { type: 'object' } },
    dedupKey: 'Keep',
    dependsOn: ['bbbbbbbb' + jobId.slice(8)],
  };
  let posts = 0;
  await page.route(api, (r) => r.fulfill({ json: { ...job, status: 'Cancelled', draft } }));
  await page.route(api + '/events', (r) =>
    r.fulfill({ json: [{ jobId, type: 'JobCancelled', at: job.startedAt }] }),
  );
  await page.route('https://tutti.local/api/jobs', (r) => {
    posts++;
    expect(r.request().postDataJSON()).toMatchObject({ ...draft, prompt: 'Edited' });
    return r.fulfill({ status: 400, json: { errors: { prompt: ['Keep editing.'] } } });
  });
  await page.goto('/jobs/' + jobId);
  await page.getByRole('button', { name: 'Send again' }).click({ timeout: 2000 });
  await expect(page).toHaveURL('/new');
  const editor = page.locator('.composer__text');
  await expect(editor).toHaveValue('Run build');
  await editor.fill('');
  await editor.press('Enter');
  expect(posts).toBe(0);
  await editor.fill('Edited');
  await editor.press('Enter');
  await expect(page.getByText('Keep editing.')).toBeVisible();
  expect(posts).toBe(1);
  await page.goBack();
  await expect(page.locator('.prompt__bubble')).toHaveText('Run build');
  await expect(page.locator('.log')).toContainText('JobCancelled');
});
test('L2-043.1 measures failed stream reconnects with the native performance clock', async ({
  page,
}) => {
  await page.waitForURL('/new');
  await page.route(api, (r) => r.fulfill({ json: job }));
  await page.route(api + '/events', (r) => r.abort());
  await page.goto('/jobs/' + jobId);
  await expect
    .poll(() =>
      page.evaluate(() =>
        performance.getEntriesByName('baton.operation').some((e) => {
          const entry = (e as PerformanceMark).detail;
          return entry.operation === 'stream' && entry.retries > 0 && entry.outcome === 'network';
        }),
      ),
    )
    .toBe(true);
});
