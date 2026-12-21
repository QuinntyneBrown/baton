import { version } from '../../package.json';
type Operation = 'identity' | 'submit' | 'cancel' | 'stream' | 'history' | 'detail' | 'recovery';
const name = 'baton.operation';
export function clearOperations() {
  performance.clearMarks(name);
}
export function record(
  operation: Operation,
  start: number,
  outcome: 'network' | 'ok' | 'rejected' | 'unavailable' | 'interrupted',
  retries = 0,
  status?: number,
  updates?: number,
) {
  const detail = {
    timestamp: new Date().toISOString(),
    version,
    operation,
    duration: Math.max(0, Math.round(performance.now() - start)),
    outcome,
    status,
    retries,
    updates,
  };
  const marks = performance.getEntriesByName(name, 'mark') as PerformanceMark[];
  if (marks.length >= 100) {
    clearOperations();
    for (const mark of marks.slice(-99))
      performance.mark(name, { detail: mark.detail, startTime: mark.startTime });
  }
  performance.mark(name, { detail });
}
export async function measured(operation: Operation, url: string, init: RequestInit, retries = 0) {
  const start = performance.now();
  try {
    const response = await fetch(url, init);
    record(
      operation,
      start,
      response.ok ? 'ok' : response.status >= 500 ? 'unavailable' : 'rejected',
      retries,
      response.status,
    );
    return response;
  } catch (error) {
    if (!(error instanceof DOMException && error.name === 'AbortError'))
      record(operation, start, 'network', retries);
    throw error;
  }
}
