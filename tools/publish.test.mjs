// Acceptance Test
// Traces to: L2-043, L2-044
// Description: Reject unusable production assets and restore a previously verified release.
import test from "node:test";
import assert from "node:assert/strict";
import {
  mkdtempSync,
  writeFileSync,
  readFileSync,
  mkdirSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

test("L2-043.3 L2-044.3 publishes verified assets and rolls back failed checks", async (t) => {
  const { publish } = await import("./local/publish.mjs");
  const home = mkdtempSync(join(tmpdir(), "baton-release-"));
  t.after(() => rmSync(home, { recursive: true, force: true }));
  const root = join(home, "wwwroot"),
    dist = join(home, "build");
  mkdirSync(root);
  mkdirSync(dist);
  const index = (hash, attrs = "") =>
    '<link rel="stylesheet" href="styles-' +
    hash +
    '.css" ' +
    attrs +
    '><script src="main-' +
    hash +
    '.js"></script>';
  const assets = (dir, hash, version) => {
    writeFileSync(join(dir, "index.html"), index(hash));
    writeFileSync(
      join(dir, "main-" + hash + ".js"),
      'const version="' + version + '"',
    );
    writeFileSync(join(dir, "styles-" + hash + ".css"), "body{}");
  };
  assets(root, "OLD", "0.1.1");
  assets(dist, "NEW", "0.1.2");
  const current = () => readFileSync(join(root, "index.html"), "utf8");
  const release = { home, dist, version: "0.1.2", verify: async () => {} };
  await assert.rejects(publish({ ...release, version: "0.2.0" }), /version/i);
  writeFileSync(
    join(dist, "index.html"),
    index("NEW", 'media="print" onload="this.media=1"'),
  );
  await assert.rejects(publish(release), /stylesheet/i);
  assert.equal(current(), index("OLD"));
  assets(dist, "NEW", "0.1.2");
  await assert.rejects(
    publish({
      ...release,
      verify: async () => {
        throw Error("verification");
      },
    }),
    /verification/,
  );
  assert.equal(current(), index("OLD"));
  await publish(release);
  assert.equal(current(), index("NEW"));
  await publish({ ...release, rollback: true });
  assert.equal(current(), index("OLD"));
  assert.equal(
    readFileSync(join(root, "main-NEW.js"), "utf8"),
    'const version="0.1.2"',
  );
});
