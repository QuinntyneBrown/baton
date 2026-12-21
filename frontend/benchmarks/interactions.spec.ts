// Acceptance Test
// Traces to: L2-041
// Description: Measure warm production interactions separately from transport.
import { test, expect, p95 } from './fixture';
test('L2-041.1 L2-041.2 L2-041.3 paints search, navigation and editing within budget', async ({
  page,
  app,
}) => {
  test.setTimeout(180000);
  const rows = Array.from({ length: 1000 }, (_, i) => ({
    jobId: String(i).padStart(8, '0') + '-0000-1111-2222-123456789abc',
    title: 'Report ' + i,
    kind: 'review',
    createdAt: new Date(Date.now() - i * 1000).toISOString(),
    status: 'Succeeded',
  }));
  await page.route('https://tutti.local/api/**', (route) => {
    const url = new URL(route.request().url());
    if (url.pathname.endsWith('client'))
      return route.fulfill({ json: { id: 'local', name: 'Studio' } });
    const start = Number(url.searchParams.get('cursor'));
    return route.fulfill({
      json: {
        items: rows.slice(start, start + 200),
        nextCursor: start < 800 ? String(start + 200) : undefined,
      },
    });
  });
  await page.goto(app + '/connect');
  await page.fill('#tok', 'tutti_' + 'x'.repeat(43));
  await page.click('[type=submit]');
  await page.locator('.sidebar__all').click();
  await expect(page.locator('#jobs-panel [role=status]')).toContainText('1000 of 1000');
  const result = await page.evaluate(async () => {
    const frame = () => new Promise(requestAnimationFrame);
    async function sample(action: (n: number) => () => boolean) {
      const times: number[] = [];
      for (let n = -4; n < 100; n++) {
        const start = performance.now();
        const check = action(n);
        await frame();
        await frame();
        if (!check() || document.hidden) throw Error('Stale result or hidden tab on ' + n);
        if (n >= 0) times.push(performance.now() - start);
      }
      return times;
    }
    const search = await sample((n) => {
      const input = document.querySelector<HTMLInputElement>('input[type=search]')!;
      input.value = n % 2 ? 'Report' : 'Report 999';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      return () =>
        !!document
          .querySelector('#jobs-panel [role=status]')
          ?.textContent?.trim()
          .startsWith(n % 2 ? '1000 of' : '1 of') &&
        document.querySelector('.joblist__title')?.textContent ===
          (n % 2 ? 'Report 0' : 'Report 999');
    });
    const navigation = await sample((n) => {
      document.querySelector<HTMLElement>(n % 2 ? '.sidebar__new a' : '.sidebar__account')!.click();
      return () => !!document.querySelector(n % 2 ? '.composer__text' : 'app-connection main');
    });
    const edit = await sample((n) => {
      const input = document.querySelector<HTMLTextAreaElement>('.composer__text')!;
      input.value = 'Title\n' + 'x'.repeat(65400 + n);
      input.dispatchEvent(new Event('input', { bubbles: true }));
      return () =>
        !!document
          .querySelector('.composer__count')
          ?.textContent?.includes(input.value.length.toLocaleString('en-US'));
    });
    return { search, navigation, edit };
  });
  for (const [key, limit] of Object.entries({ search: 200, navigation: 150, edit: 100 })) {
    const times = result[key as keyof typeof result];
    expect(times).toHaveLength(100);
    console.log(key, p95(times));
    expect.soft(p95(times)).toBeLessThanOrEqual(limit);
  }
});
