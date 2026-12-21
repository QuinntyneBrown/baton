import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const pkgPath = 'frontend/package.json';
const lockPath = 'frontend/package-lock.json';
const read = path => JSON.parse(readFileSync(path, 'utf8'));
const pkg = read(pkgPath);
const lock = read(lockPath);
if (!/^\d+\.\d+\.\d+$/.test(pkg.version)) throw Error('Invalid version');
const [major, minor, patch] = pkg.version.split('.').map(Number);
const previous = JSON.parse(execFileSync('git', ['show','HEAD:frontend/package.json'], {encoding:'utf8'}));
const next = previous.version !== pkg.version ? pkg.version :
  pkg.version === '0.0.0' ? '0.1.0' : [major, minor, patch + 1].join('.');
pkg.version = lock.version = lock.packages[''].version = next;
for (const [path, data] of [[pkgPath, pkg], [lockPath, lock]]) {
  writeFileSync(path, JSON.stringify(data, null, 2) + '\n');
}
writeFileSync('VERSION', next + '\n');
