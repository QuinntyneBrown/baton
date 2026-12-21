// Acceptance Test
// Traces to: L2-001, L2-035, L2-036
// Description: Verify client isolation and direct browser transport using disposable Tutti clients.
import { test, expect } from '@playwright/test';
import { randomUUID } from 'node:crypto';

test.use({ channel: 'chrome', trace: 'off', video: 'off', screenshot: 'off' });
const tutti = 'https://tutti.local';
const baton = 'https://baton.local';

test('L2-001.3 L2-036.3 L2-035.4 checks two distinct identities from Baton', async ({
  browser,
  playwright,
}) => {
  const owner = await playwright.request.newContext({ baseURL: tutti, maxRedirects: 0 });
  const revoked = new Set<string>();
  const ids = new Set<string>();
  await owner.get('/');
  const csrf = (await owner.storageState()).cookies.find((c) => c.name === '__Host-Tutti-CSRF');
  if (!csrf) throw Error('Local owner context unavailable');
  const headers = { Origin: tutti, 'X-CSRF-Token': csrf.value };
  try {
    for (const label of ['A', 'B']) {
      const name = 'Baton ' + label + ' ' + randomUUID().slice(0, 8);
      const response = await owner.post('/api/client-tokens', {
        headers,
        data: { name, allowedOrigins: [baton] },
      });
      expect(response.status()).toBe(201);
      const { id, token } = await response.json();
      ids.add(id);
      const context = await browser.newContext();
      try {
        const page = await context.newPage();
        let calls = 0;
        let unsafe = false;
        page.on('request', (req) => {
          if (req.url().includes(token) || req.redirectedFrom()) unsafe = true;
          if (req.url() === tutti + '/api/client') {
            calls++;
            if (req.headers()['authorization'] !== 'Bearer ' + token) unsafe = true;
          }
        });
        const endpoint = tutti + '/api/client';
        const preflight = await context.request.fetch(endpoint, {
          method: 'OPTIONS',
          headers: {
            Origin: baton,
            'Access-Control-Request-Method': 'GET',
            'Access-Control-Request-Headers': 'authorization',
          },
          maxRedirects: 0,
        });
        expect(preflight.status()).toBe(204);
        expect(preflight.headers()['access-control-allow-origin']).toBe(baton);
        expect(preflight.headers()['access-control-allow-headers']).toMatch(/\bauthorization\b/i);
        await page.goto(baton + '/connect');
        const check = page.waitForResponse(endpoint);
        const field = page.getByLabel('Client token', { exact: true });
        await expect(field).toHaveAttribute('type', 'password');
        await field.fill(token);
        await page.getByRole('button', { name: 'Check connection' }).click();
        await expect(page.getByRole('status')).toHaveText('Connected as ' + name);
        const identity = await check;
        expect(identity.status()).toBe(200);
        expect((await identity.json()).id).toBe(id);
        expect(await identity.request().headerValue('cookie')).toBeNull();
        expect(calls).toBe(1);
        expect(unsafe).toBe(false);
        expect((await context.cookies(tutti)).length).toBe(0);
        await expect(page).toHaveURL(baton + '/new');
        await page.reload();
        await expect(page.locator('.newjob')).toContainText(name);
        expect(calls).toBe(2);
        expect(unsafe).toBe(false);
        await page.getByRole('link', { name: 'All jobs' }).click();
        await expect(page.locator('main')).toContainText('No jobs yet');
        await page.getByRole('navigation').getByRole('link', { name: 'New job' }).click();
        const denied = await context.request.get(tutti + '/api/client', {
          headers: { Origin: 'https://unlisted.invalid', Authorization: 'Bearer ' + token },
          maxRedirects: 0,
        });
        expect(denied.status()).toBe(403);
        if (label === 'A') {
          await page.goto(baton + '/missing');
          await page.getByRole('link', { name: 'New job' }).click();
          await expect(page.locator('.newjob')).toContainText(name);
          await page.getByRole('link', { name: /Connection/ }).click();
          await expect(page.locator('main')).toContainText(id);
          const recheck = page.waitForResponse(endpoint);
          await page.getByRole('button', { name: 'Check', exact: true }).click();
          expect((await recheck).status()).toBe(200);
          await expect(page.locator('main .status')).toHaveText('Connected');
          await page.getByRole('button', { name: 'Sign out and forget token' }).click();
          await context.setOffline(true);
          await page
            .getByRole('dialog')
            .getByRole('button', { name: 'Sign out', exact: true })
            .click();
          await expect(page.locator('#result')).toContainText('Signed out');
          await context.setOffline(false);
          await page.reload();
          await expect(field).toHaveValue('');
          expect(calls).toBe(4);
        }
        if (label === 'B') {
          const removed = await owner.delete('/api/client-tokens/' + id, { headers });
          expect(removed.ok()).toBe(true);
          revoked.add(id);
          await page.evaluate(() => window.dispatchEvent(new Event('focus')));
          await expect(page.locator('.newjob')).toHaveCount(0);
          await expect(page.getByRole('alert')).toContainText('revoked');
          await page.getByRole('button', { name: 'Sign in again' }).click({ timeout: 3000 });
          await expect(field).toHaveValue('');
          expect(calls).toBe(3);
        }
        expect(denied.headers()['access-control-allow-origin']).toBeUndefined();
      } finally {
        await context.close();
      }
    }
    expect(ids.size).toBe(2);
  } finally {
    const cleanup = await Promise.allSettled(
      [...ids]
        .filter((id) => !revoked.has(id))
        .map(async (id) => {
          const r = await owner.delete('/api/client-tokens/' + id, { headers });
          if (!r.ok()) throw Error('Failed to revoke test client');
        }),
    );
    await owner.dispose();
    if (cleanup.some((r) => r.status === 'rejected')) throw Error('Check temporary client cleanup');
  }
});
