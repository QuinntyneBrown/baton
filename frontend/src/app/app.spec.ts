// Acceptance Test
// Traces to: L2-001, L2-002, L2-036, L2-043, L2-045
// Description: Verify the local connection form and restrict token transport.
import { TestBed } from '@angular/core/testing';
import 'fake-indexeddb/auto';
import { beforeEach, afterEach, expect, it, vi } from 'vitest';
import { App } from './app';

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
});
afterEach(() => vi.unstubAllGlobals());

it('L2-002.2 keeps a rejected token out of the status message and allows correction', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 401 })));
  const fixture = TestBed.createComponent(App);
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
  const page = fixture.nativeElement;
  const token = 'tutti_' + 'x'.repeat(43);
  page.querySelector('#tok').value = token;
  page.querySelector('form').dispatchEvent(new Event('submit'));
  await vi.waitFor(() => {
    fixture.detectChanges();
    expect(page.textContent).toContain('Token rejected');
  });
  expect(page.textContent).not.toContain(token);
  expect(page.querySelector('[type=submit]').disabled).toBe(false);
});

it('L2-001.3 L2-036.3 L2-045.1 verifies the job client directly without the station', async () => {
  const request = vi.fn().mockResolvedValue(Response.json({ name: 'Studio', id: '123' }));
  vi.stubGlobal('fetch', request);
  const fixture = TestBed.createComponent(App);
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
  const page = fixture.nativeElement;
  const address = page.querySelector('#addr');
  expect(address.value).toBe('https://tutti.local');
  const input = page.querySelector('#tok');
  expect(input.type).toBe('password');
  const submit = () => page.querySelector('form').dispatchEvent(new Event('submit'));
  input.value = 'tutti_' + 'a'.repeat(43);
  address.value = 'https://tutti.local/other';
  submit();
  expect(request).not.toHaveBeenCalled();
  address.value = 'https://tutti.local';
  submit();
  submit();
  await vi.waitFor(() => {
    fixture.detectChanges();
    expect(page.textContent).toContain('Studio');
  });
  expect(request).toHaveBeenCalledTimes(1);
  expect(request).toHaveBeenCalledWith(
    'https://tutti.local/api/client',
    expect.objectContaining({
      headers: { Authorization: 'Bearer ' + input.value },
      redirect: 'error',
      credentials: 'omit',
    }),
  );
});

it('L2-043.3 shows the running semantic version before sign-in', async () => {
  const fixture = TestBed.createComponent(App);
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
  expect(fixture.nativeElement.textContent).toMatch(/Baton \d+\.\d+\.\d+/);
});

it('L2-001.2 L2-036.2 identifies each invalid field before sending', async () => {
  const request = vi.fn();
  vi.stubGlobal('fetch', request);
  const fixture = TestBed.createComponent(App);
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
  const page = fixture.nativeElement;
  for (const address of [
    'http://tutti.local',
    'https://user@host',
    'https://host/a',
    'https://host?q',
    'https://host#x',
  ]) {
    page.querySelector('#addr').value = address;
    page.querySelector('#tok').value = 'tutti_short';
    page.querySelector('form').dispatchEvent(new Event('submit'));
    fixture.detectChanges();
    expect(page.querySelectorAll('input[aria-invalid=true]')).toHaveLength(2);
    expect(page.querySelector('#tok-err').textContent).toContain('43');
    expect(page.querySelector('#addr-err').textContent).toContain('HTTPS');
  }
  expect(request).not.toHaveBeenCalled();
});
