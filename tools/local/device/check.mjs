import puppeteer from "puppeteer-core";
import { build } from "esbuild";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";

// Playwright forces foreground focus. Use a separate Chrome profile for native visibility.
export async function device(token, id, finish) {
  const origin = "https://baton.local";
  const browser = await puppeteer.launch({ channel: "chrome" });
  let unsafe = false;
  try {
    const ctx = browser.defaultBrowserContext();
    await ctx.overridePermissions(origin, ["notifications"]);
    const page = await browser.newPage();
    page.setDefaultTimeout(12000);
    page.on("request", (req) => {
      if (
        ![origin, "https://tutti.local"].includes(new URL(req.url()).origin) ||
        req.redirectChain().length
      )
        unsafe = true;
    });
    page.on("response", (res) => {
      if (res.fromServiceWorker()) unsafe = true;
    });
    const bundle = await build({
      stdin: {
        contents:
          "import {virtual} from '@guidepup/virtual-screen-reader';window.reader=virtual",
        resolveDir: fileURLToPath(new URL(".", import.meta.url)),
      },
      bundle: true,
      write: false,
    });
    await page.evaluateOnNewDocument(bundle.outputFiles[0].text);
    await page.evaluateOnNewDocument(() => {
      window.shown = [];
      window.Notification = new Proxy(Notification, {
        construct(target, args) {
          const notice = Reflect.construct(target, args);
          notice.addEventListener("show", () =>
            window.shown.push(notice.title),
          );
          return notice;
        },
      });
    });
    await page.setViewport({ width: 375, height: 812 });
    await page.goto(origin + "/connect");
    await page.waitForSelector("#tok");
    await page.keyboard.press("Tab");
    assert(
      await page.evaluate(() => document.activeElement.matches(".skip-link")),
    );
    await page.click('[aria-label="Light theme"]');
    assert(
      await page.evaluate(
        () => document.documentElement.dataset.theme === "light",
      ),
    );
    await page.click('[aria-label="Light theme"]');
    await page.type("#tok", token);
    await page.click("[type=submit]");
    await page.waitForSelector(".composer__text");
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    assert.equal(
      await page.evaluate(
        async () =>
          (await navigator.permissions.query({ name: "microphone" })).state,
      ),
      "denied",
    );
    await page.click('[aria-label="Dictate"]');
    if (await page.$("dialog[open]"))
      await page.click("dialog[open] .btn--primary");
    await page.waitForSelector("app-composer [role=alert]");
    await page.type(".composer__text", "Still typing");
    assert.equal(
      await page.$eval(".composer__text", (el) => el.value),
      "Still typing",
    );
    console.log("passed microphone denial, keyboard, mobile and themes");
    await page.setViewport({ width: 1440, height: 900 });
    await page.click(".sidebar__account");
    await page.waitForSelector("app-connection");
    await page.evaluate(() => reader.start({ container: document.body }));
    await page.click("app-sign-out button");
    await page.waitForSelector("dialog[open]");
    await page.keyboard.press("Escape");
    await page.waitForFunction(async () =>
      (await reader.spokenPhraseLog()).some((x) =>
        x.includes("dialog, Sign out"),
      ),
    );
    await page.evaluate(() => reader.stop());
    await page.click("app-connection [role=switch]");
    await page.waitForSelector("app-connection [aria-checked=true]");
    await page.waitForSelector('.joblink[href="/jobs/' + id + '"]');
    const other = await browser.newPage();
    await other.bringToFront();
    assert(await page.evaluate(() => document.hidden));
    console.log("passed reader, background focus");
    await finish();
    await page.waitForFunction(() => window.shown.length > 0, {
      timeout: 40000,
      polling: 500,
    });
    assert.deepEqual(await page.evaluate(() => window.shown), [
      "Baton · Job cancelled",
    ]);
    assert(!unsafe);
    await page.bringToFront();
    await page.click("app-sign-out button");
    await page.click("app-sign-out dialog[open] .btn--danger");
    await page.waitForSelector("#tok");
  } finally {
    await browser.close();
  }
}
