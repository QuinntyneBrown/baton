// Acceptance Test
// Traces to: L2-044
// Description: Reject regressions and invalid acceptance evidence.
import test from 'node:test';
import assert from 'node:assert/strict';
import { review } from './trace.mjs';

const spec = '## L2-001: Example\n1. First\n2. Second';
const source = "// Acceptance Test\n// Traces to: L2-001\n// Description: Example\nit('L2-001.1 first', fn)";
const check = (s, gaps = ['L2-001.2']) => review(spec, {example:s}, gaps);

test('L2-044.1 requires a valid header', () => {
  assert.throws(() => check(source.slice(20)), /header/);
  assert.throws(() => check(source.replace('001','999')), /unknown/);
});

test('L2-044.2 detects missing, unexpected and recovered cases', () => {
  assert.throws(() => check(source, []), /missing L2-001.2/);
  assert.throws(() => check(source.replace('.1','.3')), /unknown/);
  assert.throws(() => check(source, ['L2-001.1','L2-001.2']), /remove/);
  assert.equal(check(source).get('L2-001.1')[0], 'example');
});
