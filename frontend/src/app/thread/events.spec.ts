// Acceptance Test
// Traces to: L2-024
// Description: Preserve split stream frames across UTF-8 and line boundaries.
import { it, expect } from 'vitest';
import { frames } from './events';
it('L2-024.1 decodes split bytes and multiline data in order', async () => {
  const stream = new ReadableStream({
    start(controller) {
      for (const byte of new TextEncoder().encode(
        ': hi\r\n\r\nid: 1\r\nevent: output\r\ndata: café\r\ndata: 2\r\n\r\nevent: end\ndata: {}\n\n',
      ))
        controller.enqueue(Uint8Array.of(byte));
      controller.close();
    },
  });
  const entries = [];
  for await (const frame of frames(stream)) entries.push(frame);
  expect(entries.map((x) => x.data)).toEqual(['café\n2', '{}']);
});
