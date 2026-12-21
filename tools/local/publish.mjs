import { readFileSync, writeFileSync, renameSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { homedir } from "node:os";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";

function replace(path, data) {
  const temporary = path + "." + randomUUID();
  writeFileSync(temporary, data, { flag: "wx", mode: 0o600 });
  renameSync(temporary, path);
}
async function verify(files) {
  for (const [name, expected] of files) {
    const response = await fetch("https://baton.local/" + name, {
      redirect: "error",
      signal: AbortSignal.timeout(10000),
    });
    if (
      !response.ok ||
      !expected.equals(Buffer.from(await response.arrayBuffer()))
    )
      throw Error("Deployed content mismatch for " + name);
  }
}
export async function publish({
  home,
  dist,
  version,
  rollback = false,
  verify: check = verify,
}) {
  const root = join(home, "wwwroot"),
    index = join(root, "index.html"),
    backup = join(home, "previous-index.html");
  const previous = readFileSync(index);
  const next = readFileSync(rollback ? backup : join(dist, "index.html"));
  const html = next.toString();
  const main = html.match(/src="(main-[\w-]+\.js)"/)?.[1];
  const css = html.match(/href="(styles-[\w-]+\.css)"/)?.[1];
  if (!main || !css || /onload\s*=|media="print"/i.test(html))
    throw Error("Missing script or blocked production stylesheet");
  const files = new Map();
  for (const name of [
    main,
    css,
    ...(html.includes('href="baton.svg"') ? ["baton.svg"] : []),
  ]) {
    const path = join(root, name);
    const bytes = readFileSync(rollback ? path : join(dist, name));
    if (!rollback && name === main && !bytes.includes('"' + version + '"'))
      throw Error("Build version mismatch");
    if (existsSync(path) && !readFileSync(path).equals(bytes))
      throw Error("Refusing to replace a referenced asset: " + name);
    files.set(name, bytes);
  }
  if (!rollback)
    for (const [name, data] of files)
      if (!existsSync(join(root, name))) replace(join(root, name), data);
  const changed = !next.equals(previous);
  if (changed) {
    replace(backup, previous);
    replace(index, next);
  }
  files.set("index.html", next);
  try {
    await check(files);
  } catch (error) {
    if (changed) replace(index, previous);
    throw error;
  }
  return main;
}
if (resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (
    process.argv.length > 3 ||
    (process.argv[2] && process.argv[2] !== "--rollback")
  )
    throw Error("Expected --rollback or no arguments");
  const asset = await publish({
    home: join(homedir(), "Library/Application Support/Baton"),
    dist: fileURLToPath(
      new URL("../../frontend/dist/baton/browser", import.meta.url),
    ),
    version: readFileSync(
      new URL("../../VERSION", import.meta.url),
      "utf8",
    ).trim(),
    rollback: process.argv[2] === "--rollback",
  });
  console.log("Verified", asset);
}
