// Acceptance Test
// Traces to: L2-018, L2-024, L2-025, L2-035, L2-044
// Description: Connect a disposable browser to the installed services and verify real worker results.
import { device } from "./device/check.mjs";
import { repository } from "./read-only-repository.mjs";
let repo;
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import assert from "node:assert/strict";
import { verifyEvidence } from "../trace.mjs";
const { chromium, request, expect } = createRequire(
  new URL("../../frontend/package.json", import.meta.url),
)("@playwright/test");
const version = readFileSync(
  new URL("../../VERSION", import.meta.url),
  "utf8",
).trim();
const baton = "https://baton.local",
  tutti = "https://tutti.local",
  api = tutti + "/api/jobs";
const owner = await request.newContext({ baseURL: tutti, maxRedirects: 0 });
const clients = new Map(),
  jobs = new Map(),
  checks = [];
const connections = [];
let unsafe = false,
  posts = 0,
  browser,
  headers,
  step = "owner";
function mark(name) {
  checks.push(name);
  console.log("passed", name);
}
async function issue() {
  const r = await owner.post("/api/client-tokens", {
    headers,
    data: {
      name: "Baton QA " + randomUUID().slice(0, 8),
      allowedOrigins: [baton],
    },
  });
  assert.equal(r.status(), 201);
  const client = await r.json();
  clients.set(client.id, client.token);
  return client;
}
async function revoke(client) {
  const r = await owner.delete("/api/client-tokens/" + client.id, { headers });
  assert(r.ok());
  clients.delete(client.id);
}
async function connect(client) {
  const context = await browser.newContext({
    serviceWorkers: "block",
    permissions: ["clipboard-read", "clipboard-write", "notifications"],
  });
  context.setDefaultTimeout(10000);
  context.on("request", (r) => {
    const url = new URL(r.url());

    if (
      r.redirectedFrom() ||
      ![baton, tutti].includes(url.origin) ||
      url.href.includes("tutti_") ||
      (url.origin === baton && r.headers().authorization)
    )
      unsafe = true;
    if (url.href === api && r.method() === "POST") posts++;
  });
  context.on("response", (r) => {
    if (r.fromServiceWorker()) unsafe = true;
    if (
      r.url() === api ||
      r.url() === tutti + "/api/client" ||
      r.request().resourceType() === "document"
    ) {
      connections.push(
        r
          .serverAddr()
          .then(
            (addr) =>
              !!addr &&
              ["127.0.0.1", "::1", "[::1]"].includes(addr.ipAddress) &&
              addr.port === 443,
          )
          .catch(() => false),
      );
    }
  });
  const page = await context.newPage();
  await page.goto(baton + "/connect");
  await expect(page.locator("footer.auth__foot")).toContainText(version);
  await page.fill("#tok", client.token);
  await page.locator("[type=submit]").press("Enter");
  await expect(page.locator(".newjob")).toBeVisible();
  return page;
}
const button = (page, name) => page.getByRole("button", { name, exact: true });
const editor = (p) => p.locator(".composer__text");
async function submit(page, client, prompt, options = {}) {
  await editor(page).fill(prompt);
  await button(page, "Options").click();
  await page.fill("#title", options.title ?? "Baton smoke");
  await page.fill("#minutes", "2");
  await page.fill("#attempts", "1");
  await page.selectOption("#priority", "low");
  await page.fill("#caps", options.cap ?? "agent:codex");
  await page.press("#caps", "Enter");
  if (options.key) await page.fill("#dedup", options.key);
  if (options.repo) {
    await page.fill("#repo", options.repo);
    await page.fill("#ref", options.ref ?? "main");
  }
  if (options.json) {
    await button(page, "JSON with schema").click();
    await page.fill(
      "#schema",
      '{"type":"object","required":["value"],"properties":{"value":{"type":"integer"}}}',
    );
  }
  const accepted = page.waitForResponse(
    (r) => r.url() === api && r.request().method() === "POST",
  );
  await button(page, "Send").click();
  const response = await accepted;
  assert.equal(response.status(), 202);
  const item = await response.json();
  assert.match(item.jobId, /^[0-9a-f-]{36}$/);
  jobs.set(item.jobId, client);
  await expect(page.locator(".jobhead__id")).toContainText(item.jobId);
  return item;
}
async function result(page, json = false) {
  await page
    .locator("main header .status")
    .filter({ hasText: /Succeeded|Failed|Cancelled/ })
    .waitFor({ timeout: 150000 });
  const status = await page.locator("main header .status").innerText();
  console.log("worker", status);
  assert.equal(status, "Succeeded");
  const output = page.locator(".output pre");
  await expect(output).toContainText(json ? "42" : "BATON_OK");
  if (json)
    await expect(page.locator(".output")).toContainText("matched the schema");
  await button(page, json ? "Copy JSON" : "Copy output").click();
  await expect(page.locator("header [role=status]").last()).toHaveText(
    "Copied",
  );
  assert.equal(
    await page.evaluate(() => navigator.clipboard.readText()),
    await output.textContent(),
  );
}
async function cleanup() {
  let ok = true;
  for (const [id, client] of jobs) {
    if (!clients.has(client.id)) continue;
    try {
      const h = { Authorization: "Bearer " + client.token };
      const r = await owner.get(api + "/" + id, { headers: h });
      if (!r.ok()) throw Error();
      if (["Running", "Blocked", "Queued"].includes((await r.json()).status)) {
        const stop = await owner.post(api + "/" + id + "/cancel", {
          headers: h,
        });
        if (!stop.ok() && stop.status() !== 409) throw Error();
      }
    } catch {
      ok = false;
    }
  }
  for (const id of clients.keys())
    try {
      await revoke({ id });
    } catch {
      ok = false;
    }
  await browser?.close();
  await owner.dispose();
  assert(ok, "live cleanup failed");
  mark("cleanup");
}
try {
  await owner.get("/");
  const csrf = (await owner.storageState()).cookies.find(
    (c) => c.name === "__Host-Tutti-CSRF",
  );
  headers = { Origin: tutti, "X-CSRF-Token": csrf.value };
  const node = await (await owner.get("/api/node")).json();
  assert(node.accepting && node.capabilities.includes("agent:codex"));
  assert.equal((await (await owner.get("/api/peers")).json()).length, 0);
  browser = await chromium.launch({ channel: "chrome" });
  console.log(
    "Baton",
    version,
    "Chrome",
    browser.version(),
    "Tutti",
    node.version,
  );
  step = "connect";
  const a = await issue();
  const p = await connect(a);
  await p.reload();
  await expect(p.locator(".newjob")).toBeVisible();
  step = "text";
  const text = await submit(
    p,
    a,
    "Write only BATON_OK to the file specified by the TUTTI_OUTPUT_FILE environment variable. Do no other work. Reply BATON_OK.",
  );
  await expect(p.locator(".settings")).toContainText("agent:codex");
  await expect(p.locator(".settings")).toContainText("120 seconds");
  await expect(p.locator(".log li").first()).toBeVisible({ timeout: 30000 });
  step = "text result";
  await result(p);
  await p.reload();
  await expect(p.locator(".output pre")).toContainText("BATON_OK");
  mark("text");
  step = "queued";
  const home = async () => {
    await p.locator(".sidebar__new a").click();
    await expect(p.locator(".newjob")).toBeVisible();
  };
  const state = async (value) =>
    expect(p.locator("main header .status")).toHaveText(value, {
      timeout: 30000,
    });
  const key = randomUUID(),
    opts = { key, cap: "baton:" + key.slice(0, 8), title: "Queued check" };
  await home();
  const queued = await submit(
    p,
    a,
    "No work. This test is cancelled before execution.",
    opts,
  );
  await state("Queued");
  await home();
  const dupe = await submit(p, a, "Do no work.", opts);
  assert(dupe.deduplicated && dupe.jobId === queued.jobId);
  step = "blocked";
  const child = await submit(p, a, "No work. Waiting for a cancelled parent.", {
    title: "Blocked check",
    cap: opts.cap,
  });
  await state("Blocked");
  step = "offline";
  await p.locator(".log li").first().waitFor();
  const before = posts;
  const context = p.context();
  let resumed = false;
  p.on("request", (r) => {
    if (
      r.url() === api + "/" + child.jobId + "/events" &&
      r.headers()["last-event-id"]
    )
      resumed = true;
  });
  await context.setOffline(true);
  await expect(p.locator(".banner--danger")).toBeVisible();
  await editor(p).fill("Remains local until sent");
  await expect(button(p, "Send")).toBeDisabled();
  await p.waitForTimeout(1300);
  await context.setOffline(false);
  await expect(p.locator(".banner--success")).toBeVisible({ timeout: 12000 });
  await expect(editor(p)).toHaveValue("Remains local until sent");
  assert.equal(posts, before);
  await expect.poll(() => resumed, { timeout: 15000 }).toBe(true);
  mark("recovery");
  await expect(
    p.locator(".log__text").getByText("Blocked", { exact: true }),
  ).toHaveCount(1);
  step = "explicit send";
  await submit(p, a, "Remains local until sent", {
    title: "Recovered draft",
    cap: opts.cap,
  });
  assert.equal(posts, before + 1);
  await state("Blocked");
  step = "cancel";
  const cancel = async () => {
    await button(p, "Cancel job").click();
    await p
      .getByRole("dialog")
      .getByText("Cancel job", { exact: true })
      .click();
    await state("Cancelled");
  };
  await cancel();
  await p.goto(baton + "/jobs/" + child.jobId);
  await state("Blocked");
  await cancel();
  await p.goto(baton + "/jobs/" + queued.jobId);
  await state("Queued");
  step = "device";
  await device(a.token, queued.jobId, cancel);
  mark("device");
  await p.reload();
  await state("Cancelled");
  await button(p, "Send again").click();
  await expect(editor(p)).toHaveValue(
    "No work. This test is cancelled before execution.",
  );
  await editor(p).fill("Revised");
  await p.reload();
  await p.goto(baton + "/jobs/" + queued.jobId);
  await expect(p.locator(".prompt__bubble")).toHaveText(
    "No work. This test is cancelled before execution.",
  );
  step = "failed checkout";
  repo = await repository();
  await home();
  await submit(p, a, "Do no work.", {
    title: "Missing ref",
    repo: repo.url,
    ref: "missing",
  });
  await state("Failed");
  mark("control");
  step = "schema";
  await home();
  const schema = await submit(
    p,
    a,
    'Write only {"value":42} to the file specified by the TUTTI_OUTPUT_FILE environment variable. Do no other work.',
    { title: "Schema check", repo: repo.url, json: true },
  );
  await expect(p.locator(".settings")).toContainText("check.git @ main");
  await home();
  await expect(
    p.locator('.joblink[href="/jobs/' + schema.jobId + '"]'),
  ).toHaveCount(1);
  await expect(p.locator(".toast--success")).toHaveCount(1, {
    timeout: 150000,
  });
  await p.locator(".toast--success").getByText("View output").click();
  await result(p, true);
  await p.reload();
  await expect(p.locator(".output pre")).toContainText("42");
  await p.locator(".sidebar__all").click();
  await p.getByRole("searchbox").fill(text.jobId);
  await expect(p.locator(".joblist__row")).toHaveCount(1);
  mark("work");
  step = "isolation";
  const otherTab = await context.newPage();
  await otherTab.goto(baton + "/jobs/" + text.jobId);
  await expect(otherTab.locator(".output pre")).toContainText("BATON_OK");
  const b = await issue();
  const separate = await connect(b);
  await separate.goto(baton + "/jobs/" + text.jobId);
  await expect(separate.locator("main")).toContainText("Job unavailable");
  await separate.locator(".sidebar__account").click();
  await button(separate, "Sign out and forget token").click();
  await separate
    .getByRole("dialog")
    .getByText("Sign out", { exact: true })
    .click();
  await expect(separate.locator("#result")).toContainText("Signed out");
  await p.locator(".sidebar__account").click();
  await expect(p.locator("app-connection")).toContainText(version);
  await button(p, "Replace token").click();
  await p.fill("#replacement", b.token);
  await p
    .getByRole("dialog")
    .getByRole("button", { name: "Replace token" })
    .click();
  await expect(p.locator("app-connection")).toContainText(b.id);
  await expect(otherTab.locator("#result")).toContainText("Signed out");
  await p.locator(".sidebar__all").click();
  await expect(p.locator("main")).toContainText("No jobs yet");
  await revoke(b);
  await p.reload();
  await expect(p.getByRole("alert")).toContainText("revoked");
  for (const c of [context, separate.context()]) {
    const persisted = JSON.stringify(await c.storageState({ indexedDB: true }));
    assert(
      ![a.token, b.token, text.jobId, "BATON_OK"].some((privateValue) =>
        persisted.includes(privateValue),
      ),
    );
  }
  mark("access");

  assert(!unsafe);
  assert(
    connections.length > 0 && (await Promise.all(connections)).every(Boolean),
  );
} catch (error) {
  console.error(
    "Failed live step",
    step,
    error.name,
    error.stack
      ?.split("\n")
      .find((s) => s.includes("check.mjs:"))
      ?.split("check.mjs:")
      .pop(),
    error.stack
      ?.split("\n")
      .find((s) => s.includes("live.mjs:"))
      ?.split("live.mjs:")
      .pop(),
  );
  process.exitCode = 1;
} finally {
  repo?.close();
  await cleanup();
}

if (!process.exitCode) {
  const red = JSON.parse(
    readFileSync(new URL("./recovery-red.json", import.meta.url), "utf8"),
  );
  verifyEvidence(
    [
      red,
      {
        id: "L2-030.1",
        outcome: checks.includes("recovery") ? "passed" : "failed",
        build: version,
      },
    ],
    checks,
  );
  console.log("Live matrix complete", version);
}
