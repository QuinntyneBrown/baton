// Acceptance Test
// Traces to: L2-019, L2-022, L2-035
// Description: Use the deployed SPA against Tutti on a disposable mesh with an in-memory agent.
import { createRequire } from "node:module";
import { createServer } from "node:https";
import { readFileSync } from "node:fs";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { createInterface } from "node:readline";
import { homedir } from "node:os";
import { createGateway } from "../../../../tutti/scripts/lib/gateway.mjs";

const { chromium, expect } = createRequire(
  new URL("../../../frontend/package.json", import.meta.url),
)("@playwright/test");
const tls = homedir() + "/Library/Application Support/Tutti/tls/tutti.local";
const node = spawn(
  "dotnet",
  ["run", "--no-launch-profile", "--project", "tools/local/worker"],
  { stdio: ["pipe", "pipe", "inherit"] },
);
const exit = once(node, "exit");
let browser, server, alias;
try {
  const config = await new Promise((resolve, reject) => {
    const timer = setTimeout(
      () => reject(Error("Worker startup timed out")),
      30000,
    );
    createInterface({ input: node.stdout }).on("line", (line) => {
      if (!line.startsWith('{"port":')) return;
      clearTimeout(timer);
      resolve(JSON.parse(line));
    });
    exit.then(() => {
      clearTimeout(timer);
      reject(Error("Worker exited"));
    });
  });
  const upstreamHost = "127.0.0.1:" + config.port;
  const gateway = createGateway({
    apiUrl: "http://" + upstreamHost,
    upstreamHost,
    publicHostname: "tutti.local",
  });
  let stream;
  let resumed = false;
  server = createServer(
    { key: readFileSync(tls + "-key.pem"), cert: readFileSync(tls + ".pem") },
    (request, response) => {
      if (request.method === "GET" && request.url.endsWith("/events")) {
        stream = response;
        response.on("pipe", (source) =>
          response.on("close", () => source.destroy()),
        );
        if (request.headers["last-event-id"]) resumed = true;
      }
      gateway.handleRequest(request, response);
    },
  );
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const origin = "https://tutti.local:" + server.address().port;
  browser = await chromium.launch({ channel: "chrome" });
  async function connect(token) {
    const page = await (await browser.newContext()).newPage();
    page.setDefaultTimeout(6000);
    await page.goto("https://baton.local/connect");
    await page.locator("#addr").fill(origin);
    await page.locator("#tok").fill(token);
    await page.locator("[type=submit]").click();
    await expect(page.locator(".newjob")).toBeVisible();
    return page;
  }
  const first = await connect(config.a);
  const other = await connect(config.b);
  const post = first.waitForResponse(
    (r) => r.url() === origin + "/api/jobs" && r.request().method() === "POST",
  );
  await first.getByLabel("Job kind", { exact: true }).selectOption("review");
  await first.locator(".composer__text").fill("Return the word done.");
  await first.getByRole("button", { name: "Options" }).click();
  await first.getByLabel("Title", { exact: true }).fill("Private fixture");
  await first.getByRole("button", { name: "Send", exact: true }).click();
  const response = await post;
  expect(response.status()).toBe(202);
  const { jobId } = await response.json();
  await expect(first).toHaveURL("https://baton.local/jobs/" + jobId);
  await expect(first.locator(".composer__text")).toHaveValue("");
  await expect(first.locator("main h1")).toHaveText("Private fixture");
  await expect(first.locator(".settings")).toContainText(/review/i);
  await expect(first.locator(".log")).toContainText("Working", {
    timeout: 15000,
  });
  stream.destroy();
  await expect(first.getByText(/Reconnecting/)).toBeVisible();
  await expect(first.locator("main .status")).toHaveText("Succeeded", {
    timeout: 20000,
  });
  await expect(first.locator(".log")).toContainText("done");
  expect(resumed).toBe(true);
  await expect(
    first.locator(".log").getByText("Working", { exact: true }),
  ).toHaveCount(1);
  await first.getByRole("link", { name: "All jobs" }).click();
  await first.getByRole("tab", { name: /Succeeded/ }).click();
  await first.getByRole("searchbox").fill(jobId.toUpperCase());
  await expect(first.locator(".joblist__row")).toHaveCount(1);
  await first.getByRole("searchbox").fill("no such title");
  await first.getByRole("button", { name: "Clear search" }).click();
  await first.locator(".joblist__row").first().click();
  await expect(first.locator("main")).toContainText(jobId);
  await first.reload();
  await expect(first.locator(".output pre")).toContainText("done");
  await expect(first.locator("main")).toContainText("Return the word done.");
  await other.goto(first.url());
  await expect(other.locator("main")).toContainText("Job unavailable");
  await other.getByRole("navigation").getByText("All jobs").click();
  await expect(other.locator("main")).toContainText("No jobs yet");
  await first.getByRole("link", { name: "New job" }).click();
  await first.locator(".composer__text").fill("Return a JSON answer.");
  await first.getByRole("button", { name: "Options" }).click();
  await first.getByRole("button", { name: "JSON with schema" }).click();
  await first
    .locator("#schema")
    .fill('{"type":"object","required":["answer"]}');
  await first.getByRole("button", { name: "Send", exact: true }).click();
  await expect(first.locator(".output")).toContainText("matched the schema", {
    timeout: 15000,
  });
  await expect(first.locator(".output pre")).toContainText("42");
  for (const push of [false, true]) {
    await first.getByRole("link", { name: "New job" }).click();
    await first
      .locator(".composer__text")
      .fill(
        "Disposable repository check " + (push ? "with push" : "without push"),
      );
    await first.getByRole("button", { name: "Options" }).click();
    await first
      .getByLabel("Repository", { exact: true })
      .fill("https://example.invalid/fixture.git");
    if (push) await first.getByRole("switch", { name: "Push branch" }).click();
    await first.getByRole("button", { name: "Send", exact: true }).click();
    await expect(first.locator(".settings")).toContainText("fixture.git");
    await expect(first.locator(".settings")).toContainText(push ? "Yes" : "No");
  }
  await first.getByRole("link", { name: "New job" }).click();
  await expect(first.locator(".newjob")).toBeVisible();
  await first.locator(".composer__text").fill("Parent job");
  const submission = first.waitForResponse(
    (r) => r.url() === origin + "/api/jobs" && r.request().method() === "POST",
  );
  await first.locator(".composer__text").press("Enter");
  await expect(first.locator(".composer__after")).toBeVisible();
  const parent = (await (await submission).json()).jobId;
  await expect(first.locator(".jobhead__id")).toContainText(parent);
  await first.locator(".composer__text").fill("Child job");
  const child = first.waitForResponse(
    (r) => r.url() === origin + "/api/jobs" && r.request().method() === "POST",
  );
  await first.locator(".composer__text").press("Enter");
  const accepted = await child;
  expect(accepted.request().postDataJSON().dependsOn).toEqual([parent]);
  await expect(first.locator(".jobhead__id")).toContainText(
    (await accepted.json()).jobId,
  );
  await expect(first.locator("main .status")).toHaveText("Succeeded", {
    timeout: 20000,
  });
  const denied = await other.request.post(origin + "/api/jobs", {
    headers: {
      Authorization: "Bearer " + config.b,
      Origin: "https://baton.local",
    },
    maxRedirects: 0,
    data: {
      title: "Denied",
      kind: "test",
      prompt: "Denied",
      dependsOn: [parent],
    },
  });
  expect(denied.status()).toBe(400);
  const missing = "11111111-2222-3333-4444-555555555555";
  for (const id of [parent, missing]) {
    for (const suffix of ["", "/events", "/output", "/cancel"]) {
      const result = await other.request.fetch(
        origin + "/api/jobs/" + id + suffix,
        {
          method: suffix === "/cancel" ? "POST" : "GET",
          headers: {
            Origin: "https://baton.local",
            Authorization: "Bearer " + config.b,
            Accept:
              suffix === "/events" ? "text/event-stream" : "application/json",
          },
          maxRedirects: 0,
          timeout: 5000,
        },
      );
      expect(result.status()).toBe(404);
      expect((await result.text()).includes("Parent job")).toBe(false);
    }
    const dependency = await other.request.post(origin + "/api/jobs", {
      headers: {
        Origin: "https://baton.local",
        Authorization: "Bearer " + config.b,
      },
      maxRedirects: 0,
      data: {
        kind: "review",
        title: "Missing",
        prompt: "Denied",
        dependsOn: [id],
      },
    });
    expect(dependency.status()).toBe(400);
  }
  const parallel = await other.context().newPage();
  await parallel.goto("https://baton.local/new");
  await parallel.locator(".composer__text").fill("Private isolation marker");
  await other.getByRole("link", { name: /Connection/ }).click();
  await other.getByRole("button", { name: /Sign out and/ }).click();
  await other
    .getByRole("dialog")
    .getByText("Sign out", { exact: true })
    .click();
  await parallel.waitForURL("https://baton.local/connect");
  await other.goBack();
  await expect(other.locator("#tok")).toBeVisible();
  const stored = JSON.stringify(
    await parallel.context().storageState({ indexedDB: true }),
  );
  expect(
    stored.includes(config.b) || stored.includes("Private isolation marker"),
  ).toBe(false);
  const ids = [];
  for (const kind of ["implement", "implement", "review"]) {
    await first.getByRole("link", { name: "New job" }).click();
    await first.locator(".composer__text").fill("Match " + ids.length);
    await first.getByLabel("Job kind", { exact: true }).selectOption(kind);
    await first.getByRole("button", { name: "Options" }).click();
    await first.locator("#caps").fill("missing-worker");
    await first.locator("#dedup").fill("Same.Key");
    const result = first.waitForResponse(
      (r) =>
        r.url() === origin + "/api/jobs" && r.request().method() === "POST",
    );
    await first.getByRole("button", { name: "Send", exact: true }).click();
    const reply = await (await result).json();
    expect(reply.deduplicated).toBe(ids.length === 1);
    ids.push(reply.jobId);
    await expect(first.locator(".jobhead__id")).toContainText(reply.jobId);
    await expect(
      first.locator('nav a[href="/jobs/' + reply.jobId + '"]'),
    ).toHaveCount(1);
  }
  expect(ids[0]).toBe(ids[1]);
  expect(ids[0]).not.toBe(ids[2]);
  await first.getByRole("button", { name: "Cancel job" }).click();
  await first.getByRole("dialog").getByText("Cancel job").click();
  await expect(first.locator("main .status")).toHaveText("Cancelled", {
    timeout: 10000,
  });
  alias = createServer(
    { key: readFileSync(tls + "-key.pem"), cert: readFileSync(tls + ".pem") },
    gateway.handleRequest,
  );
  alias.listen(0, "127.0.0.1");
  await once(alias, "listening");
  const destination = "https://tutti.local:" + alias.address().port;
  await first.getByRole("link", { name: /Connection/ }).click();
  await first.getByRole("button", { name: "Change address" }).click();
  await first.locator("#alias").fill(destination);
  const refreshed = first.waitForResponse((r) =>
    r.url().startsWith(destination + "/api/jobs?"),
  );
  await first.getByRole("button", { name: "Check and save" }).click();
  expect((await refreshed).ok()).toBe(true);
  await expect(first.locator("main")).toContainText(destination);
  console.log(
    "Isolated worker passed history, thread refresh and second-client denial.",
  );
} finally {
  await browser?.close();
  alias?.closeAllConnections();
  alias?.close();
  server?.closeAllConnections();
  server?.close();
  node.stdin.end();
  const [code] = await exit;
  if (code !== 0) throw Error("Worker cleanup failed");
}
