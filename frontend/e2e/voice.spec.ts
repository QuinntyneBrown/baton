// Acceptance Test
// Traces to: L2-010, L2-011, L2-037, L2-006
// Description: Dictate into a private draft without sending audio to Tutti.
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

test('L2-010.1 L2-010.2 L2-010.3 L2-010.4 L2-037.4 dictates once at the selection and drops late results', async ({
  page,
}) => {
  await page.evaluate(() => {
    const env = window as any;
    env.SpeechRecognition = class {
      start() {
        env.rec = this;
        (this as any).onstart();
      }
      abort() {
        env.stopped = (env.stopped || 0) + 1;
      }
    };
  });
  const editor = page.locator('.composer__text');
  await editor.fill('one x three');
  await editor.evaluate((el: HTMLTextAreaElement) => el.setSelectionRange(4, 5));
  const dictate = page.getByRole('button', { name: 'Dictate' });
  await dictate.click({ timeout: 2000 });
  await expect(page.getByRole('dialog')).toContainText('outside');
  await page.getByRole('button', { name: 'Start dictation' }).click();
  const speak = () =>
    page.evaluate(() => {
      const results = [Object.assign([{ transcript: 'two' }], { isFinal: true })];
      (window as any).rec.onresult({ results, resultIndex: 0 });
    });
  await speak();
  await speak();
  await expect(editor).toHaveValue('one two three');
  await expect(page.locator('.composer__count')).toContainText('13 /');
  await page.keyboard.press('Escape');
  await speak();
  await expect(editor).toHaveValue('one two three');
  await dictate.click();
  await page.evaluate(() => (window as any).rec.onspeechend());
  await dictate.click();
  await page.getByRole('button', { name: 'Stop dictation' }).click();
  await dictate.click();
  await page.getByRole('link', { name: 'All jobs' }).click();
  await speak();
  await page.getByRole('link', { name: 'New job' }).click();
  await expect(editor).toHaveValue('one two three');
  let posts = 0;
  await page.route('https://tutti.local/api/jobs', (r) => {
    posts++;
    expect(r.request().postDataJSON().prompt).toBe('one two three');
    return r.fulfill({ status: 400, json: { errors: { prompt: ['Sent once.'] } } });
  });
  await dictate.click();
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(page.getByText('Sent once.')).toBeVisible();
  await speak();
  expect(posts).toBe(1);
  await expect(editor).toHaveValue('one two three');
});
test('L2-011.1 L2-011.2 handles Chrome microphone denial and unavailable recognition', async ({
  page,
  context,
}) => {
  await context.grantPermissions([]);
  await page.locator('.composer__text').fill('Keep');
  await page.getByRole('button', { name: 'Dictate' }).click();
  await page.getByRole('button', { name: 'Start dictation' }).click();
  await expect(page.getByText(/microphone permission/i)).toBeVisible();
  await page.evaluate(() => {
    const env = window as any;
    env.SpeechRecognition = env.webkitSpeechRecognition = undefined;
  });
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByText(/continue typing/)).toBeVisible();
  await expect(page.locator('.composer__text')).toHaveValue('Keep');
});
test('L2-006.3 L2-010.3 stops recognition on sign-out', async ({ page }) => {
  await page.evaluate(() => {
    const env = window as any;
    env.SpeechRecognition = class {
      start() {
        (this as any).onstart();
      }
      abort() {
        env.stopped = true;
      }
    };
  });
  await page.getByRole('button', { name: 'Dictate' }).click();
  await page.getByRole('button', { name: 'Start dictation' }).click();
  await page.getByRole('button', { name: /Sign out and/ }).click();
  await page.getByRole('dialog').getByText('Sign out', { exact: true }).click();
  await page.waitForURL('/connect');
  expect(await page.evaluate(() => (window as any).stopped)).toBe(true);
});
