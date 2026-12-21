// Acceptance Test
// Traces to: L2-038, L2-039, L2-040
// Description: Check production state geometry across the manifest in both palettes.
import { test, expect, Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
const screens = JSON.parse(readFileSync('../docs/mocks/manifest.json', 'utf8')).screens;
const widths = [320, 575, 576, 767, 768, 991, 992, 1199, 1200, 1440];
const long = '0123456789'.repeat(16);
const jobId = '12345678-1111-2222-3333-444444444444';
const token = 'tutti_' + 'x'.repeat(43);
test.use({ channel: 'chrome', baseURL: 'https://baton.local', reducedMotion: 'reduce' });
async function measure(page: Page) {
  return page.evaluate(() => {
    const issues: string[] = [];
    const root = document.documentElement;
    if (root.scrollWidth > innerWidth + 1) issues.push('page');
    for (const el of document.querySelectorAll<HTMLElement>(
      '.app__main,main,.options,.dialog__panel,.composer__bar,.toast,.settings,.joblist__row,.newjob,.jobhead__id',
    )) {
      if (el.clientWidth && el.scrollWidth > el.clientWidth + 2) issues.push(el.className);
    }
    for (const el of document.querySelectorAll<HTMLElement>(
      'dialog[open] button,.toast button,.send',
    )) {
      const box = el.getBoundingClientRect();
      if (box.width && (box.x < 0 || box.right > innerWidth + 1))
        issues.push(el.outerHTML.slice(0, 45));
    }
    return issues;
  });
}
test('L2-038.4 L2-039.1 stresses the narrow composer and dialog', async ({ page }) => {
  await page.route('https://tutti.local/api/**', (r) =>
    r.fulfill({
      json: r.request().url().endsWith('client') ? { name: long, id: long } : { items: [] },
    }),
  );
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/connect');
  await page.locator('#tok').fill(token);
  await page.locator('[type=submit]').click();
  await page.getByRole('button', { name: 'Options' }).click();
  await page.locator('#repo').fill('https://example.invalid/' + long);
  await page.locator('#caps').fill('a'.repeat(63));
  await page.locator('#caps').press('Enter');
  await page.locator('#menu-toggle').click();
  await expect(page.locator('#workspace')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#workspace')).toBeHidden();
  expect(await measure(page)).toEqual([]);
});

test('L2-038.1 L2-038.2 L2-038.3 L2-038.4 L2-039.1 L2-039.2 L2-040.1 L2-040.4 renders the production manifest', async ({
  browser,
}) => {
  test.setTimeout(420000);
  const failures: string[] = [];
  let cases = 0;
  const context = await browser.newContext({
    baseURL: 'https://baton.local',
    reducedMotion: 'reduce',
  });
  let authenticated = false;
  for (const screen of screens.filter((s: any) => s.id !== 'brand')) {
    for (const state of screen.states) {
      const isolated =
        screen.id === 'connect'
          ? await browser.newContext({ baseURL: 'https://baton.local', reducedMotion: 'reduce' })
          : context;
      const page = await isolated.newPage();
      page.setDefaultTimeout(3500);
      const id = screen.id;
      const key = id + '/' + state;

      const is = (name: string) => key === name;
      let mode = 'normal';
      const row = {
        jobId,
        title: long,
        kind: 'review',
        status: 'Running',
        createdAt: new Date().toISOString(),
        node: long,
      };
      const parent = 'abababab' + jobId.slice(8);
      const status =
        (
          {
            queued: 'Queued',
            blocked: 'Blocked',
            succeeded: 'Succeeded',
            'succeeded-json': 'Succeeded',
            failed: 'Failed',
            cancelled: 'Cancelled',
          } as any
        )[id === 'job' ? state : 'running'] || 'Running';
      const job = {
        ...row,
        status,
        startedAt: row.createdAt,
        completedAt: row.createdAt,
        reason: long,
        waiting: { message: long },
        draft: {
          ...row,
          prompt: long,
          dependsOn: [parent],
          repository: { url: long, ref: long },
          output:
            state === 'succeeded-json' ? { format: 'json', schema: { type: 'object' } } : undefined,
        },
        result: { summary: long, output: state === 'succeeded-json' ? { code: long } : long },
      };
      await page.addInitScript(
        ({ key }) => {
          const env = window as any;
          env.webkitSpeechRecognition = undefined;
          env.SpeechRecognition = key.endsWith('no-dictation')
            ? undefined
            : class {
                start() {
                  if (key.endsWith('mic-blocked')) (this as any).onerror({ error: 'not-allowed' });
                  else (this as any).onstart();
                }
                abort() {}
              };
          const timeout = window.setTimeout;
          env.setTimeout = (fn: any, n: number, ...args: any[]) =>
            [5000, 8000].includes(n) || (key === 'connect/success' && n === 600)
              ? 0
              : timeout(fn, n, ...args);
        },
        { key },
      );
      await page.route(/^https:\/\/tutti\.local(:9443)?\/api\//, (r) => {
        const url = new URL(r.request().url());
        if (url.pathname === '/api/client') {
          if (mode === 'busy' || is('connect/submitting')) return;
          if (mode === 'danger') return r.fulfill({ status: 401 });
          if (mode === 'error' || is('connect/error')) return r.abort();
          if (is('connect/rate-limited')) return r.fulfill({ status: 429 });
          return r.fulfill({ json: { id: long, name: 'Workshop' } });
        }
        if (url.pathname.endsWith('/cancel')) return state === 'busy' ? undefined : r.abort();
        if (url.pathname.endsWith('/events'))
          return state === 'reconnecting' || is('connection-banner/warning')
            ? r.abort()
            : undefined;
        if (r.request().method() === 'POST') return;
        if (url.pathname.endsWith(jobId))
          return is('job/loading')
            ? undefined
            : is('job/error')
              ? r.abort()
              : r.fulfill({ json: job });
        if (['jobs', 'new-job'].includes(id)) {
          if (state === 'loading') return;
          if (state === 'error') return r.abort();
          if (state === 'empty') return r.fulfill({ json: { items: [] } });
        }
        const items = ['Running', 'Failed', 'Succeeded'].map((status, i) => ({
          ...row,
          status,
          jobId: i === 0 ? jobId : i === 1 ? parent : 'fedcba98' + jobId.slice(8),
          title: i === 0 ? long : 'Build ' + i,
        }));
        if (id === 'job-toast') {
          const states: any = {
            info: ['Running'],
            warning: ['Queued'],
            danger: ['Failed'],
            success: ['Succeeded'],
            stacked: ['Running', 'Succeeded', 'Failed'],
          };
          return r.fulfill({
            json: {
              items: items.slice(0, states[state].length).map((item, i) => ({
                ...item,
                status: mode === 'toast' ? states[state][i] : 'Blocked',
                waiting: mode === 'toast' && state === 'warning' ? { message: long } : undefined,
              })),
            },
          });
        }
        return r.fulfill({ json: { items } });
      });
      const button = (name: string) => page.getByRole('button', { name, exact: true });
      const dialog = page.getByRole('dialog');
      const login = async () => {
        await page.locator('#tok').fill(token);
        await page.locator('[type=submit]').click();
      };
      if (id === 'connect') {
        await page.goto('/connect');
        if (state === 'signed-out') {
          await page.evaluate(() => new BroadcastChannel('baton-session').postMessage(1));
          await expect(page.locator('#result')).toContainText('Signed out');
        } else if (state === 'invalid') await page.locator('[type=submit]').click();
        else if (state !== 'default') {
          await login();
          await expect(page.locator('#result'))
            .not.toBeEmpty({ timeout: 1500 })
            .catch(async () => {
              await expect(page.locator('[type=submit]')).toBeDisabled();
            });
        }
      } else {
        if (!authenticated) {
          await page.goto('/connect');
          await login();
          await expect(page.locator('.newjob')).toBeVisible();
          authenticated = true;
        }
        const path =
          id === 'job' || id === 'cancel-job' || is('connection-banner/warning')
            ? '/jobs/' + jobId
            : id === 'jobs'
              ? '/jobs'
              : id === 'not-found'
                ? '/missing'
                : ['connection', 'change-address', 'replace-token', 'sign-out'].includes(id)
                  ? '/connection'
                  : '/new';
        await page.goto(path);
        await page.locator('main:not(.restore)').waitFor();
        if (id === 'new-job') {
          const editor = page.locator('.composer__text');
          if (state === 'options' || state === 'invalid') {
            await editor.fill(long);
            await button('Options').click();
            if (state === 'invalid') {
              await page.locator('#title').fill('');
              await page.locator('#minutes').fill('0');
              await editor.press('Enter');
            } else await page.locator('#repo').fill('https://example.invalid/' + long);
          }
          if (state === 'submitting') {
            await editor.fill('Test');
            await editor.press('Enter');
          }
          if (['dictating', 'mic-blocked', 'no-dictation'].includes(state)) {
            await button('Dictate').click();
            if (state !== 'no-dictation') await button('Start dictation').click();
          }
        }
        if (id === 'jobs') {
          if (state === 'filtered') await page.getByRole('tab', { name: /Failed/ }).click();
          if (state === 'no-results') await page.getByRole('searchbox').fill(long + 'no');
        }
        if (id === 'job' && state !== 'loading' && state !== 'error')
          await page.locator('.jobhead__id').waitFor();
        if (id === 'connection' && state !== 'default') {
          mode = state === 'loading' ? 'busy' : 'error';
          await button('Check').click();
        }
        if (id === 'cancel-job') {
          await button('Cancel job').click();
          if (state !== 'default') await dialog.getByText('Cancel job').click();
        }
        if (id === 'sign-out') {
          await button('Sign out and forget token').click();
          if (state === 'busy') {
            await page.evaluate(() => {
              IDBObjectStore.prototype.get = () => new Promise(() => {}) as any;
            });
            await dialog.getByText('Sign out', { exact: true }).click();
          }
        }
        if (id === 'change-address' || id === 'replace-token') {
          const alias = id === 'change-address';
          await button(alias ? 'Change address' : 'Replace token').click();
          if (state !== 'default') {
            mode = state === 'busy' ? 'busy' : 'error';
            await dialog
              .locator('input')
              .fill(state === 'invalid' ? 'bad' : alias ? 'https://tutti.local:9443' : token);
            await dialog
              .getByRole('button', { name: alias ? 'Check and save' : 'Replace token' })
              .click();
          }
        }
        if (id === 'job-toast') {
          await page.locator('.joblink').first().waitFor();
          mode = 'toast';
          await button('Refresh jobs').click();
          await page.locator('.toast').first().waitFor();
        }
        if (id === 'connection-banner' && !['warning', 'info'].includes(state)) {
          mode = state === 'danger' ? 'danger' : 'error';
          await page.evaluate(() => window.dispatchEvent(new Event('offline')));
          if (state === 'danger') authenticated = false;
          if (state === 'success') {
            await page.locator('.banner--danger').waitFor();
            mode = 'normal';
            await button('Check connection').click();
          }
        }
      }
      // Never count a transition placeholder as the requested manifest state.
      const markers: Record<string, string> = {
        'connect/default': '#tok',
        'connect/submitting': 'text=Checking token…',
        'connect/success': '[type=submit].btn--success',
        'connect/invalid': '#tok-err',
        'connect/error': 'text=Could not verify',
        'connect/rate-limited': 'text=Too many tries',
        'connect/signed-out': 'text=Signed out.',
        'new-job/default': '.newjob',
        'new-job/loading': '.skeleton--joblink',
        'new-job/empty': 'text=Your first job',
        'new-job/error': 'text=Couldn’t load recent jobs',
        'new-job/options': '.options',
        'new-job/submitting': '[aria-label=Sending]',
        'new-job/invalid': '.errors',
        'new-job/dictating': '.voicebar',
        'new-job/mic-blocked': 'text=Check microphone permission',
        'new-job/no-dictation': 'text=Speech recognition is unavailable',
        'jobs/default': '.joblist__row',
        'jobs/loading': 'text=Loading jobs',
        'jobs/empty': 'text=No jobs yet',
        'jobs/error': 'text=Couldn’t load jobs',
        'jobs/no-results': 'text=No jobs matching',
        'jobs/filtered': '#filter-3[aria-selected=true]',
        'job/default': '.status--running',
        'job/queued': '.status--queued',
        'job/blocked': '.status--blocked',
        'job/succeeded': '.output pre',
        'job/succeeded-json': 'text=Copy JSON',
        'job/failed': '.status--failed',
        'job/cancelled': '.status--cancelled',
        'job/reconnecting': 'text=Reconnecting',
        'job/loading': 'text=Loading job…',
        'job/error': 'text=Couldn’t load job',
        'connection/default': '.status--connected',
        'connection/loading': 'text=Checking',
        'connection/error': '.status--unreachable',
        'not-found/default': '.lost',
        'cancel-job/default': 'dialog[open]',
        'cancel-job/busy': 'text=Cancelling…',
        'cancel-job/failed': 'text=Couldn’t confirm cancellation',
        'sign-out/default': 'dialog[open]',
        'sign-out/busy': 'text=Signing out…',
        'connection-banner/info': '.banner--running',
        'connection-banner/success': '.banner--success',
        'connection-banner/warning': 'text=Reconnecting',
        'connection-banner/danger': 'text=revoked',
        'connection-banner/persistent': '.banner--danger',
      };
      if (id === 'job-toast') {
        if (state === 'stacked') await expect(page.locator('.toast')).toHaveCount(3);
        else await expect(page.locator('.toast--' + state)).toBeVisible();
      } else if (['change-address', 'replace-token'].includes(id)) {
        await expect(dialog).toBeVisible();
        if (state === 'busy') await expect(dialog.locator('.btn--primary')).toBeDisabled();
        if (['invalid', 'failed'].includes(state))
          await expect(dialog.getByRole('alert')).toBeVisible();
      } else {
        expect(markers[key], key).toBeTruthy();
        await expect(page.locator(markers[key]).first(), key).toBeVisible({ timeout: 2500 });
      }

      for (const width of widths) {
        await page.setViewportSize({ width, height: 800 });
        for (const theme of ['light', 'dark']) {
          await page.evaluate((theme) => (document.documentElement.dataset.theme = theme), theme);
          const problems = await measure(page);
          if (width === 1440) {
            const audit = await new AxeBuilder({ page })
              .withRules([
                'color-contrast',
                'button-name',
                'link-name',
                'label',
                'tabindex',
                'aria-dialog-name',
              ])
              .analyze();
            for (const rule of audit.violations)
              for (const node of rule.nodes) {
                const issue = rule.id + ' ' + node.target.join(' ') + ' ' + node.failureSummary;
                console.log(key, theme, issue);
                problems.push(issue);
              }
            if (
              await page.evaluate(() =>
                document.getAnimations().some((a) => a.playState === 'running'),
              )
            )
              problems.push('motion');
            await page.keyboard.press('Tab');
            if (await page.evaluate(() => document.activeElement === document.body))
              await page.keyboard.press('Tab');
            if (
              await page.evaluate(
                () =>
                  document.activeElement === document.body &&
                  !document.querySelector('dialog[open]'),
              )
            )
              problems.push('keyboard');
          }
          if (await page.locator('#workspace').count()) {
            if ((await page.locator('#menu-toggle').isVisible()) !== width < 992)
              problems.push('menu');
            if ((await page.locator('#workspace').isVisible()) !== width >= 992)
              problems.push('sidebar');
          }
          if (problems.length)
            failures.push(key + ' ' + width + ' ' + theme + ' ' + problems.join(','));
          if (process.env['BATON_CAPTURE'] && [320, 1440].includes(width))
            await page.screenshot({
              path: '/tmp/baton-audit/' + id + '-' + state + '-' + width + '-' + theme + '.png',
              animations: 'disabled',
            });
          cases++;
        }
      }
      await page.close();
      if (isolated !== context) await isolated.close();
    }
  }
  await context.close();
  console.log(cases, 'states checked');
  expect(cases).toBe(1200);
  expect(failures).toEqual([]);
});
