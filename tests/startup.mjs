// Pass one or more unpacked builds. Alternate their order to reduce timing bias.
// Fresh blank documents isolate extension startup from network and site JS.
import path from "node:path";
import { chromium } from "playwright";

const roots = process.argv.length > 2 ? process.argv.slice(2).map(arg => path.resolve(arg)) :
  [path.resolve(import.meta.dirname, "..")];
const contexts = [];
const hosts = ["example.org", "www.youtube.com", "music.youtube.com", "github.com",
  "www.google.com", "mail.google.com", "gemini.google.com", "duckduckgo.com",
  "x.com", "www.twitch.tv", "chatgpt.com"];
const median = values => values.sort((a, b) => a - b)[Math.floor(values.length / 2)];
try {
  for (const root of roots) {
    const context = await chromium.launchPersistentContext("", {
      channel: "chromium",
      args: [`--disable-extensions-except=${root}`, `--load-extension=${root}`],
    });
    contexts.push(context);
    if (!context.serviceWorkers().length) await context.waitForEvent("serviceworker");
  }
  for (const host of hosts) {
    const results = contexts.map(() => []);
    for (let i = 0; i < 8; i++) {
      for (let j = 0; j < contexts.length; j++) {
        const index = (i + j) % contexts.length;
        const context = contexts[index];
        const samples = results[index];
        const page = await context.newPage();
        await page.route(`https://${host}/**`, route => route.fulfill({
          contentType: "text/html", body: "<!doctype html><title>Test</title><p>Test</p>",
        }));
        const cdp = await context.newCDPSession(page);
        await cdp.send("Performance.enable");
        await page.goto(`https://${host}/`);
        await page.waitForTimeout(300);
        await cdp.send("HeapProfiler.collectGarbage");
        const { metrics } = await cdp.send("Performance.getMetrics");
        if (host !== "example.org" && !await page.locator("#chromods-styles").count()) {
          throw new Error(`No styles loaded for ${host}`);
        }
        if (i) samples.push(Object.fromEntries(metrics.map(m => [m.name, m.value])));
        await page.close();
      }
    }
    results.forEach((samples, build) => {
      console.log(JSON.stringify({
        build, host,
        scriptMs: Number((median(samples.map(s => s.ScriptDuration)) * 1000).toFixed(2)),
        heapKiB: Math.round(median(samples.map(s => s.JSHeapUsedSize)) / 1024),
        listeners: median(samples.map(s => s.JSEventListeners)),
      }));
    });
  }
} finally {
  await Promise.all(contexts.map(context => context.close()));
}
