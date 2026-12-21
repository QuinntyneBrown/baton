// Acceptance Test
// Traces to: L2-001, L2-036
// Description: Verify the local connection form and restrict token transport.
import { TestBed } from '@angular/core/testing';
import { afterEach, expect, it, vi } from 'vitest';
import { App } from './app';

afterEach(() => vi.unstubAllGlobals());

it('checks once via HTTPS and displays the verified client', async () => {
  const request = vi.fn().mockResolvedValue(Response.json({ name: 'Studio', id: '123' }));
  vi.stubGlobal('fetch', request);
  const fixture = TestBed.createComponent(App);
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
