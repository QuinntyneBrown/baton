export async function* frames(body: ReadableStream<Uint8Array>) {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) return;
      buffer += decoder.decode(value, { stream: true });
      let end;
      while ((end = /\r?\n\r?\n/.exec(buffer))) {
        const lines = buffer.slice(0, end.index).split(/\r?\n/);
        buffer = buffer.slice(end.index + end[0].length);
        const fields = (name: string) =>
          lines
            .filter((line) => line.startsWith(name + ':'))
            .map((line) => line.slice(name.length + 1).replace(/^ /, ''));
        const data = fields('data');
        if (data.length)
          yield { id: fields('id').at(-1), type: fields('event').at(-1), data: data.join('\n') };
      }
      if (buffer.length > 4194304) throw Error('Oversized event');
    }
  } finally {
    await reader.cancel().catch(() => {});
  }
}
