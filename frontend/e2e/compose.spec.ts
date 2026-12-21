// Acceptance Test
// Traces to: L2-009, L2-012, L2-017, L2-041, L2-018, L2-013, L2-014, L2-016, L2-025, L2-037
// Description: Compose a job using keyboard or starters.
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
test('L2-009.1 L2-009.2 L2-009.3 L2-009.4 L2-012.1 L2-012.2 L2-012.3 L2-017.1 edits a multiline prompt', async ({
  page,
}) => {
  const prompt = page.getByLabel('Prompt', { exact: true });
  await expect(page.locator('.composer__count')).toHaveText('0 / 65,536');
  for (const kind of ['Review', 'Test', 'Spec']) {
    await page.getByRole('button', { name: new RegExp('^' + kind) }).click();
    await expect(page.getByLabel('Job kind', { exact: true })).toHaveValue(kind.toLowerCase());
    await expect(prompt).not.toHaveValue('');
    await prompt.fill('');
  }
  await prompt.fill('Title');
  await prompt.press('Shift+Enter');
  await prompt.pressSequentially('text');
  await expect(prompt).toHaveValue('Title\ntext');
  await page.getByRole('button', { name: 'Options' }).click();
  const title = page.getByLabel('Title', { exact: true });
  await expect(title).toHaveValue('Title');
  await page.getByRole('button', { name: 'Custom' }).click();
  await expect(page.getByLabel('Job kind', { exact: true })).toHaveValue('custom');
  await title.fill('');
  await page.getByRole('button', { name: 'Options' }).click();
  await prompt.fill('Other');
  await prompt.dispatchEvent('keydown', { key: 'Enter', isComposing: true });
  await expect(title).toBeHidden();
  await prompt.press('Enter');
  await expect(title).toHaveValue('');
  await expect(title).toHaveAttribute('aria-invalid', 'true');
  await prompt.fill('x'.repeat(65537));
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(prompt).toHaveAttribute('aria-invalid', 'true');
  await expect(prompt).toHaveValue('x'.repeat(65537));
});
test('L2-041.3 paints near-limit edits within 100 ms', async ({ page }) => {
  const times = await page.locator('.composer__text').evaluate(async (element) => {
    const input = element as HTMLTextAreaElement;
    const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
    const times = [];
    for (let i = 0; i < 100; i++) {
      const start = performance.now();
      input.value = 'x'.repeat(65400 + i);
      input.dispatchEvent(new Event('input', { bubbles: true }));
      await frame();
      await frame();
      if (
        !document
          .querySelector('.composer__count')
          ?.textContent?.includes((65400 + i).toLocaleString('en-US'))
      )
        throw Error('Stale count');
      times.push(performance.now() - start);
    }
    return times;
  });
  expect(times.sort((a, b) => a - b)[94]).toBeLessThan(100);
});

const jobId = '78901234-4321-4321-4321-123456789012';
test('L2-018.1 L2-018.2 L2-017.2 sends once and preserves later changes', async ({ page }) => {
  let calls = 0;
  const hold = Promise.withResolvers<void>();
  const prompt = page.locator('.composer__text');
  await prompt.fill('a');
  await page.route('https://tutti.local/api/jobs', async (r) => {
    calls++;
    expect(r.request().headers()['authorization']).toBe('Bearer tutti_' + 'x'.repeat(43));
    expect(r.request().postDataJSON()).toMatchObject({
      title: 'a',
      prompt: 'a',
      kind: 'implement',
    });
    await hold.promise;
    await r.fulfill({ status: 202, json: { jobId, status: 'Queued' } });
  });
  await page.route('https://tutti.local/api/jobs/' + jobId, async (r) => {
    await r.fulfill({
      json: { jobId, status: 'Queued', draft: { title: 'a', prompt: 'a', kind: 'implement' } },
    });
  });
  await prompt.press('Enter');
  await prompt.press('Enter');
  await expect(page.getByRole('button', { name: 'Sending' })).toBeDisabled();
  await prompt.fill('Later');
  hold.resolve();
  await expect(page).toHaveURL('/jobs/' + jobId);
  await expect(page.locator('main .status')).toHaveText('Queued');
  await expect(prompt).toHaveValue('Later');
  expect(calls).toBe(1);
});
test('L2-018.3 L2-018.4 L2-017.2 retains corrections and uncertain requests', async ({ page }) => {
  const prompt = page.locator('.composer__text');
  const text = 'a'.repeat(200) + '\n' + 'x'.repeat(65536 - 201);
  await prompt.fill(text);
  let calls = 0;
  await page.route('https://tutti.local/api/jobs', async (r) => {
    expect(r.request().postDataJSON().title.length).toBe(200);
    if (++calls === 1)
      await r.fulfill({ status: 400, json: { errors: { title: ['Choose a different title.'] } } });
    else await r.abort();
  });
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(page.getByText('Choose a different title.')).toBeVisible();
  await prompt.press('Enter');
  await expect(page.getByText(/already exist/)).toBeVisible();
  await expect(prompt).toHaveValue(text);
  await page.getByRole('link', { name: 'Review history' }).click();
  await page.getByRole('link', { name: 'New job' }).click();
  await expect(prompt).toHaveValue(text);
  expect(calls).toBe(2);
});

test('L2-012.1 L2-012.2 L2-012.3 L2-017.1 L2-017.2 synchronizes six kinds and corrects an explicit title', async ({
  page,
}) => {
  const prompt = page.locator('.composer__text');
  const title = page.getByLabel('Title', { exact: true });
  const options = page.getByRole('button', { name: 'Options' });
  await prompt.fill('First\nNext');
  await options.click();
  await prompt.fill('Changed\nNext');
  await expect(title).toHaveValue('Changed');
  await title.fill('x'.repeat(201));
  await prompt.press('Enter');
  await expect(title).toHaveAttribute('aria-invalid', 'true');
  await title.fill('Edited title');
  await options.click();
  await prompt.fill('More');
  await options.click();
  await expect(title).toHaveValue('Edited title');
  const kinds = ['Implement', 'Spec', 'Design', 'Test', 'Review', 'Custom'];
  const submitted: string[] = [];
  await page.route('https://tutti.local/api/jobs', async (r) => {
    const body = r.request().postDataJSON();
    submitted.push(body.kind);
    expect(body.title).toBe('Edited title');
    await r.fulfill({ status: 400, json: { errors: { prompt: ['Change prompt.'] } } });
  });
  for (const kind of kinds) {
    const button = page
      .getByRole('group', { name: 'Kind' })
      .getByRole('button', { name: kind, exact: true });
    await button.click({ timeout: 2000 });
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByLabel('Job kind')).toHaveValue(kind.toLowerCase());
    await prompt.press('Enter');
    await expect(page.getByText('Change prompt.')).toBeVisible();
  }
  expect(submitted).toEqual(kinds.map((k) => k.toLowerCase()));
});

test('L2-013.1 L2-013.2 L2-013.3 L2-013.4 maps repository, optional ref and required capabilities', async ({
  page,
}) => {
  const prompt = page.locator('.composer__text');
  await prompt.fill('Build');
  await page.getByRole('button', { name: 'Options' }).click();
  const repo = page.getByLabel('Repository', { exact: true });
  const push = page.getByRole('switch', { name: 'Push branch' });
  const ref = page.getByLabel('Ref', { exact: true });
  const cap = page.getByLabel('Required capabilities');
  await expect(push).toBeDisabled({ timeout: 2000 });
  for (const name of ['agent:claude', 'gpu', 'gpu', 'mac']) {
    await cap.fill(name);
    await cap.press('Enter');
  }
  await page.getByRole('button', { name: 'Remove mac' }).click();
  const url = 'https://example.invalid/fixture.git';
  await repo.fill(url);
  await ref.fill('main');
  await push.click();
  const bodies: any[] = [];
  await page.route('https://tutti.local/api/jobs', async (r) => {
    bodies.push(r.request().postDataJSON());
    await r.fulfill({ status: 400, json: { errors: { prompt: ['Edit draft.'] } } });
  });
  const send = async () => {
    await prompt.press('Enter');
    await expect(page.getByText('Edit draft.')).toBeVisible();
  };
  await expect(page.locator('.composer__bar')).toContainText('fixture.git @ main');
  await send();
  expect(bodies[0]).toMatchObject({
    repository: { url, ref: 'main' },
    pushBranch: true,
    requiredCapabilities: ['agent:claude', 'gpu'],
  });
  await ref.fill('');
  await push.click();
  await send();
  expect(bodies[1].repository).toEqual({ url });
  expect(bodies[1].pushBranch).toBe(false);
  await push.click();
  await repo.fill('');
  await expect(push).toBeDisabled();
  await send();
  expect(bodies[2].repository).toBeUndefined();
  expect(bodies[2].pushBranch).toBe(false);
});

test('L2-014.1 L2-014.2 L2-017.3 L2-017.4 validates limits and maps scheduling', async ({
  page,
}) => {
  const prompt = page.locator('.composer__text');
  await prompt.fill('Build');
  const options = page.getByRole('button', { name: 'Options' });
  await options.click();
  const title = page.getByLabel('Title', { exact: true });
  const minutes = page.getByLabel('Time limit', { exact: true });
  const attempts = page.getByLabel('Attempts', { exact: true });
  await title.fill('');
  await minutes.fill('0', { timeout: 2000 });
  await options.click();
  await prompt.press('Enter');
  const summary = page.locator('.errors');
  await expect(summary).toContainText('2 errors');
  await expect(summary.getByRole('link')).toHaveCount(2);
  await summary.getByText('Time limit').click();
  await expect(minutes).toBeFocused();
  await title.fill('Fixed');
  await attempts.fill('1.5');
  await minutes.fill('240.5');
  await prompt.press('Enter');
  await expect(summary).toContainText('2 errors');
  let posted = 0;
  await page.route('https://tutti.local/api/jobs', async (r) => {
    const n = ++posted;
    expect(r.request().postDataJSON()).toMatchObject({
      timeLimitSeconds: n === 1 ? 60 : 14400,
      maxAttempts: n,
      priority: ['low', 'normal', 'high'][n % 3],
    });
    await r.fulfill({ status: 400, json: { errors: { prompt: ['Try again.'] } } });
  });
  for (let n = 1; n <= 5; n++) {
    await attempts.fill(String(n));
    await minutes.fill(n === 1 ? '1' : '240');
    await page.getByLabel('Priority').selectOption(['low', 'normal', 'high'][n % 3]);
    await prompt.press('Enter');
    await expect(page.getByText('Try again.', { exact: true })).toBeVisible();
  }
  expect(posted).toBe(5);
});

test('L2-016.1 L2-016.2 L2-016.3 L2-025.2 L2-037.3 validates schemas and copies confirmed JSON', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const prompt = page.locator('.composer__text');
  await prompt.fill('Return JSON');
  await page.getByRole('button', { name: 'Options' }).click();
  const json = page.getByRole('button', { name: 'JSON with schema' });
  await json.click({ timeout: 2000 });
  const schema = page.getByLabel('JSON schema', { exact: true });
  const output = { answer: 42, nested: ['<img>'] };
  const bodies: any[] = [];
  let invalid = false;
  await page.route('https://tutti.local/api/jobs', async (r) => {
    bodies.push(r.request().postDataJSON());
    if (bodies.length === 1)
      return r.fulfill({ status: 400, json: { errors: { prompt: ['Pick JSON.'] } } });
    return r.fulfill({ status: 202, json: { jobId } });
  });
  await page.route('https://tutti.local/api/jobs/' + jobId, (r) =>
    r.fulfill({
      json: {
        jobId,
        draft: bodies[1],
        status: 'Succeeded',
        result: { summary: 'Kept summary', output: invalid ? '{broken' : output },
      },
    }),
  );
  for (const value of ['', '{', '[]']) {
    await schema.fill(value);
    await prompt.press('Enter');
    await expect(schema).toHaveAttribute('aria-invalid', 'true');
  }
  expect(bodies).toHaveLength(0);
  await schema.fill('{"type":"object"}');
  await page.getByRole('button', { name: 'Text', exact: true }).click();
  await prompt.press('Enter');
  await expect(page.getByText('Pick JSON.')).toBeVisible();
  expect(bodies[0].dedupKey).toBeUndefined();
  expect(bodies[0].output).toEqual({ format: 'text' });
  await json.click();
  await prompt.press('Enter');
  await expect(page.locator('.output')).toContainText('matched the schema');
  expect(bodies[1].output).toEqual({ format: 'json', schema: { type: 'object' } });
  await page.getByText('Copy JSON').click();
  await expect
    .poll(() => page.evaluate(() => navigator.clipboard.readText()))
    .toBe(JSON.stringify(output, null, 2));
  invalid = true;
  await page.reload();
  await expect(page.locator('.output')).toContainText('Kept summary');
  await expect(page.locator('.output')).not.toContainText('matched the schema');
  await expect(page.locator('.output [role=alert]')).toBeVisible();
});

test('L2-016.3 L2-016.4 preserves exact keys and identifies reused work', async ({ page }) => {
  const prompt = page.locator('.composer__text');
  await prompt.fill('Review');
  await page.getByRole('button', { name: 'Options' }).click();
  const key = ' Nightly-1 ';
  await page.getByLabel('Dedup key').fill(key, { timeout: 2000 });
  await page.route('https://tutti.local/api/jobs', async (r) => {
    expect(r.request().postDataJSON().dedupKey).toBe(key);
    await r.fulfill({ status: 202, json: { jobId, status: 'Running', deduplicated: true } });
  });
  await page.route('https://tutti.local/api/jobs/' + jobId, (r) =>
    r.fulfill({
      json: {
        jobId,
        status: 'Running',
        draft: { title: 'Original', kind: 'implement', prompt: 'Existing' },
      },
    }),
  );
  await prompt.press('Enter');
  await expect(page.locator('main')).toContainText('Opened the existing job');
  await expect(page.locator('main h1')).toHaveText('Original');
  await expect(prompt).toHaveValue('');
});
