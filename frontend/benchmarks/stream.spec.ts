// Acceptance Test
// Traces to: L2-042, L2-024, L2-030
// Description: Exercise bounded log rendering and route cleanup with controlled event streams.
import { test, expect, p95 } from './fixture';
declare global {
  interface Window {
    stream: ReadableStreamDefaultController<Uint8Array>;
    connections: Set<string>;
    timers: Set<number>;
    clocks: Set<number>;
    emitLine: (n: number) => void;
  }
}
test.beforeEach(async ({ page, app }) => {
  const rows = [1, 2].map((i) => ({
    jobId: 'abcd1234-1111-2222-3333-00000000000' + i,
    title: 'Report ' + i,
    status: 'Running',
    kind: 'review',
    startedAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
  }));
  await page.addInitScript(() => {
    const connections = (window.connections = new Set<string>()),
      timers = (window.timers = new Set<number>()),
      clocks = (window.clocks = new Set<number>());
    const interval = window.setInterval,
      stop = window.clearInterval,
      later = window.setTimeout,
      clear = window.clearTimeout;
    window.setInterval = ((fn: TimerHandler, n: number, ...args: unknown[]) => {
      const id = interval(fn, n, ...args);
      if (n === 1000) clocks.add(id);
      return id;
    }) as typeof window.setInterval;
    window.clearInterval = (id?: number) => {
      clocks.delete(id!);
      stop(id);
    };
    window.setTimeout = ((fn: Function, n: number, ...args: unknown[]) => {
      if (![1000, 2000, 5000, 10000].includes(n)) return later(fn, n, ...args);
      const id = later(() => {
        timers.delete(id);
        fn(...args);
      }, n);
      timers.add(id);
      return id;
    }) as typeof window.setTimeout;
    window.clearTimeout = (id?: number) => {
      timers.delete(id!);
      clear(id);
    };
    const original = window.fetch;
    window.fetch = async (input, init) => {
      const url = String(input);
      if (!url.endsWith('/events')) return original(input, init);
      const key = url + Math.random();
      connections.add(key);
      const body = new ReadableStream<Uint8Array>({
        start(controller) {
          window.stream = controller;
          init!.signal!.addEventListener(
            'abort',
            () => {
              connections.delete(key);
              controller.error(Error('aborted'));
            },
            { once: true },
          );
        },
        cancel() {
          connections.delete(key);
        },
      });
      return new Response(body, { headers: { 'Content-Type': 'text/event-stream' } });
    };
    const encoder = new TextEncoder();
    window.emitLine = (n) => {
      const line = String(n).padEnd(1024, 'x');
      window.stream.enqueue(
        encoder.encode(
          'id: 1-' +
            n +
            '-0\nevent: output\ndata: ' +
            JSON.stringify({ line, at: new Date().toISOString() }) +
            '\n\n',
        ),
      );
    };
  });
  await page.route('https://tutti.local/api/**', (r) => {
    const url = new URL(r.request().url()).pathname;
    const item = rows.find((row) => url.endsWith(row.jobId));
    return r.fulfill({
      json: item
        ? { ...item, draft: { ...item, prompt: 'Test' } }
        : url.endsWith('client')
          ? { id: 'bench', name: 'Local' }
          : { items: rows },
    });
  });
  await page.goto(app + '/connect');
  await page.fill('#tok', 'tutti_' + 'x'.repeat(43));
  await page.click('[type=submit]');
  await page.locator('.joblink').first().click();
  await page.waitForFunction(() => window.connections.size === 1);
});
test('L2-042.3 L2-024.1 preserves earlier entries as more arrive', async ({ page }) => {
  await page.evaluate(() => {
    for (let i = 1; i <= 550; i++) window.emitLine(i);
  });
  await expect(page.locator('.log__count')).toHaveText('550');
  expect(await page.locator('.log li').count()).toBeLessThanOrEqual(500);
  const log = page.locator('.log ol');
  await log.evaluate((el) => (el.scrollTop = 1000));
  const offset = await log.evaluate((el) => el.scrollTop);
  expect(offset).toBeGreaterThan(0);
  await page.evaluate(() => window.emitLine(551));
  await expect(page.locator('.log__count')).toHaveText('551');
  expect(await log.evaluate((el) => el.scrollTop)).toBe(offset);
  await page.getByRole('button', { name: 'Latest events' }).click();
  await expect(log.locator('li').last()).toContainText('551x');
  await page.getByRole('button', { name: 'Earlier events' }).click();
  await expect(log.locator('li').last()).toContainText('500x');
});
test('L2-042.2 L2-030.1 cleans up retries and clocks after 50 switches and 20 drops', async ({
  page,
}) => {
  test.setTimeout(90000);
  for (let n = 1; n <= 50; n++) {
    if (n <= 20) {
      await page.evaluate(() => window.stream.error(Error('drop')));
      await page.waitForFunction(() => window.timers.size === 1);
    }
    await page
      .locator('.joblink')
      .nth(n % 2)
      .click();
    await page.waitForFunction(
      () =>
        window.connections.size === 1 &&
        [...window.connections][0].includes(location.pathname + '/events') &&
        window.clocks.size === 1 &&
        !window.timers.size,
      null,
      { timeout: 2500 },
    );
  }
  await page.locator('.sidebar__new a').click();
  await page.waitForFunction(
    () => !(window.connections.size + window.timers.size + window.clocks.size),
  );
});
test('L2-042.1 L2-042.3 renders 10000 ordered 1 KiB events at 20 per second', async ({ page }) => {
  test.setTimeout(620000);
  const times = await page.evaluate(async () => {
    const arrivals: number[] = [],
      times: number[] = [];
    const start = performance.now();
    await new Promise<void>((resolve, reject) => {
      function send() {
        if (document.hidden) return reject(Error('Tab hidden'));
        arrivals.push(performance.now());
        window.emitLine(arrivals.length);
        if (arrivals.length < 10000)
          setTimeout(send, Math.max(0, start + arrivals.length * 50 - performance.now()));
      }
      function paint() {
        const count = Number(document.querySelector('.log__count')?.textContent ?? 0);
        if (document.querySelectorAll('.log li').length > 500)
          return reject(Error('Unbounded log'));
        if (count > times.length) {
          requestAnimationFrame(() => {
            while (times.length < count) times.push(performance.now() - arrivals[times.length]);
            if (count === 10000) resolve();
          });
        }
        if (count < 10000) requestAnimationFrame(paint);
      }
      send();
      paint();
    });
    return times;
  });
  expect(times).toHaveLength(10000);
  console.log('receipt to paint p95', p95(times));
  expect(p95(times)).toBeLessThanOrEqual(500);
  let next = 1;
  while (next <= 10000) {
    await expect(page.locator('.log ol')).toHaveAttribute('start', String(next));
    const lines = await page.locator('.log__text').allTextContents();
    expect(lines.length).toBeGreaterThan(0);
    for (const line of lines)
      if (line !== String(next++).padEnd(1024, 'x')) throw Error('Order mismatch at ' + (next - 1));
    if (next <= 10000) await page.getByRole('button', { name: 'Newer events' }).click();
  }
  expect(next).toBe(10001);
});
