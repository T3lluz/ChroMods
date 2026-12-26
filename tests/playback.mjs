// Usage: node tests/playback.mjs video.webm [unpacked extension directories ...]
// Play the same local video with native fullscreen, then each build in isolation.
import { chromium } from "playwright";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
const [clip, ...builds] = process.argv.slice(2);
if (!clip) throw new Error("Pass the path to a local WebM clip and any unpacked builds.");
const video = readFileSync(clip);
const gpu = process.env.GPU === "1";
const html = `<!doctype html><html dark><style>
body{margin:0;background:#151515;color:white}
ytd-app,ytd-watch-flexy{display:block}
#player{position:relative;margin:60px auto;width:960px;height:540px;z-index:0}
ytd-player{display:block;height:100%;overflow:hidden;border-radius:12px}
#movie_player{position:relative;width:100%;height:100%;overflow:hidden}
.html5-video-container{position:relative;height:0}
video{position:absolute;width:960px;height:540px}
:fullscreen video{width:100vw;height:100vh}
.ytp-chrome-bottom{display:flex;justify-content:space-between;position:absolute;bottom:0;width:100%}
button{width:50px;height:42px;background:#0005;border:none;border-radius:24px;color:white}
</style><ytd-app><ytd-watch-flexy>
<div id="player"><ytd-player><div class="html5-video-player" id="movie_player">
<div class="html5-video-container"><video src="/clip.webm" autoplay muted loop></video></div>
<div class="ytp-chrome-bottom"><div class="ytp-left-controls"><button class="ytp-play-button">II</button></div>
<div class="ytp-right-controls"><button class="ytp-fullscreen-button">F</button></div></div></div>
</ytd-player></div><div id="secondary">${"<article><div><span>Video</span></div></article>".repeat(1200)}</div>
</ytd-watch-flexy></ytd-app><script>
document.onfullscreenchange=()=>document.querySelector('ytd-watch-flexy').toggleAttribute('fullscreen',!!document.fullscreenElement)
</script>`;
for (const build of [null, ...builds]) {
  const args = gpu ? ["--enable-gpu", "--use-angle=vulkan", "--enable-features=Vulkan", "--disable-vulkan-surface"] : [];
  if (build) args.push("--load-extension=" + resolve(build), "--disable-extensions-except=" + resolve(build));
  const ctx = await chromium.launchPersistentContext("", {
    channel: "chromium", viewport: { width: 1920, height: 1080 }, args,
  });
  try {
    const page = ctx.pages()[0];
    const cdp = await ctx.newCDPSession(page);
    if (gpu) {
      const browser = await ctx.browser().newBrowserCDPSession();
      const { gpu: info } = await browser.send("SystemInfo.getInfo");
      console.error(info.auxAttributes.glRenderer, info.featureStatus.gpu_compositing);
      if (!info.featureStatus.gpu_compositing.startsWith("enabled")) {
        throw new Error("GPU compositing unavailable");
      }
    }
    await cdp.send("Performance.enable");
    const metrics = async () => Object.fromEntries((await cdp.send("Performance.getMetrics")).metrics.map(m => [m.name,m.value]));
    await page.route("https://www.youtube.com/**", route => route.request().url().endsWith(".webm")
      ? route.fulfill({body:video,contentType:"video/webm"})
      : route.fulfill({body:html,contentType:"text/html"}));
    await page.goto("https://www.youtube.com/watch?v=test");
    await page.waitForFunction(enabled => document.querySelector("video").currentTime > 0.3 &&
      (!enabled || document.querySelector("#chromods-styles")?.textContent.includes("ytm-fs-animating")), !!build);
    for (let pass = 0; pass < 6; pass++) {
      const before = await metrics();
      const result = await page.evaluate(async () => {
        const v = document.querySelector("video");
        const start = v.getVideoPlaybackQuality();
        const times = [];
        const player = document.querySelector("#movie_player");
        let entered = false, exited = false, active = true;
        function tick(now) {
          times.push(now);
          if (player.classList.contains("ytm-fs-animating")) {
            if (document.fullscreenElement) entered = true;
            else exited = true;
          }
          if (active) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
        const delay = ms => new Promise(r => setTimeout(r, ms));
        await delay(50);
        await document.querySelector("#movie_player").requestFullscreen();
        await delay(550);
        await document.exitFullscreen();
        await delay(550);
        active = false;
        const end = v.getVideoPlaybackQuality();
        const gaps = times.slice(1).map((t,i) => t - times[i]);
        return {
          entered, exited,
          frames: end.totalVideoFrames - start.totalVideoFrames,
          dropped: end.droppedVideoFrames - start.droppedVideoFrames,
          longGaps: gaps.filter(t => t > 25).length,
          maxGap: Math.round(Math.max(...gaps)),
        };
      });
      const after = await metrics();
      const delta = key => after[key] - before[key];
      if (build && (!result.entered || !result.exited)) throw new Error("Missing animation in " + build);
      if (pass) console.log(JSON.stringify({build:build || "native", ...result,
        layouts:delta("LayoutCount"), styles:delta("RecalcStyleCount"),
        layoutStyleMs:+((delta("LayoutDuration")+delta("RecalcStyleDuration"))*1000).toFixed(2),
        scriptMs:+(delta("ScriptDuration")*1000).toFixed(2)}));
    }
  } finally { await ctx.close(); }
}
