import { cases, checkRenderedMod } from "./rendered-mods.mjs";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const root = path.resolve(import.meta.dirname, "..");
const context = await chromium.launchPersistentContext("", {
  channel: "chromium",
  args: [`--disable-extensions-except=${root}`, `--load-extension=${root}`],
});
try {
  const worker = context.serviceWorkers()[0] || await context.waitForEvent("serviceworker");
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on("pageerror", error => errors.push(String(error)));
  await page.route("**/*", route => route.fulfill({
    contentType: "text/html",
    headers: { "Content-Security-Policy": "script-src 'none'" },
    body: '<!doctype html><style>body{background:white}</style><p>Light page</p>',
  }));
  await page.goto("https://example.org");
  const hooks = () => page.evaluate(() => [
    !!window.__chromodsDarkProxyInstalled,
    !CSSStyleSheet.prototype.insertRule.toString().includes("[native code]"),
    !!document.querySelector(".darkreader"),
  ]);
  const setDark = enabled => worker.evaluate(enabled =>
    chrome.storage.local.set({ chroModsDarkMode: { sites: { "example.org": enabled } } }), enabled);
  const waitDark = enabled => page.waitForFunction(enabled =>
    document.documentElement.hasAttribute("data-darkreader-mode") === enabled &&
    !CSSStyleSheet.prototype.insertRule.toString().includes("[native code]") === enabled, enabled);
  assert.deepEqual(await hooks(), [false, false, false]);
  await setDark(true);
  await waitDark(true);
  await page.evaluate(() => document.documentElement.classList.add("dark"));
  await waitDark(false);
  await page.evaluate(() => document.documentElement.classList.remove("dark"));
  await waitDark(true);
  await page.reload();
  await waitDark(true);
  await setDark(false);
  await waitDark(false);
  assert.deepEqual(await hooks(), [true, false, false]);
  await page.reload();
  assert.deepEqual(await hooks(), [false, false, false]);
  assert.deepEqual(errors, []);
  console.log("Dark mode loads on demand, follows native themes and releases CSS hooks.");

  // Exercise the actual combined styles on each origin and verify live teardown.
  const fixtures = [
    ["youtube", "www.youtube.com", '<div class="ytp-right-controls"><button class="ytp-button"></button></div>', ".ytp-right-controls", "backdropFilter", "blur(5px)"],
    ["ytmusic", "music.youtube.com", '<ytmusic-app-layout player-page-open><div id="player-page"><div id="main-panel"></div><div id="side-panel"><button>Queue</button></div></div><ytmusic-player-bar></ytmusic-player-bar></ytmusic-app-layout>', "#side-panel", "position", "absolute"],
    ["github", "github.com", "<footer><h2>Links</h2></footer>", "footer", "opacity", "0"],
    ["google", "www.google.no", '<div id="rcnt"><div class="hdzaWe"></div></div>', ".hdzaWe", "outlineWidth", "8px"],
    ["gmail", "mail.google.com", '<main role="main" style="--gm3-sys-color-background:white"></main>', "main", "backgroundColor", "color(srgb 1 1 1 / 0.5)"],
    ["gemini", "gemini.google.com", '<div class="input-area-container"><input-area-v2></input-area-v2></div>', "input-area-v2", "borderRadius", "16px"],
    ["duckduckgo", "duckduckgo.com", '<input id="searchbox_input" aria-expanded="true"><div id="web_content_wrapper"><div id="react-layout"></div></div>', "#web_content_wrapper", "filter", "blur(20px)"],
    ["x", "x.com", '<div data-testid="primaryColumn"><div><div id="tabs"><nav role="tablist"></nav></div></div></div>', "#tabs", "top", "-50px"],
    ["twitch", "www.twitch.tv", '<main><nav class="top-nav"></nav><div class="persistent-player--theatre"></div></main>', "nav", "visibility", "hidden"],
    ["chatgpt", "chatgpt.com", '<div data-app-shell-frame="true"><form data-chatgpt-composer><div data-composer-surface-variant="compact"><button data-composer-navigation-target="reasoning" data-selected-reasoning-effort="high">High</button></div></form><div data-code-block="true" data-theme="dark"><pre>code</pre></div></div>', "[data-composer-surface-variant]", "borderRadius", "24px"],
    ["t3lluz", "t3lluz.com", ...cases["t3lluz-navigation"]],
  ];
  const setMods = (site, enabled) => worker.evaluate(({ site, enabled }) =>
    chrome.storage.sync.set({ chroModsSettings: {
      sites: { [site]: { enabled } },
      features: { "ytm-centered-player": true, "ytm-player-bar": true, "twitch-theater": true },
    } }), { site, enabled });
  await page.unrouteAll();
  for (const [site, hostname, body, selector, property, value] of fixtures) {
    await setMods(site, true);
    await page.route(`https://${hostname}/**`, route => route.fulfill({
      contentType: "text/html", body: "<!doctype html><title>Fixture</title>" + body,
    }));
    await page.goto(`https://${hostname}/`);
    await page.waitForFunction(([selector, property, value]) =>
      getComputedStyle(document.querySelector(selector))[property] === value,
      [selector, property, value]);
    const css = (selector, property) => page.locator(selector).evaluate(
      (el, prop) => getComputedStyle(el)[prop], property);
    if (site === "youtube") {
      await page.evaluate(() => document.body.insertAdjacentHTML("beforeend", `
        <ytd-app><ytd-masthead frosted-glass-mode="with-chipbar">
          <div id="background" class="ytd-masthead"></div>
        </ytd-masthead><ytd-browse page-subtype="home">
          <ytd-rich-grid-renderer><div id="contents" class="ytd-rich-grid-renderer"></div></ytd-rich-grid-renderer>
        </ytd-browse></ytd-app>`));
      assert.equal(await css("#background", "backgroundColor"), "rgba(255, 255, 255, 0.55)");
      assert.equal(await css("#contents", "rowGap"), "15px");
      for (const [width, columns] of [[1400, 4], [1700, 5], [2180, 6]]) {
        await page.setViewportSize({ width, height: 720 });
        assert.equal((await css("#contents", "gridTemplateColumns")).split(" ").length, columns);
      }
      await worker.evaluate(() => chrome.storage.sync.set({
        chroModsSettings: { subsettings: { feed: { columns: "3" } } },
      }));
      await page.waitForFunction(() =>
        getComputedStyle(document.querySelector("#contents")).gridTemplateColumns.split(" ").length === 3);
      await page.setViewportSize({ width: 1280, height: 720 });
    }
    if (site === "x") {
      await page.evaluate(() => document.body.insertAdjacentHTML("beforeend",
        '<div class="r-1gn8etr r-ifefl9"></div>'));
      assert.equal(await css(".r-1gn8etr", "position"), "static");
      assert.equal(await css(".r-ifefl9", "backgroundColor"), "rgba(0, 0, 0, 0)");
    }
    if (site === "gemini") {
      await page.evaluate(() => document.body.className = "dark-theme");
      assert.match(await css("input-area-v2", "boxShadow"), /^rgba\(0, 0, 0, 0.2\)/);
    }
    if (site === "github") {
      await page.evaluate(() => document.body.insertAdjacentHTML("beforeend",
        '<div data-selector="repos-split-pane-content"><div class="cm-gutters"></div></div>'));
      assert.equal(await css(".cm-gutters", "boxShadow"), "none");
    }
    if (site === "google") {
      await page.evaluate(() => document.body.insertAdjacentHTML("beforeend",
        '<div class="aajZCb" style="color-scheme:dark;--uv-styles-color-surface:red"></div>'));
      assert.equal(await css(".aajZCb", "backgroundColor"), "rgba(0, 0, 0, 0.467)");
    }
    if (site === "ytmusic") {
      assert.equal(await css("ytmusic-player-bar", "borderRadius"), "16px");
      await page.locator("button").focus();
      await page.waitForFunction(() => getComputedStyle(document.querySelector("#side-panel")).opacity === "1");
      assert.equal(await css("#side-panel", "backdropFilter"), "blur(20px)");
      await page.locator("ytmusic-app-layout").evaluate(el => el.setAttribute("player-ui-state", "FULLSCREEN"));
      assert.equal(await css("#side-panel", "position"), "static");
    }
    if (site === "duckduckgo") {
      assert.equal(await css("#react-layout", "filter"), "none");
      await page.evaluate(() => document.body.insertAdjacentHTML("beforeend",
        '<div class="CtkpS3dEx_8mUSlrwMlb"></div>'));
      assert.equal(await css(".CtkpS3dEx_8mUSlrwMlb", "backdropFilter"), "blur(20px)");
    }
    if (site === "gmail") {
      await page.evaluate(() => document.body.insertAdjacentHTML("beforeend",
        '<div class="gA"><div class="J-Z"></div></div>'));
      assert.equal(await css(".J-Z", "backdropFilter"), "blur(5px)");
    }
    if (site === "chatgpt") {
      await page.evaluate(() => document.querySelector("[data-app-shell-frame]").insertAdjacentHTML("beforeend", `
        <div id="sidebar-header"><a aria-label="Home"></a></div>
        <div id="page-header"><button data-testid="share-chat-button"></button></div>
        <div class="user-message-bubble-color"></div>
        <div data-radix-popper-content-wrapper><div role="menu"><div class="bg-token-inner"></div></div></div>
        <section data-app-shell-active-page="true">
          <div class="pointer-events-none text-surface --app-shell-content-fade" style="position-anchor:--profile;background:black"></div>
          <div class="messaging-root" style="--color-background-primary:red;background:var(--color-background-primary)">
            <div aria-label="Dot controls" data-control-group></div>
            <div class="conversation-footer"><form data-dot-composer>
              <div data-composer-surface-variant="dot"></div>
              <div class="pointer-events-none absolute">
                <div aria-hidden="true" class="pointer-events-none absolute from-surface"></div>
              </div>
            </form></div>
          </div>
        </section>
        <div data-thread-scroll-footer="true" style="background:black">
          <form data-type="unified-composer"><button class="__composer-pill" aria-pressed="true">Think</button></form>
        </div>`));
      for (const [selector, blur] of [
        ["#sidebar-header a", 40], ["#page-header button", 18],
        ['[role="menu"]', 30], ["[data-chatgpt-composer] [data-composer-surface-variant]", 24],
        ["[data-dot-composer] [data-composer-surface-variant]", 24],
      ]) assert.ok((await css(selector, "backdropFilter")).includes(`blur(${blur}px)`), selector);
      assert.equal(await css(".user-message-bubble-color", "backdropFilter"), "none");
      assert.equal(await css("[data-code-block]", "backdropFilter"), "none");
      await page.evaluate(() => document.body.prepend(document.createElement("picture")));
      assert.equal(await css(".user-message-bubble-color", "backdropFilter"), "blur(14px) saturate(1.12)");
      assert.equal(await css(".bg-token-inner", "backdropFilter"), "none");
      assert.equal(await css(".messaging-root", "backgroundColor"), "rgba(255, 255, 255, 0.95)");
      assert.equal(await css("[data-control-group]", "backdropFilter"), "blur(18px) saturate(1.15)");
      assert.equal(await css(".from-surface", "display"), "none");
      assert.equal(await css(".text-surface", "backgroundColor"), "rgba(0, 0, 0, 0)");
      assert.equal(await css("[data-thread-scroll-footer]", "backgroundColor"), "rgba(0, 0, 0, 0)");
      assert.equal(await css(".__composer-pill", "color"), "rgb(37, 99, 235)");
      assert.notEqual(await css(".__composer-pill", "boxShadow"), "none");
      assert.equal(await css("[data-code-block]", "colorScheme"), "dark");
      assert.equal(await css("pre", "borderWidth"), "0px");
      assert.equal(await css("[data-selected-reasoning-effort]", "color"), "rgb(37, 99, 235)");
      assert.equal(await page.evaluate(() =>
        document.querySelector("#chromods-styles").textContent.split("/* cgpt-tokens").length - 1), 1);
    }
    await setMods(site, false);
    await page.waitForFunction(() => !document.querySelector("#chromods-styles")?.textContent);
    console.log(`${site} applied and cleared`);
  }

  // Isolate each switch. A site-wide smoke test alone misses misrouted mods.
  const popup = await context.newPage();
  await popup.goto(new URL("/popup/popup.html", worker.url()).href);
  const mods = await popup.evaluate(() => FEATURE_META.map(({ id, site }) => ({ id, site })));
  await popup.close();
  assert.deepEqual(new Set(fixtures.map(([site]) => site)), new Set(mods.map(mod => mod.site)));
  const disabled = Object.fromEntries(mods.map(({ id }) => [id, false]));
  const special = {
    "feed-layout": "feed-layout-grid",
    "theater-mode": "theater-base",
    "movable-live-chat": null,
    "twitch-movable-live-chat": null,
  };
  for (const [site, hostname] of fixtures) {
    await page.goto(`https://${hostname}/`);
    for (const { id } of mods.filter(mod => mod.site === site)) {
      const file = Object.hasOwn(special, id) ? special[id] : id;
      if (!file) continue; // The two JS-only chat controllers have drag tests below.
      const css = readFileSync(path.join(root, "styles", site, file + ".css"), "utf8").trim();
      await worker.evaluate(features => chrome.storage.sync.set({ chroModsSettings: { features } }),
        { ...disabled, [id]: true });
      // The guide needs a fresh page manager after the search fixture removed the first one.
      if (id === "compact-sidebar") await page.reload();
      await page.waitForFunction(css =>
        document.getElementById("chromods-styles")?.textContent.includes(css), css
      ).catch(error => { throw new Error(`Failed to apply ${id}`, { cause: error }); });
      await checkRenderedMod(page, id);
    }
  }
  console.log("Checked each stylesheet toggle on its intended origin.");

  for (const [host, feature, prefix, markup] of [
    ["www.youtube.com", "movable-live-chat", "ytm", '<ytd-watch-flexy theater><div id="chat"><iframe></iframe></div></ytd-watch-flexy>'],
    ["www.twitch.tv", "twitch-movable-live-chat", "ttv", '<div class="right-column right-column--theatre"><div class="channel-root__right-column"></div></div>'],
  ]) {
    await worker.evaluate(feature => chrome.storage.sync.set({
      chroModsSettings: { features: { [feature]: true } },
    }), feature);
    await page.goto(`https://${host}/watch`);
    await page.evaluate(markup => {
      document.body.innerHTML = markup;
      window.dispatchEvent(new Event("yt-navigate-finish"));
    }, markup);
    const chat = page.locator(`.${prefix}-movable-chat`);
    await chat.waitFor();
    const start = await chat.boundingBox();
    if (prefix === "ytm") {
      await page.mouse.move(0, 0);
      assert.equal(await chat.locator("iframe").evaluate(el => getComputedStyle(el).marginTop), "-50px");
    }
    await chat.hover();
    if (prefix === "ytm") {
      assert.equal(await chat.locator("iframe").evaluate(el => getComputedStyle(el).marginTop), "0px");
    }
    const handle = page.locator(`.${prefix}-chat-drag-handle`);
    await handle.hover();
    const box = await handle.boundingBox();
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 - 100, box.y + box.height / 2, { steps: 5 });
    await page.mouse.up();
    const moved = await chat.boundingBox();
    assert.ok(Math.abs(moved.x - start.x + 100) < 2, `${host} lost the last drag position`);
    if (prefix === "ttv") {
      await page.locator(".right-column").evaluate(col => col.classList.add("right-column--collapsed"));
      await chat.waitFor({ state: "detached" });
      await page.locator(".right-column").evaluate(col => col.classList.remove("right-column--collapsed"));
      await chat.waitFor();
      assert.ok(await chat.evaluate(el => el.classList.contains("ttv-chat-resize-left")));
    }
    await worker.evaluate(() => chrome.storage.sync.set({ chroModsSettings: { features: {} } }));
    await handle.waitFor({ state: "detached" });
    console.log(`${host} chat moved and detached`);
  }
  assert.deepEqual(errors, []);
} finally {
  await context.close();
}
