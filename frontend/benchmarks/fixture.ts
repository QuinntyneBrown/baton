import { test as base, expect } from '@playwright/test';
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
export const test = base.extend<{ app: string }>({
  app: async ({}, use) => {
    const server = createServer((req, res) => {
      const file = req.url!.slice(1);
      const asset = /^[\w.-]+\.(js|css)$/.exec(file);
      res.setHeader(
        'Content-Type',
        asset ? (asset[1] === 'js' ? 'application/javascript' : 'text/css') : 'text/html',
      );
      res.end(readFileSync('dist/baton/browser/' + (asset ? file : 'index.html')));
    });
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    try {
      await use('http://127.0.0.1:' + (server.address() as { port: number }).port);
    } finally {
      server.close();
    }
  },
});
test.use({
  viewport: { width: 1440, height: 900 },
  channel: process.env['BATON_CHROME'] ? 'chrome' : 'chromium',
});
export function p95(times: number[]) {
  expect(times.length).toBeGreaterThan(0);
  return [...times].sort((a, b) => a - b)[Math.ceil(times.length * 0.95) - 1];
}
export { expect };
