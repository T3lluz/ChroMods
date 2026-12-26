import assert from "node:assert/strict";

// Render each case after enabling just its own switch in the extension.
// Use explicit native styles where the browser default would also pass.
export const cases = {
  "immersive-search": ['<div id="content"><yt-searchbox><input class="ytSearchboxComponentInput"></yt-searchbox><main id="page-manager"></main></div>', "main", "filter", "blur(20px)"],
  "feed-layout": ['<ytd-rich-grid-renderer><div class="ytd-rich-grid-renderer" id="contents"></div></ytd-rich-grid-renderer>', "#contents", "display", "grid"],
  "early-new-to-you": ['<div page-subtype="home"><div id="chips"><yt-chip-cloud-chip-renderer></yt-chip-cloud-chip-renderer></div></div>', "#chips > *", "marginInlineEnd", "12px"],
  "hide-filter-chips": ['<div page-subtype="home"><ytd-feed-filter-chip-bar-renderer></ytd-feed-filter-chip-bar-renderer></div>', "div > *", "display", "none"],
  "thumbnail-hover": ['<div id="video-preview-container"><div id="inline-preview-player"></div></div>', "#video-preview-container", "overflow", "hidden"],
  "hide-distractions": ['<ytd-merch-shelf-renderer></ytd-merch-shelf-renderer>', "ytd-merch-shelf-renderer", "display", "none"],
  "hide-side-guide": ['<ytd-mini-guide-renderer></ytd-mini-guide-renderer>', "ytd-mini-guide-renderer", "display", "none"],
  "clean-side-guide": ['<ytd-guide-section-renderer><a title="Settings"></a></ytd-guide-section-renderer>', "ytd-guide-section-renderer", "display", "none"],
  "top-bar-blur": ['<ytd-app><div id="frosted-glass"></div></ytd-app>', "#frosted-glass", "backdropFilter", "blur(10px)"],
  "theater-mode": ['<ytd-watch-flexy theater><div id="full-bleed-container"></div></ytd-watch-flexy>', "#full-bleed-container", "height", "720px"],
  "fullscreen-transition": ['<div class="html5-video-player ytm-fs-animating"></div>', "div", "pointerEvents", "none"],
  "player-blur": ['<div class="ytp-right-controls"><button class="ytp-button"></button></div>', ".ytp-right-controls", "backdropFilter", "blur(5px)"],
  "disable-ambient-mode": ['<div id="cinematics-container"></div>', "div", "display", "none"],
  "better-captions": ['<div class="caption-window"><span class="ytp-caption-segment">Caption</span></div>', "div", "backdropFilter", "blur(10px) brightness(0.7)"],
  "youtube-tv": ['<ytlr-watch-metadata></ytlr-watch-metadata>', "ytlr-watch-metadata", "backdropFilter", "blur(15px)"],
  "overlay-live-chat": ['<ytd-watch-flexy theater><div id="chat"></div></ytd-watch-flexy>', "#chat", "position", "fixed"],

  "ytm-hover": ['<ytmusic-nav-bar><button>Menu</button></ytmusic-nav-bar>', "ytmusic-nav-bar", "opacity", "0.01"],
  "ytm-centered-player": ['<ytmusic-app-layout player-page-open><div id="player-page"><div id="main-panel"></div></div></ytmusic-app-layout>', "#main-panel", "position", "absolute"],
  "ytm-player-bar": ['<ytmusic-app-layout><ytmusic-player-bar></ytmusic-player-bar></ytmusic-app-layout>', "ytmusic-player-bar", "borderRadius", "16px"],
  "ytm-immersive-player": ['<ytmusic-app-layout><div id="player-page"><div id="player"></div></div></ytmusic-app-layout>', "#player", "borderRadius", "32px"],

  "gh-immersive-search": ['<header><div class="search-expanded"></div></header><main class="application-main"></main>', "main", "filter", "blur(20px)"],
  "gh-hover": ['<aside class="feed-left-sidebar">Repos</aside>', "aside", "opacity", "0"],
  "gh-no-tab-text": ['<nav aria-label="Repository"><ul><li><a href="#"><span data-component="text">Code</span></a></li></ul></nav>', "span", "width", "0px"],
  "gh-repo-sidebar-hover": ['<aside class="Layout-sidebar"><div class="BorderGrid-cell"><ul>Details</ul></div></aside>', "ul", "opacity", "0"],
  "gh-no-footer": ['<footer><h2>Footer</h2></footer>', "footer", "opacity", "0"],
  "gh-hide-toolbar-separator": ['<div class="AppHeader"><div class="AppHeader-globalBar"><div class="AppHeader-actions"></div></div></div>', ".AppHeader-actions", "display", "none", "::before"],
  "gh-glass-effect": ['<div class="Box-header"></div>', "div", "borderRadius", "8px"],
  "gh-border-mods": ['<div class="file-header"></div>', "div", "borderRadius", "8px"],
  "gh-remove-borders": ['<button class="BtnGroup-item" style="border:2px solid"></button>', "button", "borderWidth", "0px"],
  "gh-timeline-badge": ['<div id="repo-content-turbo-frame" style="--borderWidth-thin:1px"><span class="TimelineItem-badge"></span></div>', "span", "borderColor", "rgb(61, 68, 77)"],
  "gh-chip-margin": ['<div class="OverviewContent-module__Button--MDoYP"></div>', "div", "marginRight", "8px"],

  "g-search-zoom": ['<div id="searchform" class="A8SBwf emcav"></div><main id="main"></main>', "main", "filter", "blur(20px)"],
  "g-hover": ['<nav class="rfiSsc">Filters</nav>', "nav", "opacity", "0"],
  "g-glass-effect": ['<div id="rcnt"><div class="hdzaWe"></div></div>', ".hdzaWe", "outlineWidth", "8px"],
  "g-overlay-fix": ['<div class="review-dialog" style="--uv-styles-color-surface:red"></div>', "div", "backgroundColor", "rgb(255, 0, 0)"],
  "g-shadows-borders": ['<footer id="sfooter"></footer>', "footer", "display", "none"],

  "ddg-immersive-search": ['<input id="searchbox_input" aria-expanded="true"><div id="web_content_wrapper"></div>', "div", "filter", "blur(20px)"],
  "ddg-immersive-popup": ['<div class="modal is-showing"></div><div class="site-wrapper"></div>', ".site-wrapper", "filter", "blur(20px)"],
  "ddg-no-learn-more": ['<div id="features"></div>', "div", "display", "none"],
  "ddg-hidden-promo": ['<div class="desktop-homepage_heroContent__4HUFA"></div>', "div", "display", "none"],
  "ddg-no-share-feedback": ['<div class="TccjmKV6RraCaCw5L9gd"></div>', "div", "display", "none"],
  "ddg-no-footer": ['<footer></footer>', "footer", "display", "none"],
  "ddg-glass-effect": ['<div class="module"></div>', "div", "backgroundColor", "rgba(255, 255, 255, 0.08)"],
  "ddg-animations": ['<div class="site-wrapper"></div>', "div", "transitionDuration", "0.6s"],
  "ddg-misc": ['<nav></nav>', "nav", "display", "none", "::before"],

  "gmail-no-borders": ['<div class="aAU" style="border:2px solid"></div>', "div", "borderWidth", "0px"],
  "gmail-hidden": ['<div class="apa nH oy8Mbf"></div>', "div", "display", "none"],
  "gmail-preview": ['<div class="adn"><div class="gs"><div class="gE" style="background:red"></div></div></div>', ".gE", "backgroundColor", "rgba(0, 0, 0, 0)"],
  "gmail-glass": ['<main role="main" style="--gm3-sys-color-background:white"></main>', "main", "backgroundColor", "color(srgb 1 1 1 / 0.5)"],
  "gmail-rounded-corners": ['<main role="main"></main>', "main", "borderRadius", "8px"],
  "gmail-flashbangless-loading": ['<div id="loading"></div><div class="tVu25"></div>', ".tVu25", "filter", "blur(20px)"],

  "gemini-better-text-input": ['<input-area-v2 style="border:2px solid"></input-area-v2>', "input-area-v2", "borderWidth", "0px"],
  "gemini-other-changes": ['<div class="disclaimer"></div>', "div", "display", "none"],
  "gemini-hover": ['<bard-sidenav><button class="side-nav-menu-button">Menu</button></bard-sidenav>', "button", "opacity", "0"],
  "gemini-input-code": ['<div class="code-block"></div>', "div", "borderRadius", "16px"],

  "x-overlay-fix": ['<div data-testid="Dropdown" style="color-scheme:dark"></div>', "div", "backgroundColor", "rgb(0, 0, 0)"],
  "x-layout-fixes": ['<div data-testid="primaryColumn"><div><div id="tabs"><nav role="tablist"></nav></div></div></div>', "#tabs", "top", "-50px"],
  "x-hover": ['<header role="banner"><div class="css-175oi2r r-vacyoi r-ttdzmv">Home</div></header>', "div", "opacity", "0"],
  "x-no-thanks": ['<aside aria-label="Subscribe to Premium"></aside>', "aside", "display", "none"],
  "twitch-theater": ['<nav class="top-nav"></nav><div class="persistent-player--theatre"></div>', "nav", "visibility", "hidden"],
  "twitch-no-footer": ['<footer></footer>', "footer", "display", "none"],

  "cgpt-sidebar": ['<div id="stage-sidebar"><div class="sticky top-0 z-30"></div></div>', ".sticky", "position", "sticky"],
  "cgpt-page-header": ['<div id="page-header"><button data-testid="share-chat-button"></button></div>', "button", "borderRadius", "14px"],
  "cgpt-composer": ['<div data-app-shell-frame="true"><form data-composer-surface-variant="compact"></form></div>', "form", "borderRadius", "24px"],
  "cgpt-messages": ['<div class="user-message-bubble-color"></div>', "div", "borderBottomRightRadius", "4px"],
  "cgpt-code": ['<div data-message-author-role="assistant"><div class="markdown"><div class="border-token-border-light"></div></div></div>', ".border-token-border-light", "borderRadius", "24px"],
  "cgpt-flyout": ['<div data-testid="stage-thread-flyout"></div>', "div", "backdropFilter", "blur(24px) saturate(1.18)"],
  "cgpt-popovers": ['<div role="menu"></div>', "div", "borderRadius", "16px"],
  "cgpt-pages": ['<main><button class="btn-primary"></button></main>', "button", "backdropFilter", "blur(16px) saturate(1.16)"],
  "cgpt-decorative": ['<picture></picture>', "picture", "opacity", "0.65"],
  "cgpt-reduced-motion": ['<div id="page-header"><button data-testid="share-chat-button"></button></div>', "button", "transitionDuration", "1e-06s"],
  "cgpt-hide-hint": ['<div data-testid="thread-disclaimer"></div>', "div", "display", "none"],

  "t3lluz-navigation": ['<header id="bar" class="bar"></header>', "#bar", "backdropFilter", "blur(18px) saturate(1.4)"],
  "t3lluz-panels": ['<main id="main"><div class="ws"><section class="win"></section></div></main>', ".win", "borderRadius", "12px"],
  "t3lluz-search": ['<div class="sr-dlg"><div class="sr-in"></div></div>', ".sr-in", "borderRadius", "8px"],
  "t3lluz-glass": ['<div id="top"></div><main id="main"><section class="page"><div class="room"></div></section></main>', ".room", "backdropFilter", "blur(30px) saturate(1.25) contrast(0.7) brightness(0.4)"],
};

async function checkGuide(page) {
  await page.evaluate(() => {
    document.body.innerHTML = `<style>
      body { margin:0; background:#0f0f0f }
      tp-yt-app-drawer { display:block; width:var(--app-drawer-width,240px); overflow:hidden }
      ytd-guide-section-renderer { display:block; padding:12px }
      ytd-guide-entry-renderer, #endpoint { display:block; width:204px; border-radius:12px }
      tp-yt-paper-item { display:flex; align-items:center; min-height:40px }
      #endpoint:hover, #endpoint:focus-visible { background:#272727 }
      yt-img-shadow { width:24px; height:24px; margin-right:24px; border-radius:50%; background:#cc825f }
    </style>
    <ytd-app guide-persistent-and-visible><tp-yt-app-drawer><div id="contentContainer">
      <div id="guide-inner-content"><ytd-guide-renderer><div id="sections">
        <ytd-guide-section-renderer><div id="items"><ytd-guide-entry-renderer>
          <a href="#" id="endpoint" class="ytd-guide-entry-renderer">
            <tp-yt-paper-item><yt-img-shadow class="ytd-guide-entry-renderer"></yt-img-shadow>
              <yt-formatted-string>Channel</yt-formatted-string></tp-yt-paper-item>
          </a>
        </ytd-guide-entry-renderer></div></ytd-guide-section-renderer>
      </div></ytd-guide-renderer></div>
    </div></tp-yt-app-drawer><div id="page-manager"><ytd-watch-flexy></ytd-watch-flexy></div></ytd-app>`;
  });
  const link = page.locator("#endpoint");
  await link.hover();
  const box = await link.boundingBox();
  const avatar = await page.locator("yt-img-shadow").boundingBox();
  assert.equal(box.width, 44);
  assert.equal(box.height, 44);
  assert.equal(box.x, 12);
  assert.equal(avatar.x + avatar.width / 2, box.x + box.width / 2);
  assert.equal(await link.evaluate(a => getComputedStyle(a).backgroundColor), "rgb(39, 39, 39)");
  assert.ok(await link.evaluate(a => {
    const r = a.getBoundingClientRect();
    const css = getComputedStyle(a);
    return [css.borderTopLeftRadius, css.borderTopRightRadius,
      css.borderBottomLeftRadius, css.borderBottomRightRadius].every(v => parseFloat(v) >= r.height / 2)
      && [r.left + 1, r.right - 1].every(x => a.contains(document.elementFromPoint(x, r.top + r.height / 2)));
  }), "Both ends of the pill must be visible and clickable");
  await page.locator("#guide-inner-content").evaluate(el => {
    el.style.cssText = "height:58px;overflow-y:scroll";
    el.insertAdjacentHTML("beforeend", '<div style="height:100px"></div>');
  });
  assert.deepEqual(await link.boundingBox(), box, "Scrollbar must not shift or clip the pill");
  assert.equal(await page.locator("#page-manager").evaluate(el => getComputedStyle(el).marginLeft), "80px");
  await page.locator("ytd-watch-flexy").evaluate(el => el.setAttribute("fullscreen", ""));
  assert.equal(await page.locator("#page-manager").evaluate(el => getComputedStyle(el).marginLeft), "0px");
  await page.locator("ytd-watch-flexy").evaluate(el => el.removeAttribute("fullscreen"));
  assert.equal(await page.locator("#page-manager").evaluate(el => getComputedStyle(el).marginLeft), "80px");
  await page.mouse.move(1200, 700);
}

export async function checkRenderedMod(page, id) {
  if (id === "compact-sidebar") return checkGuide(page);
  if (id === "ytm-sticky-queue") return; // Dedicated dock, resize and collapse suite.
  if (id === "cgpt-fallback") {
    // Chromium supports blur. Simulate a browser that takes the fallback branch.
    const color = await page.evaluate(() => {
      const style = document.querySelector("#chromods-styles");
      document.body.innerHTML = '<div role="menu"></div>';
      const menu = document.body.firstChild;
      const before = getComputedStyle(menu).backgroundColor;
      style.textContent = style.textContent.replace("@supports not (backdrop-filter", "@supports (backdrop-filter");
      return [before, getComputedStyle(menu).backgroundColor];
    });
    assert.notEqual(color[0], color[1]);
    return;
  }
  assert.ok(cases[id], "Missing browser case for " + id);
  if (id === "cgpt-reduced-motion") await page.emulateMedia({ reducedMotion: "reduce" });
  const [markup, selector, property, expected, pseudo] = cases[id];
  await page.evaluate(markup => { document.body.innerHTML = markup; }, markup);
  if (id === "immersive-search") {
    await page.locator("yt-searchbox input").focus();
    await page.locator(selector).evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)));
  }
  const actual = await page.evaluate(([selector, property, pseudo]) =>
    getComputedStyle(document.querySelector(selector), pseudo)[property], [selector, property, pseudo]);
  assert.equal(actual, expected, id + " " + property + " was " + actual);
  if (id === "ytm-hover" || id === "gemini-hover") {
    await page.locator("button").focus();
    await page.waitForFunction(sel => getComputedStyle(document.querySelector(sel)).opacity === "1", selector);
  }
  if (id === "cgpt-reduced-motion") await page.emulateMedia({ reducedMotion: "no-preference" });
}
