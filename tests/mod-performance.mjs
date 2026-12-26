// Run each switch against the same small document without the extension.
// This isolates idle layout work and the cost of unrelated page updates.
// Use playback.mjs for moving video and the end-to-end tests for interaction.
import { chromium } from "playwright";
import { resolve } from "node:path";
import { cases } from "./rendered-mods.mjs";

const root = resolve(process.argv[2] || resolve(import.meta.dirname, ".."));
const special = {
  "compact-sidebar": '<ytd-app guide-persistent-and-visible><tp-yt-app-drawer><ytd-guide-entry-renderer><a id="endpoint">Item</a></ytd-guide-entry-renderer></tp-yt-app-drawer></ytd-app>',
  "ytm-sticky-queue": '<ytmusic-app-layout player-visible><div id="guide"></div><div id="player-page"><div id="side-panel"></div></div><div id="content"></div></ytmusic-app-layout>',
  "cgpt-fallback": '<div role="menu">Menu</div>',
  "movable-live-chat": '<ytd-watch-flexy theater><div id="chat"><iframe></iframe></div></ytd-watch-flexy>',
  "twitch-movable-live-chat": '<div class="right-column right-column--theatre"><div class="channel-root__right-column"></div></div>',
};
const contexts = [];
try {
  for (const enabled of [false, true]) {
    contexts.push(await chromium.launchPersistentContext("", {
      channel: "chromium",
      args: enabled ? [`--disable-extensions-except=${root}`, `--load-extension=${root}`] : [],
    }));
  }
  const ctx = contexts[1];
  const worker = ctx.serviceWorkers()[0] || await ctx.waitForEvent("serviceworker");
  const popup = await ctx.newPage();
  await popup.goto(new URL("/popup/popup.html", worker.url()).href);
  const mods = await popup.evaluate(() => FEATURE_META.map(({ id, site }) => ({
    id, host: SITE_META.find(s => s.id === site).hostnames[0],
  })));
  await popup.close();
  const off = Object.fromEntries(mods.map(({ id }) => [id, false]));
  const pages = contexts.map(context => context.pages()[0]);
  const clients = await Promise.all(pages.map(async page => {
    const client = await page.context().newCDPSession(page);
    await client.send("Performance.enable");
    return client;
  }));
  for (const [index, { id, host }] of mods.entries()) {
    const markup = special[id] ?? cases[id][0];
    const body = '<!doctype html><style>#updates{height:340px;overflow:auto}</style>' +
      markup + '<section id="updates">' + "<article>Row</article>".repeat(500) + "</section>";
    await worker.evaluate(features => chrome.storage.sync.set({ chroModsSettings: { features } }),
      { ...off, [id]: true });
    const pair = { id };
    for (const i of [index % 2, 1 - index % 2]) {
      const page = pages[i];
      const metrics = async () => Object.fromEntries(
        (await clients[i].send("Performance.getMetrics")).metrics.map(m => [m.name, m.value]));
      await page.route("https://**/*", route => route.fulfill({ contentType: "text/html", body }), { times: 1 });
      await page.emulateMedia({ reducedMotion: id === "cgpt-reduced-motion" ? "reduce" : "no-preference" });
      await page.goto("https://" + host + "/watch");
      if (id === "immersive-search") await page.locator("yt-searchbox input").focus();
      if (i) {
        const selector = id === "movable-live-chat" ? "#chromods-movable-chat-styles" :
          id === "twitch-movable-live-chat" ? "#chromods-twitch-movable-chat-styles" : "#chromods-styles";
        await page.waitForSelector(selector, { state: "attached", timeout: 3000 })
          .catch(error => { throw new Error("Missing " + id, { cause: error }); });
      }
      // Initial fades on the injected elements can last up to a second.
      await page.evaluate(async () => {
        await new Promise(requestAnimationFrame);
        await Promise.allSettled(document.getAnimations().filter(animation =>
          Number.isFinite(animation.effect.getComputedTiming().endTime)).map(animation => animation.finished));
        await new Promise(requestAnimationFrame);
      });
      const start = await metrics();
      await page.waitForTimeout(250);
      const idle = await metrics();
      await page.evaluate(async () => {
        const list = document.getElementById("updates");
        for (let i = 0; i < 12; i++) {
          await new Promise(requestAnimationFrame);
          list.children[i].textContent = "Updated " + i;
          list.scrollTop += 24;
        }
        await new Promise(requestAnimationFrame);
      });
      const end = await metrics();
      pair[i ? "enabled" : "native"] = {
        idleLayouts: idle.LayoutCount - start.LayoutCount,
        idleStyles: idle.RecalcStyleCount - start.RecalcStyleCount,
        layouts: end.LayoutCount - idle.LayoutCount,
        styleLayoutMs: +((end.LayoutDuration + end.RecalcStyleDuration -
          idle.LayoutDuration - idle.RecalcStyleDuration) * 1000).toFixed(2),
      };
    }
    console.log(JSON.stringify(pair));
  }
} finally {
  await Promise.all(contexts.map(ctx => ctx.close()));
}
