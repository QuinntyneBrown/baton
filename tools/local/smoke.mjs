// Acceptance Test
// Traces to: L2-043, L2-036
// Description: Check the production artifact over HTTPS without using client credentials.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { get } from 'node:https';
import { X509Certificate } from 'node:crypto';

const version = readFileSync('VERSION','utf8').trim();
const ca = new X509Certificate(readFileSync(process.argv[2])).toString();
function request(path) {
  return new Promise((resolve,reject) => {
    get('https://baton.local' + path, { ca, timeout: 5000 }, res => {
      let content = '';
      res.setEncoding('utf8');
      res.on('data', chunk => content += chunk);
      res.on('end', () => resolve({code:res.statusCode, content}));
    }).on('error',reject);
  });
}
const root = await request('/');
assert.equal(root.code,200);
for (const path of ['/connect','/jobs/abc','/connection']) {
  assert.deepEqual(await request(path),root);
}
const build = 'frontend/dist/baton/browser/';
for (const file of readdirSync(build).filter(f => /\.(css|js|svg)$/.test(f))) {
  const asset = await request('/'+file);
  assert.equal(asset.code,200);
  assert.equal(asset.content === readFileSync(build+file,'utf8'),true,file);
  if (file.startsWith('main-')) assert(asset.content.includes(version));
}
for (const path of ['/src/main.ts','/package.json','/.git/config.json','/tools/local/deploy.ps1']) {
  assert.equal((await request(path)).code,404);
}
console.log('HTTPS assets, routes and source boundaries passed for Baton ' + version);
