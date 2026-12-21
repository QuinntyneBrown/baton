// Acceptance Test
// Traces to: L2-019, L2-021, L2-037, L2-007, L2-022, L2-035, L2-008, L2-020, L2-031, L2-015, L2-017, L2-032, L2-033, L2-027
// Description: Inspect paged job history without rendering untrusted markup.
import { test, expect } from '@playwright/test';
test.beforeEach(async ({ context }) => {
  await context.route('https://tutti.local/api/jobs**', (r) => r.fulfill({ json: { items: [] } }));
});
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
  await page.locator('main').getByRole('button', { name: 'Try again' }).click();
  await expect(page.locator('main')).toContainText('No jobs yet');
  await page.locator('main').getByText('New job').click();
  await expect(page).toHaveURL(/\/new$/);
});

test('L2-022.1 L2-022.2 L2-022.3 L2-007.2 L2-007.3 loads the whole GUID on retry and refresh', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const id = rows[1].jobId;
  await page.route('https://tutti.local/api/jobs?*', (r) => r.fulfill({ json: { items: rows } }));
  const gate = Promise.withResolvers<void>();
  let attempts = 0;
  await page.route('https://tutti.local/api/jobs/' + id, async (r) => {
    await gate.promise;
    if (!attempts++) return r.abort();
    return r.fulfill({
      json: {
        jobId: id,
        status: 'Succeeded',
        client: { id: 'a' },
        draft: {
          title: 'Review 1',
          prompt: 'Line 1\nLine 2',
          kind: 'review',
          priority: 'high',
          timeLimitSeconds: 120,
          requiredCapabilities: ['agent:test'],
          repository: { url: 'https://example.org/repo', ref: 'main' },
        },
      },
    });
  });
  await page.getByRole('link', { name: 'All jobs' }).click();
  await page.locator('.joblist__row').nth(1).click();
  const main = page.locator('main');
  await expect(main).toContainText('Loading job');
  gate.resolve();
  await expect(main).toContainText(id);
  await main.getByText('Try again').click();
  await expect(main).toContainText('Line 2');
  await page.reload();
  for (const value of [
    id,
    'Review 1',
    'Line 1',
    'Line 2',
    'Succeeded',
    'review',
    'agent:test',
    '120',
    'high',
    'main',
    'example.org',
  ])
    await expect(main).toContainText(value);
  await main.getByRole('button', { name: 'Copy ID' }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(id);
});
test('L2-037.2 L2-035.3 rejects malformed and inaccessible threads', async ({ page }) => {
  let calls = 0;
  await page.route('https://tutti.local/api/jobs/**', (r) => {
    calls++;
    return r.fulfill({ status: calls === 1 ? 403 : 404, body: 'private content' });
  });
  await expect(page).toHaveURL(/\/new$/);
  await page.goto('/jobs/not-a-guid');
  await expect(page.locator('main')).toContainText('unavailable');
  expect(calls).toBe(0);
  for (const row of rows.slice(0, 2)) {
    await page.goto('/jobs/' + row.jobId);
    await expect(page.locator('main')).toContainText('Job unavailable');
    await expect(page.locator('body')).not.toContainText('private content');
  }
  expect(calls).toBe(2);
});

test('L2-008.1 L2-008.2 L2-008.3 L2-019.3 retries and moves a terminal job only once', async ({
  page,
}) => {
  let calls = 0;
  await page.route('https://tutti.local/api/jobs?*', (r) => {
    calls++;
    if (calls === 1) return r.abort();
    const items = rows.map((row, i) =>
      i === 0 && calls >= 3 ? { ...row, status: 'Succeeded' } : row,
    );
    return r.fulfill({ json: { items } });
  });
  const sidebar = page.getByRole('navigation');
  await sidebar.getByText('Try again').click({ timeout: 3000 });
  const active = sidebar.getByRole('list', { name: 'In progress' });
  const earlier = sidebar.getByRole('list', { name: 'Earlier' });
  await expect(active.getByRole('link')).toHaveCount(3);
  await expect(earlier.getByRole('link')).toHaveCount(4);
  for (let i = 0; i < 2; i++) {
    await sidebar.getByRole('button', { name: 'Refresh jobs' }).click();
    await expect(active.getByRole('link')).toHaveCount(2);
    await expect(earlier.getByRole('link')).toHaveCount(5);
    await expect(page).toHaveURL(/\/new$/);
  }
  await page.route('https://tutti.local/api/jobs/**', (r) => r.fulfill({ status: 404 }));
  await active.getByText('Review 1').click();
  await expect(sidebar.locator('a[aria-current=page]')).toContainText('Review 1');
});

test('L2-019.3 L2-008.3 L2-035.5 polls concurrent jobs without terminal regression or signed-out requests', async ({
  page,
}) => {
  await page.waitForURL('/new');
  await page.clock.install();
  await page.reload();
  await expect(page.locator('.newjob')).toBeVisible();
  await expect(page.getByText('Your first job will appear here.')).toBeVisible();
  let calls = 0;
  await page.route('https://tutti.local/api/jobs?*', (r) => {
    calls++;
    const items = rows.map((row, i) =>
      i === 1 && calls === 2 ? { ...row, status: 'Succeeded' } : row,
    );
    return r.fulfill({ json: { items } });
  });
  await page.getByRole('link', { name: 'All jobs' }).click();
  const tabs = page.locator('.tabs');
  await expect(tabs).toContainText('In progress 3');
  for (let i = 2; i <= 3; i++) {
    await page.clock.fastForward(15000);
    await expect.poll(() => calls).toBe(i);
    await expect(tabs).toContainText('In progress 2');
    await expect(tabs).toContainText('Succeeded 3');
  }
  await page.getByRole('link', { name: 'New job' }).click();
  await page.getByRole('button', { name: 'Sign out' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Sign out' }).click();
  await page.waitForURL('/connect');
  await page.clock.fastForward(60000);
  expect(calls).toBe(3);
});

test('L2-020.1 L2-020.2 L2-020.3 intersects status and search across pages', async ({ page }) => {
  let completed = false;
  await page.route('https://tutti.local/api/jobs?*', (r) => {
    const items = rows.map((row, i) =>
      i === 1
        ? {
            ...row,
            title: 'Handle reconnection',
            jobId: 'a81c10ab' + row.jobId.slice(8),
            status: completed ? 'Succeeded' : 'Queued',
          }
        : i === 4
          ? { ...row, jobId: '9b1e6d42' + row.jobId.slice(8) }
          : row,
    );
    return r.fulfill({
      json: r.request().url().includes('cursor=')
        ? { items: items.slice(3) }
        : { items: items.slice(0, 3), nextCursor: 'more' },
    });
  });
  await page.getByRole('link', { name: 'All jobs' }).click();
  const tab = (name: string) => page.getByRole('tab', { name });
  const list = page.locator('.joblist__row');
  await tab('Failed').click({ timeout: 3000 });
  await expect(list).toHaveCount(1);
  await expect(list).toContainText('9b1e6d42');
  await expect(page.locator('main')).toContainText('1 of 1');
  await tab('In progress').click();
  const search = page.getByRole('searchbox');
  for (const text of ['A81C', 'reconnection', '000000000001']) {
    await search.fill(text);
    await expect(list).toHaveCount(1);
    await expect(list).toContainText('Handle reconnection');
  }
  await search.fill('unknown');
  await expect(page.locator('main')).toContainText('unknown');
  await page.getByRole('button', { name: 'Clear search' }).click();
  await expect(list).toHaveCount(3);
  completed = true;
  await page.getByRole('button', { name: 'Refresh jobs' }).click();
  await expect(list).toHaveCount(2);
  await expect(tab('In progress')).toHaveAttribute('aria-selected', 'true');
});

test('L2-031.1 L2-031.2 L2-031.3 protects edits and reports three missed updates for five seconds', async ({
  page,
}) => {
  let online = true,
    posts = 0;
  await page.route('https://tutti.local/api/client', (r) =>
    online ? r.fulfill({ json: { id: 'a', name: 'Studio' } }) : r.abort(),
  );
  await page.route('https://tutti.local/api/jobs', (r) => {
    posts++;
    return r.abort();
  });
  let items = rows.slice(0, 3);
  await page.route('https://tutti.local/api/jobs?*', (r) => r.fulfill({ json: { items } }));
  await page.waitForURL('/new');
  await page.clock.install();
  await page.reload();
  await expect(page.locator('.joblink')).toHaveCount(3);
  const prompt = page.locator('.composer__text');
  await prompt.fill('before');
  online = false;
  await page.evaluate(() => window.dispatchEvent(new Event('offline')));
  await expect(page.locator('.banner--success,.banner--danger')).toContainText('tutti.local');
  await prompt.fill('after');
  const send = page.getByRole('button', { name: 'Send', exact: true });
  await expect(send).toBeDisabled();
  await prompt.press('Enter');
  items = items.map((row) => ({ ...row, status: 'Succeeded' }));
  online = true;
  await page.getByRole('button', { name: 'Check connection' }).click();
  await expect(page.locator('.banner--success,.banner--danger')).toContainText('3 job updates');
  await expect(send).toBeEnabled();
  await page.clock.fastForward(4500);
  await expect(page.locator('.banner--success,.banner--danger')).toBeVisible();
  await page.clock.fastForward(600);
  await expect(page.locator('.banner--success,.banner--danger')).toHaveCount(0);
  await expect(prompt).toHaveValue('after');
  expect(posts).toBe(0);
});

test('L2-015.1 L2-015.2 L2-015.3 L2-017.3 L2-035.3 merges owned prerequisites and active thread IDs', async ({
  page,
}) => {
  const items = Array.from({ length: 34 }, (_, i) => ({
    ...rows[i % 6],
    jobId: 'a1234567-1111-1111-1111-' + String(i).padStart(12, '0'),
  }));
  await page.route('https://tutti.local/api/jobs?*', (r) => r.fulfill({ json: { items } }));
  await page.route('https://tutti.local/api/jobs/*-*', (r) => {
    const row = items.find((x) => r.request().url().endsWith(x.jobId))!;
    return r.fulfill({ json: { ...row, draft: { ...row, prompt: 'First' } } });
  });
  let body: any;
  await page.route('https://tutti.local/api/jobs', (r) => {
    body = r.request().postDataJSON();
    return r.fulfill({ status: 400, json: { errors: { prompt: ['Check draft.'] } } });
  });
  await page.waitForURL('/new');
  for (const [i, item] of items.slice(0, 6).entries()) {
    await page.goto('/jobs/' + item.jobId);
    const editor = page.locator('.composer__text');
    await editor.fill('Next');
    if (i < 3)
      await expect(page.getByText(/Runs after/)).toContainText('a1234567', { timeout: 2000 });
    else await expect(page.getByText(/Runs after/)).toHaveCount(0);
    await editor.press('Enter');
    await expect(page.getByText('Check draft.')).toBeVisible();
    expect(body.dependsOn ?? []).toEqual(i < 3 ? [item.jobId] : []);
  }
  await page.goto('/jobs/' + items[0].jobId);
  await page.locator('.composer__text').fill('Next');
  await page.getByRole('button', { name: 'Options' }).click();
  const field = page.getByLabel('Depends on', { exact: true });
  const add = async (id: string) => {
    await field.fill(id);
    await field.press('Enter');
  };
  await add(rows[0].jobId);
  await expect(page.locator('main')).toContainText('Job unavailable');
  for (const item of items.slice(0, 32)) await add(item.jobId);
  await add(items[1].jobId.toUpperCase());
  await add(items[32].jobId);
  await expect(page.locator('main')).toContainText('At most 32');
  await field.fill('');
  await page.locator('.composer__text').press('Enter');
  await expect(page.getByText('Check draft.')).toBeVisible();
  expect(new Set(body.dependsOn)).toEqual(new Set(items.slice(0, 32).map((item) => item.jobId)));
  expect(body.dependsOn).toHaveLength(32);
});

test('L2-032.1 L2-032.2 L2-032.3 L2-033.1 L2-033.2 L2-033.3 L2-027.1 stacks, pauses and routes alerts', async ({
  page,
}) => {
  await page.waitForURL('/new');
  await page.clock.install();
  let items = rows.slice(0, 4).map((row, i) => ({
    ...row,
    title: 'Task ' + i,
    status: 'Queued',
    waiting: undefined as { message: string } | undefined,
  }));
  await page.route('https://tutti.local/api/jobs?*', (r) => r.fulfill({ json: { items } }));
  await page.route('https://tutti.local/api/jobs/' + items[2].jobId, (r) =>
    r.fulfill({ json: { ...items[2], draft: { title: 'Bad', prompt: 'Fix this', kind: 'test' } } }),
  );
  await page.reload();
  await expect(page.locator('.joblink')).toHaveCount(4);
  const editor = page.locator('.composer__text');
  await editor.focus();
  items = items.map((row, i) => ({
    ...row,
    status: ['Running', 'Succeeded', 'Failed', 'Queued'][i],
    waiting: i === 3 ? { message: 'All busy' } : undefined,
  }));
  await page.clock.fastForward(15000);
  const alerts = page.locator('.toast');
  await expect(alerts).toHaveCount(4, { timeout: 2500 });
  await expect(editor).toBeFocused();
  await expect(page.locator('.toast--warning')).toContainText('All busy');
  await page.locator('.toast--warning').getByRole('button', { name: 'Dismiss' }).click();
  await expect(alerts).toHaveCount(3);
  await page.locator('.toast--info').hover();
  await page.locator('.toast--success button').first().focus();
  await page.clock.fastForward(16000);
  await expect(alerts).toHaveCount(3);
  await page.mouse.move(10, 10);
  await editor.focus();
  await page.clock.fastForward(8100);
  await expect(alerts).toHaveCount(1);
  await page.locator('.toast--danger').getByText('Send again').click();
  await expect(editor).toHaveValue('Fix this');
  await expect(alerts).toHaveCount(0);
});
test('L2-032.2 L2-032.3 suppresses the current job and opens exact alert targets', async ({
  page,
}) => {
  await page.waitForURL('/new');
  let items = rows.slice(0, 3).map((row) => ({ ...row, status: 'Queued' }));
  await page.route('https://tutti.local/api/jobs?*', (r) => r.fulfill({ json: { items } }));
  await page.route('https://tutti.local/api/jobs/*-*', (r) => {
    const row = items.find((x) => r.request().url().endsWith(x.jobId))!;
    return r.fulfill({
      json: { ...row, draft: { ...row, prompt: 'Job' }, result: { output: 'Done' } },
    });
  });
  await page.goto('/jobs/' + items[0].jobId);
  await expect(page.locator('.joblink')).toHaveCount(3);
  items = items.map((row, i) => ({ ...row, status: i === 2 ? 'Succeeded' : 'Running' }));
  await page.getByText('Refresh jobs').click();
  await expect(page.locator('.toast')).toHaveCount(2);
  await page.locator('.toast--info').getByText('View', { exact: true }).click();
  await expect(page).toHaveURL('/jobs/' + items[1].jobId);
  await page.locator('.toast--success').getByText('View output').click();
  await expect(page).toHaveURL('/jobs/' + items[2].jobId);
  await expect(page.locator('.output')).toContainText('Done');
  await expect(page.locator('.toast')).toHaveCount(0);
});
