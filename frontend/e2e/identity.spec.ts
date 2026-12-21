// Acceptance Test
// Traces to: L2-001, L2-035, L2-036
// Description: Verify client isolation and direct browser transport using disposable Tutti clients.
import { test, expect } from '@playwright/test';
import { randomUUID } from 'node:crypto';

test.use({ channel: 'chrome', trace: 'off', video: 'off', screenshot: 'off' });
const tutti = 'https://tutti.local';
const baton = 'https://baton.local';

test('L2-001.3 L2-036.3 checks two distinct identities from Baton', async ({ browser, playwright }) => {
  const owner = await playwright.request.newContext({baseURL:tutti, maxRedirects:0});
  const ids = new Set<string>();
  await owner.get('/');
  const csrf = (await owner.storageState()).cookies.find(c => c.name === '__Host-Tutti-CSRF');
  if (!csrf) throw Error('Local owner context unavailable');
  const headers = {Origin:tutti, 'X-CSRF-Token':csrf.value};
  try {
    for (const label of ['A','B']) {
      const name = 'Baton ' + label + ' ' + randomUUID().slice(0,8);
      const response = await owner.post('/api/client-tokens', {headers,data:{name,allowedOrigins:[baton]}});
      expect(response.status()).toBe(201);
      const {id,token} = await response.json();
      ids.add(id);
      const context = await browser.newContext();
      try {
        const page = await context.newPage();
        let calls = 0;
        let unsafe = false;
        page.on('request', req => {
          if (req.url().includes(token) || req.redirectedFrom()) unsafe = true;
          if (req.url() === tutti + '/api/client') {
            calls++;
            if (req.headers()['authorization'] !== 'Bearer ' + token) unsafe = true;
          }
        });
        await page.goto(baton);
        const field = page.getByLabel('Client token', {exact:true});
        await expect(field).toHaveAttribute('type','password');
        await field.fill(token);
        await page.getByRole('button',{name:'Check connection'}).click();
        await expect(page.getByRole('status')).toHaveText('Connected as ' + name);
        expect(calls).toBe(1);
        expect(unsafe).toBe(false);
        expect((await context.cookies(tutti)).length).toBe(0);
        const denied = await context.request.get(tutti + '/api/client', {
          headers:{Origin:'https://unlisted.invalid',Authorization:'Bearer ' + token}, maxRedirects:0
        });
        expect(denied.status()).toBe(403);
        expect(denied.headers()['access-control-allow-origin']).toBeUndefined();
      } finally { await context.close(); }
    }
    expect(ids.size).toBe(2);
  } finally {
    const cleanup = await Promise.allSettled([...ids].map(async id => {
      const r = await owner.delete('/api/client-tokens/' + id,{headers});
      if (!r.ok()) throw Error('Failed to revoke test client');
    }));
    await owner.dispose();
    if (cleanup.some(r => r.status === 'rejected')) throw Error('Check temporary client cleanup');
  }
});
