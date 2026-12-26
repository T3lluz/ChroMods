// Check the pixels too. An opaque sibling can hide a working backdrop-filter.
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const ctx = await chromium.launchPersistentContext("", {
  channel: "chromium",
  viewport: { width: 960, height: 540 },
  args: [`--load-extension=${root}`, `--disable-extensions-except=${root}`],
});
try {
  const worker = ctx.serviceWorkers()[0] || await ctx.waitForEvent("serviceworker");
  const page = ctx.pages()[0];
  page.setDefaultTimeout(5000);
  await page.route("https://www.youtube.com/**", route => route.fulfill({
    contentType: "text/html",
    body: `<!doctype html><html dark><style>
      body{margin:0} ytd-app,ytd-masthead,ytd-watch-flexy{display:block}
      #masthead-container,#frosted-glass{position:fixed;inset:0 0 auto;height:56px;z-index:2018}
      #masthead-container{z-index:2020} #frosted-glass,#background{background:#fff}
      #background{position:absolute;inset:0;z-index:-1} button{margin:12px}
      .ytp-right-controls{position:absolute;bottom:16px;right:16px;width:150px;height:48px}
      #below{position:relative;view-transition-name:metadata}
    </style>
    <ytd-app>
      <div id="frosted-glass"></div>
      <div id="masthead-container"><ytd-masthead>
        <div id="background" class="ytd-masthead"></div><button>Menu</button>
      </ytd-masthead></div>
      <div id="page-manager"><ytd-watch-flexy theater>
        <div id="movie_player" class="html5-video-player">
          <video muted></video><div class="ytp-right-controls"></div>
        </div>
        <div id="below">
          <ytd-comments><div id="contents" style="background:black"></div></ytd-comments>
        </div>
      </ytd-watch-flexy></div>
    </ytd-app>`,
  }));
  await page.goto("https://www.youtube.com/watch?v=blur");
  await page.evaluate(async () => {
    const video = document.querySelector("video");
    const canvas = document.createElement("canvas");
    canvas.width = 960;
    canvas.height = 540;
    const paint = canvas.getContext("2d");
    let x = 0;
    function draw() {
      paint.fillStyle = "black";
      paint.fillRect(0, 0, 960, 540);
      paint.fillStyle = "white";
      for (let i = 0; i < 960; i += 8) paint.fillRect(i, 0, 4, 540);
      paint.fillRect(600, 0, 170, 540);
      paint.fillRect(80, 160, 170, 200);
      paint.fillStyle = "#1168cf";
      paint.fillRect(x++ % 40, 0, 36, 540);
      requestAnimationFrame(draw);
    }
    draw();
    video.srcObject = canvas.captureStream(30);
    await video.play();
  });
  const header = "#masthead-container";
  const controls = ".ytp-right-controls";
  const css = (selector, prop = "backdropFilter") =>
    page.locator(selector).evaluate((el, key) => getComputedStyle(el)[key], prop);
  const settled = (selector, opacity) => page.waitForFunction(([selector, opacity]) => {
    const el = document.querySelector(selector);
    return getComputedStyle(el).opacity === opacity && !el.getAnimations().length;
  }, [selector, opacity]);
  async function range(x, y) {
    const png = await page.screenshot({ clip: { x, y, width: 80, height: 10 } });
    return page.evaluate(async data => {
      const img = new Image();
      img.src = "data:image/png;base64," + data;
      await img.decode();
      const c = document.createElement("canvas").getContext("2d");
      c.drawImage(img, 0, 0);
      const r = c.getImageData(0, 0, img.width, img.height).data.filter((_, i) => i % 4 === 0);
      return { min: Math.min(...r), max: Math.max(...r), contrast: Math.max(...r) - Math.min(...r) };
    }, png.toString("base64"));
  }
  await page.mouse.move(480, 300);
  await page.waitForFunction(() => document.querySelector("video").currentTime > 0.3 &&
    document.querySelector("#chromods-styles")?.textContent.includes("masthead-container"));
  for (const dark of [true, false]) {
    await page.evaluate(dark => document.documentElement.toggleAttribute("dark", dark), dark);
    await settled(header, "0");
    assert.equal(await css(header), "none");
    assert.ok((await range(360, 20)).contrast > 180, "Closed header must leave the video sharp");
    await page.mouse.move(470, 6);
    await settled(header, "1");
    assert.equal(await css(header), "blur(10px)");
    for (const layer of ["#background", "#frosted-glass"]) {
      assert.equal(await css(layer), "none");
      assert.equal(await css(layer, "backgroundColor"), "rgba(0, 0, 0, 0)");
    }
    const stripes = await range(360, 20);
    const white = await range(640, 20);
    assert.ok(stripes.contrast < 48 && white.min - stripes.max > 32, JSON.stringify({ stripes, white }));
    assert.equal(stripes.max < 128, dark);
    console.log(dark ? "Dark" : "Light", { stripes, white });
    const tint = await css(header, "backgroundColor");
    await page.mouse.move(480, 300);
    await settled(header, "0");
    assert.equal(await css(header), "none", "Hover-out releases the blur after the fade");

    await page.mouse.move(4, 265);
    await settled("ytd-comments", "1");
    assert.equal(await css("ytd-comments"), "blur(10px)");
    assert.equal(await css("ytd-comments", "backgroundColor"), tint);
    const panelStripes = await range(300, 250);
    const panelWhite = await range(120, 250);
    assert.ok(panelStripes.contrast < 48 && panelWhite.min - panelStripes.max > 32,
      JSON.stringify({ panelStripes, panelWhite }));
    await page.mouse.move(900, 330);
    await settled("ytd-comments", "0");
    assert.equal(await css("ytd-comments"), "none");
    assert.equal(await css("#below", "viewTransitionName"), "metadata");
  }
  await settled(header, "0");
  await page.locator("button").focus();
  await settled(header, "1");
  assert.equal(await css(header), "blur(10px)");
  await page.evaluate(() => document.activeElement.blur());
  assert.equal(await css(controls), "blur(5px)");
  assert.ok((await range(820, 490)).contrast < 120);
  for (const state of ["ytp-autohide", "ytm-fs-animating"]) {
    await page.locator("#movie_player").evaluate((el, state) => el.classList.add(state), state);
    assert.equal(await css(controls), "none");
    assert.ok((await range(820, 490)).contrast > 180);
    await page.locator("#movie_player").evaluate((el, state) => el.classList.remove(state), state);
    assert.equal(await css(controls), "blur(5px)");
  }
  for (const headerBlur of [true, false]) {
    await worker.evaluate(headerBlur => chrome.storage.sync.set({ chroModsSettings: {
      features: { "top-bar-blur": false },
      subsettings: { theater: { hideHeader: false, headerBlur } },
    } }), headerBlur);
    await page.waitForFunction(expected => {
      const style = getComputedStyle(document.querySelector("#masthead-container"));
      return style.opacity === "1" && style.backdropFilter === expected;
    }, headerBlur ? "blur(10px)" : "none");
  }
  console.log("Header hover, focus, settings, player controls and comments passed.");

  // The panel must soften fine stripes, still pass the broad light/dark
  // regions through, and leave the page image outside the panel sharp.
  await page.route("https://t3lluz.com/**", route => route.fulfill({
    contentType: "text/html",
    body: `<!doctype html><style>
      body { margin:0; min-height:100vh; background:
        linear-gradient(90deg, black 33%, transparent 33% 67%, white 67%),
        repeating-linear-gradient(90deg, black 0 4px, white 4px 8px) }
      .room, .win { height:200px; --wc:white; --t:white; --bg:#181818 }
      .ttl h2 { margin:0; height:30px }
    </style><div id="top"></div><main id="main">
      <div class="page"><div class="room"></div></div>
      <div class="ws"><div class="win"><div class="ttl"><h2></h2></div></div></div>
    </main>`,
  }));
  await page.goto("https://t3lluz.com/");
  const frosted = new Map();
  for (const [background, radius] of [["frosted", 30], ["transparent", 14]]) {
    await worker.evaluate(background => chrome.storage.sync.set({ chroModsSettings: {
      subsettings: { t3lluzGlass: { background } },
    } }), background);
    await page.waitForFunction(radius =>
      getComputedStyle(document.querySelector(".room")).backdropFilter.includes(`blur(${radius}px)`), radius);
    assert.ok((await range(440, 475)).contrast > 200);
    for (const [layout, y] of [["Rooms", 95], ["Classic", 295]]) {
      const dark = await range(120, y);
      const stripes = await range(440, y);
      const light = await range(760, y);
      assert.ok(stripes.contrast < 8 && light.min - dark.max > 20 && dark.min > 32 && light.max < 105,
        JSON.stringify({ background, layout, dark, stripes, light }));
      if (background === "frosted") frosted.set(layout, dark.min);
      else assert.ok(frosted.get(layout) - dark.max >= 20, layout + " frost levels should differ on a plain page");
      if (layout === "Classic") {
        const title = await range(440, 210);
        const midpoint = (light.max + dark.min) / 2;
        assert.ok(Math.abs(title.min - midpoint) <= 3 && title.contrast === 0,
          JSON.stringify({ background, dark, title, light }));
      }
    }
    console.log("t3lluz.com panel blur passed", radius);
  }

  // The same stripes behind two moving overlays detect an opaque backing
  // layer. A solid white patch distinguishes genuine blur from a flat fill.
  await worker.evaluate(() => chrome.storage.sync.set({ chroModsSettings: {
    features: { "ytm-centered-player": true },
  } }));
  for (const [host, markup, panel, radius] of [
    ["music.youtube.com", '<ytmusic-app-layout player-page-open><div id="player-page"><div id="side-panel"></div></div></ytmusic-app-layout>', "#side-panel", 20],
    ["chatgpt.com", '<div data-app-shell-frame="true"><form data-chatgpt-composer><div data-composer-surface-variant="compact" id="composer"></div></form></div>', "#composer", 24],
  ]) {
    await page.route("https://" + host + "/**", route => route.fulfill({
      contentType: "text/html",
      body: `<!doctype html><style>
        body {margin:0; height:1500px; background:repeating-linear-gradient(90deg,#000 0 3px,#fff 3px 6px)}
        #stripe {position:absolute; left:760px; top:0; width:140px; height:1500px; background:white}
        #composer {position:fixed; inset:180px 0 auto 500px; height:160px}
      </style><div id="stripe"></div>` + markup,
    }));
    await page.mouse.move(200, 300);
    await page.goto("https://" + host);
    await page.waitForSelector("#chromods-styles", { state: "attached" });
    if (panel === "#side-panel") {
      await settled(panel, "0");
      assert.equal(await css(panel), "none");
      assert.ok((await range(620, 265)).contrast > 180);
      await page.mouse.move(925, 265);
      await settled(panel, "1");
    } else {
      await page.evaluate(() => scrollTo(0, 300));
    }
    assert.ok((await css(panel)).includes("blur(" + radius + "px)"));
    const stripes = await range(620, 265);
    const white = await range(790, 265);
    assert.ok(stripes.contrast < 50 && white.min - stripes.max > 20,
      JSON.stringify({ panel, stripes, white }));
    console.log(host, { stripes, white });
    if (host === "chatgpt.com") {
      await page.evaluate(() => {
        document.body.insertAdjacentHTML("afterbegin", `
          <picture style="position:fixed;inset:0;background:repeating-linear-gradient(90deg,#000 0 3px,#fff 3px 6px)"></picture>
          <div class="user-message-bubble-color" style="position:fixed;inset:150px auto auto 80px;width:320px;height:180px"></div>`);
      });
      const bubble = ".user-message-bubble-color";
      assert.ok((await css(bubble)).includes("blur(14px)"));
      const splash = await range(180, 240);
      await page.locator("picture").evaluate(el => el.remove());
      assert.equal(await css(bubble), "none");
      const flat = await range(180, 240);
      assert.ok(splash.contrast < flat.contrast / 2, JSON.stringify({ splash, flat }));
    }
  }
} finally {
  await ctx.close();
}
