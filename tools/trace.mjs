import { globSync, readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export function review(spec, files, gaps) {
  const cases = new Map();
  const ids = new Set();
  let id;
  for (const line of spec.split(/\r?\n/)) {
    if (line.startsWith('## ')) id = line.match(/^## (L2-\d{3}):/)?.[1];
    if (!id) continue;
    ids.add(id);
    const number = line.match(/^(\d+)\. /)?.[1];
    if (number) cases.set(id + '.' + number, []);
  }
  if (!cases.size) throw Error('No criteria found');
  for (const [path, text] of Object.entries(files)) {
    const header = text.replaceAll('\r','').match(/^\/\/ Acceptance Test\n\/\/ Traces to: (L2-\d{3}(?:, L2-\d{3})*)\n\/\/ Description: \S/);
    if (!header) throw Error(path + ': invalid header');
    const refs = header[1].split(', ');
    for (const ref of refs) if (!ids.has(ref)) throw Error(path + ': unknown ' + ref);
    for (const [, title] of text.matchAll(/^\s*(?:test|it)\(\s*['"]([^'"]+)/gm)) {
      const keys = title.match(/L2-\d{3}\.\d+/g);
      if (!keys) throw Error(path + ': missing criterion in ' + title);
      for (const key of keys) {
        if (!cases.has(key) || !refs.includes(key.split('.')[0])) throw Error(path + ': unknown ' + key);
        cases.get(key).push(path);
      }
    }
  }
  for (const key of gaps) if (cases.get(key)?.length !== 0) throw Error('remove obsolete gap ' + key);
  const missing = [...cases].filter(([key, files]) => !files.length && !gaps.includes(key));
  if (missing.length) throw Error('missing ' + missing.map(([key]) => key).join(', '));
  return cases;
}

if (resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const read = p => readFileSync(p,'utf8');
  const tests = globSync(['frontend/src/**/*.spec.ts','tools/**/*.test.mjs','frontend/acceptance/*.test.mjs','frontend/e2e/**/*.spec.ts','frontend/benchmarks/**/*.spec.ts']);
  const gaps = process.argv.includes('--release') ? [] : JSON.parse(read('tools/uncovered.json'));
  const cases = review(read('docs/specs/L2.md'), Object.fromEntries(tests.map(p => [p,read(p)])), gaps);
  const states = JSON.parse(read('docs/mocks/manifest.json')).screens.filter(s => s.id !== 'brand')
    .flatMap(s => s.states.map(state => 'docs/mocks/' + s.kind + 's/' + s.id + '/' + state + '.html'));
  for (const path of states) if (!existsSync(path)) throw Error('missing ' + path);
  if (process.argv.includes('--list')) console.table(Object.fromEntries(cases));
  console.log(cases.size + ' criteria, ' + gaps.length + ' gaps, ' + states.length + ' mock states');
}

export function verifyEvidence(runs, checks) {
  if (!runs.length || runs[0].outcome !== 'failed') throw Error('Missing initial red run');
  const last = runs.at(-1);
  if (last.id !== runs[0].id || last.outcome !== 'passed') throw Error('Missing matching green run');
  for (const name of ['access','work','control','recovery','device','cleanup']) {
    if (!checks.includes(name)) throw Error('Missing live check: ' + name);
  }
}
