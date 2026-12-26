(function () {
  function getCurrentSiteId() {
    return matchSiteFromHostname(location.hostname)?.id ?? null;
  }

  const CURRENT_SITE_ID = getCurrentSiteId();
  if (!CURRENT_SITE_ID) return;

  const STYLE_ID = "chromods-styles";
  const ACCENT_COLOR = "#ff8f6b";
  const SETTINGS_KEY = "chroModsSettings";
  const LEGACY_SETTINGS_KEY = "youtubeThemingSettings";
  const LIVE_CHAT_POSITION_KEY = "chroModsLiveChatPosition";
  const LIVE_CHAT_OPACITY_KEY = "chroModsLiveChatOpacity";
  const LIVE_CHAT_COMPACT_KEY = "chroModsLiveChatCompact";
  const LIVE_CHAT_OPACITY_MIGRATED_KEY = "chroModsLiveChatOpacityMigrated";
  const LIVE_CHAT_OPACITY_TRANSLUCENT_V2_KEY = "chroModsLiveChatOpacityTranslucentV2";
  const LEGACY_LIVE_CHAT_POSITION_KEY = "youtubeThemingLiveChatPosition";
  const LEGACY_LIVE_CHAT_OPACITY_KEY = "youtubeThemingLiveChatOpacity";
  const MOVABLE_CHAT_STYLE_ID = "chromods-movable-chat-styles";
  const TWITCH_MOVABLE_CHAT_STYLE_ID = "chromods-twitch-movable-chat-styles";
  const TWITCH_LIVE_CHAT_POSITION_KEY = "chroModsTwitchLiveChatPosition";
  const TWITCH_LIVE_CHAT_OPACITY_KEY = "chroModsTwitchLiveChatOpacity";
  const TWITCH_LIVE_CHAT_COMPACT_KEY = "chroModsTwitchLiveChatCompact";
  const TWITCH_LIVE_CHAT_OPACITY_TRANSLUCENT_V2_KEY =
    "chroModsTwitchLiveChatOpacityTranslucentV2";
  const LIVE_CHAT_MIN_WIDTH = 300;
  const LIVE_CHAT_MIN_HEIGHT = 320;
  const LIVE_CHAT_DEFAULT_OPACITY = 0.45;
  const LIVE_CHAT_LEGACY_DEFAULT_OPACITY = 0.82;
  const LIVE_CHAT_IFRAME_STYLE_ID = "ytm-movable-chat-iframe";
  const LIVE_CHAT_COMPACT_IFRAME_CSS = `
    yt-live-chat-header-renderer,
    yt-live-chat-message-input-renderer,
    yt-live-chat-viewer-engagement-message-renderer,
    yt-live-chat-banner-manager,
    yt-live-chat-ticker-renderer,
    #action-panel,
    yt-live-chat-action-panel-renderer {
      display: none !important;
    }
    yt-live-chat-renderer,
    yt-live-chat-item-list-renderer,
    #item-list,
    #items,
    #item-scroller,
    #chat-messages,
    #contents {
      border: none !important;
      outline: none !important;
      box-shadow: none !important;
    }
  `;
  const LIVE_CHAT_SOFT_IFRAME_CSS = `
    yt-live-chat-renderer {
      background: color-mix(in srgb, var(--yt-spec-base-background, #0f0f0f) 88%, transparent) !important;
    }
  `;
  const LIVE_CHAT_TRANSLUCENT_IFRAME_CSS = `
    yt-live-chat-renderer {
      background: transparent !important;
      background-color: transparent !important;
    }
  `;

  const FEATURES = {
    "immersive-search": ["styles/youtube/immersive-search.css"],
    "compact-sidebar": ["styles/youtube/compact-sidebar.css"],
    "early-new-to-you": ["styles/youtube/early-new-to-you.css"],
    "hide-filter-chips": ["styles/youtube/hide-filter-chips.css"],
    "player-blur": ["styles/youtube/player-blur.css"],
    "top-bar-blur": ["styles/youtube/top-bar-blur.css"],
    "fullscreen-transition": ["styles/youtube/fullscreen-transition.css"],
    "thumbnail-hover": ["styles/youtube/thumbnail-hover.css"],
    "hide-distractions": ["styles/youtube/hide-distractions.css"],
    "hide-side-guide": ["styles/youtube/hide-side-guide.css"],
    "clean-side-guide": ["styles/youtube/clean-side-guide.css"],
    "disable-ambient-mode": ["styles/youtube/disable-ambient-mode.css"],
    "better-captions": ["styles/youtube/better-captions.css"],
    "youtube-tv": ["styles/youtube/youtube-tv.css"],
    "overlay-live-chat": ["styles/youtube/overlay-live-chat.css"],
    "ytm-hover": ["styles/ytmusic/ytm-hover.css"],
    "ytm-centered-player": ["styles/ytmusic/ytm-centered-player.css"],
    "ytm-player-bar": ["styles/ytmusic/ytm-player-bar.css"],
    "ytm-immersive-player": ["styles/ytmusic/ytm-immersive-player.css"],
    "ytm-sticky-queue": ["styles/ytmusic/ytm-sticky-queue.css"],
    "gh-no-tab-text": ["styles/github/gh-no-tab-text.css"],
    "gh-no-footer": ["styles/github/gh-no-footer.css"],
    "gh-hover": ["styles/github/gh-hover.css"],
    "gh-border-mods": ["styles/github/gh-border-mods.css"],
    "gh-glass-effect": ["styles/github/gh-glass-effect.css"],
    "gh-repo-sidebar-hover": ["styles/github/gh-repo-sidebar-hover.css"],
    "gh-immersive-search": ["styles/github/gh-immersive-search.css"],
    "gh-hide-toolbar-separator": ["styles/github/gh-hide-toolbar-separator.css"],
    "gh-timeline-badge": ["styles/github/gh-timeline-badge.css"],
    "gh-chip-margin": ["styles/github/gh-chip-margin.css"],
    "gh-remove-borders": ["styles/github/gh-remove-borders.css"],
    "g-glass-effect": ["styles/google/g-glass-effect.css"],
    "g-overlay-fix": ["styles/google/g-overlay-fix.css"],
    "g-search-zoom": ["styles/google/g-search-zoom.css"],
    "g-shadows-borders": ["styles/google/g-shadows-borders.css"],
    "g-hover": ["styles/google/g-hover.css"],
    "ddg-immersive-search": ["styles/duckduckgo/ddg-immersive-search.css"],
    "ddg-immersive-popup": ["styles/duckduckgo/ddg-immersive-popup.css"],
    "ddg-glass-effect": ["styles/duckduckgo/ddg-glass-effect.css"],
    "ddg-animations": ["styles/duckduckgo/ddg-animations.css"],
    "ddg-misc": ["styles/duckduckgo/ddg-misc.css"],
    "ddg-no-learn-more": ["styles/duckduckgo/ddg-no-learn-more.css"],
    "ddg-hidden-promo": ["styles/duckduckgo/ddg-hidden-promo.css"],
    "ddg-no-share-feedback": ["styles/duckduckgo/ddg-no-share-feedback.css"],
    "ddg-no-footer": ["styles/duckduckgo/ddg-no-footer.css"],
    "gmail-no-borders": ["styles/gmail/gmail-no-borders.css"],
    "gmail-hidden": ["styles/gmail/gmail-hidden.css"],
    "gmail-preview": ["styles/gmail/gmail-preview.css"],
    "gmail-glass": ["styles/gmail/gmail-glass.css"],
    "gmail-rounded-corners": ["styles/gmail/gmail-rounded-corners.css"],
    "gmail-flashbangless-loading": ["styles/gmail/gmail-flashbangless-loading.css"],
    "gemini-better-text-input": ["styles/gemini/gemini-better-text-input.css"],
    "gemini-other-changes": ["styles/gemini/gemini-other-changes.css"],
    "gemini-hover": ["styles/gemini/gemini-hover.css"],
    "gemini-input-code": ["styles/gemini/gemini-input-code.css"],
    "x-overlay-fix": ["styles/x/x-overlay-fix.css"],
    "x-layout-fixes": ["styles/x/x-layout-fixes.css"],
    "x-hover": ["styles/x/x-hover.css"],
    "x-no-thanks": ["styles/x/x-no-thanks.css"],
    "twitch-theater": ["styles/twitch/twitch-theater.css"],
    "twitch-no-footer": ["styles/twitch/twitch-no-footer.css"],
    "cgpt-sidebar": ["styles/chatgpt/cgpt-tokens.css", "styles/chatgpt/cgpt-sidebar.css"],
    "cgpt-page-header": ["styles/chatgpt/cgpt-tokens.css", "styles/chatgpt/cgpt-page-header.css"],
    "cgpt-composer": ["styles/chatgpt/cgpt-tokens.css", "styles/chatgpt/cgpt-composer.css"],
    "cgpt-messages": ["styles/chatgpt/cgpt-tokens.css", "styles/chatgpt/cgpt-messages.css"],
    "cgpt-code": ["styles/chatgpt/cgpt-tokens.css", "styles/chatgpt/cgpt-code.css"],
    "cgpt-flyout": ["styles/chatgpt/cgpt-tokens.css", "styles/chatgpt/cgpt-flyout.css"],
    "cgpt-popovers": ["styles/chatgpt/cgpt-tokens.css", "styles/chatgpt/cgpt-popovers.css"],
    "cgpt-pages": ["styles/chatgpt/cgpt-tokens.css", "styles/chatgpt/cgpt-pages.css"],
    "cgpt-decorative": ["styles/chatgpt/cgpt-decorative.css"],
    "cgpt-fallback": ["styles/chatgpt/cgpt-fallback.css"],
    "cgpt-reduced-motion": ["styles/chatgpt/cgpt-reduced-motion.css"],
    "cgpt-hide-hint": ["styles/chatgpt/cgpt-hide-hint.css"],
    "t3lluz-navigation": ["styles/t3lluz/t3lluz-navigation.css"],
    "t3lluz-panels": ["styles/t3lluz/t3lluz-panels.css"],
    "t3lluz-search": ["styles/t3lluz/t3lluz-search.css"],
    "t3lluz-glass": ["styles/t3lluz/t3lluz-glass.css"],
  };

  const FEATURE_SITE = {
    "ytm-hover": "ytmusic",
    "ytm-centered-player": "ytmusic",
    "ytm-player-bar": "ytmusic",
    "ytm-immersive-player": "ytmusic",
    "ytm-sticky-queue": "ytmusic",
    "gh-no-tab-text": "github",
    "gh-no-footer": "github",
    "gh-hover": "github",
    "gh-border-mods": "github",
    "gh-glass-effect": "github",
    "gh-repo-sidebar-hover": "github",
    "gh-immersive-search": "github",
    "gh-hide-toolbar-separator": "github",
    "gh-timeline-badge": "github",
    "gh-chip-margin": "github",
    "gh-remove-borders": "github",
    "g-search-zoom": "google",
    "g-glass-effect": "google",
    "g-overlay-fix": "google",
    "g-shadows-borders": "google",
    "g-hover": "google",
    "ddg-immersive-search": "duckduckgo",
    "ddg-immersive-popup": "duckduckgo",
    "ddg-glass-effect": "duckduckgo",
    "ddg-animations": "duckduckgo",
    "ddg-misc": "duckduckgo",
    "ddg-no-learn-more": "duckduckgo",
    "ddg-hidden-promo": "duckduckgo",
    "ddg-no-share-feedback": "duckduckgo",
    "ddg-no-footer": "duckduckgo",
    "gmail-no-borders": "gmail",
    "gmail-hidden": "gmail",
    "gmail-preview": "gmail",
    "gmail-glass": "gmail",
    "gmail-rounded-corners": "gmail",
    "gmail-flashbangless-loading": "gmail",
    "gemini-better-text-input": "gemini",
    "gemini-other-changes": "gemini",
    "gemini-hover": "gemini",
    "gemini-input-code": "gemini",
    "x-overlay-fix": "x",
    "x-layout-fixes": "x",
    "x-hover": "x",
    "x-no-thanks": "x",
    "twitch-theater": "twitch",
    "twitch-no-footer": "twitch",
    "cgpt-sidebar": "chatgpt",
    "cgpt-page-header": "chatgpt",
    "cgpt-composer": "chatgpt",
    "cgpt-messages": "chatgpt",
    "cgpt-code": "chatgpt",
    "cgpt-flyout": "chatgpt",
    "cgpt-popovers": "chatgpt",
    "cgpt-pages": "chatgpt",
    "cgpt-decorative": "chatgpt",
    "cgpt-fallback": "chatgpt",
    "cgpt-reduced-motion": "chatgpt",
    "cgpt-hide-hint": "chatgpt",
    "t3lluz-navigation": "t3lluz",
    "t3lluz-panels": "t3lluz",
    "t3lluz-search": "t3lluz",
    "t3lluz-glass": "t3lluz",
  };

  const FEED_PARTS = {
    compact: "styles/youtube/feed-layout-compact.css",
    grid: "styles/youtube/feed-layout-grid.css",
  };

  const THEATER_PARTS = {
    base: "styles/youtube/theater-base.css",
    hideHeader: "styles/youtube/theater-hide-header.css",
    headerBlur: "styles/youtube/theater-header-blur.css",
    hoverComments: "styles/youtube/theater-hover-comments.css",
    commentsBlur: "styles/youtube/theater-comments-blur.css",
    commentsRight: "styles/youtube/theater-comments-right.css",
  };

  const DEFAULT_THEATER = {
    hideHeader: true,
    headerBlur: false,
    hoverComments: true,
    commentsBlur: true,
    commentsSide: "left",
  };

  const DEFAULT_FEED = {
    columns: "auto",
  };

  const DEFAULT_MOVABLE_LIVE_CHAT = {
    chatOnly: false,
    background: "solid",
  };

  const DEFAULT_TWITCH_MOVABLE_LIVE_CHAT = {
    chatOnly: true,
    background: "solid",
  };

  const DEFAULT_YTMUSIC_QUEUE = {
    autoCompact: true,
  };

  const DEFAULT_T3LLUZ_GLASS = { background: "frosted" };

  const DEFAULT_SETTINGS = {
    enabled: true,
    features: {
      "immersive-search": true,
      "theater-mode": true,
      "feed-layout": true,
      "compact-sidebar": true,
      "early-new-to-you": false,
      "hide-filter-chips": true,
      "player-blur": true,
      "top-bar-blur": true,
      "fullscreen-transition": true,
      "thumbnail-hover": false,
      "hide-distractions": false,
      "hide-side-guide": false,
      "clean-side-guide": false,
      "disable-ambient-mode": false,
      "better-captions": false,
      "youtube-tv": false,
      "overlay-live-chat": false,
      "movable-live-chat": false,
      "ytm-hover": false,
      "ytm-centered-player": false,
      "ytm-player-bar": false,
      "ytm-immersive-player": false,
      "ytm-sticky-queue": true,
      "gh-no-tab-text": true,
      "gh-no-footer": true,
      "gh-hover": false,
      "gh-border-mods": true,
      "gh-glass-effect": true,
      "gh-repo-sidebar-hover": false,
      "gh-immersive-search": true,
      "gh-hide-toolbar-separator": true,
      "gh-timeline-badge": true,
      "gh-chip-margin": true,
      "gh-remove-borders": true,
      "g-search-zoom": true,
      "g-glass-effect": true,
      "g-overlay-fix": true,
      "g-shadows-borders": true,
      "g-hover": false,
      "ddg-immersive-search": true,
      "ddg-immersive-popup": true,
      "ddg-glass-effect": true,
      "ddg-animations": true,
      "ddg-misc": true,
      "ddg-no-learn-more": true,
      "ddg-hidden-promo": false,
      "ddg-no-share-feedback": true,
      "ddg-no-footer": true,
      "gmail-no-borders": true,
      "gmail-hidden": true,
      "gmail-preview": false,
      "gmail-glass": true,
      "gmail-rounded-corners": true,
      "gmail-flashbangless-loading": true,
      "gemini-better-text-input": true,
      "gemini-other-changes": true,
      "gemini-hover": false,
      "gemini-input-code": true,
      "x-overlay-fix": true,
      "x-layout-fixes": true,
      "x-hover": false,
      "x-no-thanks": true,
      "twitch-theater": false,
      "twitch-no-footer": true,
      "twitch-movable-live-chat": false,
      "cgpt-sidebar": true,
      "cgpt-page-header": true,
      "cgpt-composer": true,
      "cgpt-messages": true,
      "cgpt-code": true,
      "cgpt-flyout": true,
      "cgpt-popovers": true,
      "cgpt-pages": true,
      "cgpt-decorative": true,
      "cgpt-fallback": true,
      "cgpt-reduced-motion": true,
      "cgpt-hide-hint": true,
      "t3lluz-navigation": true,
      "t3lluz-panels": true,
      "t3lluz-search": true,
      "t3lluz-glass": true,
    },
    subsettings: {
      theater: { ...DEFAULT_THEATER },
      feed: { ...DEFAULT_FEED },
      movableLiveChat: { ...DEFAULT_MOVABLE_LIVE_CHAT },
      twitchMovableLiveChat: { ...DEFAULT_TWITCH_MOVABLE_LIVE_CHAT },
      ytmusicQueue: { ...DEFAULT_YTMUSIC_QUEUE },
      t3lluzGlass: { ...DEFAULT_T3LLUZ_GLASS },
    },
    sites: {
      youtube: { enabled: true },
      ytmusic: { enabled: true },
      github: { enabled: true },
      google: { enabled: true },
      gmail: { enabled: true },
      gemini: { enabled: true },
      duckduckgo: { enabled: true },
      x: { enabled: true },
      twitch: { enabled: true },
      chatgpt: { enabled: true },
      t3lluz: { enabled: true },
    },
  };

  let styleEl = null;
  let observer = null;
  let waitingForHead = false;
  let applyGeneration = 0;
  let lastAppliedCssKey = null;
  let lastAppliedCss = "";
  const cssCache = new Map();
  const cssInFlight = new Map();
  let cachedSiteFeatureIds = null;

  function migrateTheater(theater = {}) {
    const migrated = { ...DEFAULT_THEATER };
    for (const key of Object.keys(DEFAULT_THEATER)) {
      if (key in theater) migrated[key] = theater[key];
    }
    return migrated;
  }

  function isValidChatBackground(value) {
    return value === "solid" || value === "soft" || value === "translucent";
  }

  function migrateMovableLiveChat(movable = {}, defaults = DEFAULT_MOVABLE_LIVE_CHAT) {
    const migrated = { ...defaults };
    if ("chatOnly" in movable) migrated.chatOnly = Boolean(movable.chatOnly);
    if (isValidChatBackground(movable.background)) {
      migrated.background = movable.background;
    } else if ("translucent" in movable) {
      migrated.background = movable.translucent === false ? "solid" : "translucent";
    }
    return migrated;
  }

  function mergeSettings(stored = {}) {
    const features = { ...DEFAULT_SETTINGS.features, ...(stored.features || {}) };
    if (features["early-new-to-you"]) features["hide-filter-chips"] = false;
    if (features["hide-side-guide"]) features["compact-sidebar"] = false;
    if (features["movable-live-chat"]) features["overlay-live-chat"] = false;

    const youtubeEnabled = stored.sites?.youtube?.enabled ?? stored.enabled ?? true;

    return {
      ...DEFAULT_SETTINGS,
      ...stored,
      enabled: youtubeEnabled,
      features,
      sites: {
        ...DEFAULT_SETTINGS.sites,
        ...(stored.sites || {}),
        youtube: {
          ...(stored.sites?.youtube || DEFAULT_SETTINGS.sites.youtube),
          enabled: youtubeEnabled,
        },
      },
      subsettings: {
        theater: migrateTheater(stored.subsettings?.theater),
        feed: {
          ...DEFAULT_FEED,
          ...(stored.subsettings?.feed || {}),
        },
        movableLiveChat: migrateMovableLiveChat(
          stored.subsettings?.movableLiveChat
        ),
        twitchMovableLiveChat: migrateMovableLiveChat(
          stored.subsettings?.twitchMovableLiveChat,
          DEFAULT_TWITCH_MOVABLE_LIVE_CHAT
        ),
        ytmusicQueue: {
          ...DEFAULT_YTMUSIC_QUEUE,
          ...(stored.subsettings?.ytmusicQueue || {}),
        },
        t3lluzGlass: {
          ...DEFAULT_T3LLUZ_GLASS,
          ...(stored.subsettings?.t3lluzGlass || {}),
        },
      },
    };
  }

  function getFeatureSite(featureId) {
    if (FEATURE_SITE[featureId]) return FEATURE_SITE[featureId];
    const id = String(featureId);
    if (id.startsWith("ytm-")) return "ytmusic";
    if (id.startsWith("ddg-")) return "duckduckgo";
    if (id.startsWith("gh-")) return "github";
    if (id.startsWith("gmail-")) return "gmail";
    if (id.startsWith("gemini-")) return "gemini";
    if (id.startsWith("g-")) return "google";
    if (id.startsWith("x-")) return "x";
    if (id.startsWith("twitch-")) return "twitch";
    if (id.startsWith("cgpt-")) return "chatgpt";
    return "youtube";
  }

  function getSiteFeatureIds(siteId) {
    if (cachedSiteFeatureIds && cachedSiteFeatureIds.siteId === siteId) {
      return cachedSiteFeatureIds.ids;
    }
    const ids = [];
    for (const id of Object.keys(FEATURES)) {
      if (getFeatureSite(id) === siteId) ids.push(id);
    }
    if (siteId === "youtube") {
      ids.push("theater-mode", "feed-layout");
    }
    cachedSiteFeatureIds = { siteId, ids };
    return ids;
  }

  function isCurrentSiteEnabled(merged, siteId) {
    if (!siteId) return false;
    if (typeof merged.sites?.[siteId]?.enabled === "boolean") {
      return merged.sites[siteId].enabled;
    }
    return siteId === "youtube" ? merged.enabled !== false : true;
  }

  function getStyleEl() {
    if (!styleEl) {
      styleEl = document.createElement("style");
      styleEl.id = STYLE_ID;
    }
    return styleEl;
  }

  function removeStyleEl() {
    if (!styleEl) return;
    if (styleEl.textContent) styleEl.textContent = "";
    styleEl.remove();
  }

  function ensureLastInHead() {
    const head = document.head || document.documentElement;
    if (!head) return;
    const el = getStyleEl();
    if (el.parentNode !== head || head.lastChild !== el) {
      head.appendChild(el);
    }
  }

  function isExternalStylesheetNode(node) {
    if (!node || node.nodeType !== 1 || node === styleEl) return false;
    const tag = node.tagName?.toUpperCase();
    if (tag === "STYLE") {
      return (
        node.id !== STYLE_ID &&
        node.id !== MOVABLE_CHAT_STYLE_ID &&
        node.id !== TWITCH_MOVABLE_CHAT_STYLE_ID
      );
    }
    if (tag === "LINK") {
      const rel = node.rel || node.getAttribute?.("rel") || "";
      return /\bstylesheet\b/i.test(rel);
    }
    return false;
  }

  function onHeadReady() {
    waitingForHead = false;
    if (!lastAppliedCss) return;
    ensureLastInHead();
    startObserver();
  }

  function startObserver() {
    if (observer) return;
    if (!document.head) {
      if (!waitingForHead) {
        waitingForHead = true;
        document.addEventListener("DOMContentLoaded", onHeadReady, { once: true });
      }
      return;
    }
    const head = document.head;
    if (styleEl && styleEl.parentNode !== head) {
      head.appendChild(styleEl);
    }
    const FOLLOWING = typeof Node !== "undefined" ? Node.DOCUMENT_POSITION_FOLLOWING : 4;
    observer = new MutationObserver((mutations) => {
      if (!styleEl || !lastAppliedCss) return;
      if (styleEl.parentNode !== head) {
        head.appendChild(styleEl);
        return;
      }
      for (let i = 0; i < mutations.length; i++) {
        const added = mutations[i].addedNodes;
        for (let j = 0; j < added.length; j++) {
          const node = added[j];
          if (!isExternalStylesheetNode(node)) continue;
          if (
            typeof styleEl.compareDocumentPosition !== "function" ||
            (styleEl.compareDocumentPosition(node) & FOLLOWING) !== 0
          ) {
            head.appendChild(styleEl);
            return;
          }
        }
      }
    });
    observer.observe(head, { childList: true });
  }

  function stopObserver() {
    if (waitingForHead) {
      waitingForHead = false;
      document.removeEventListener("DOMContentLoaded", onHeadReady);
    }
    if (observer) {
      observer.disconnect();
      observer = null;
    }
  }

  function loadCssFile(path) {
    if (cssCache.has(path)) {
      return Promise.resolve(cssCache.get(path));
    }
    if (cssInFlight.has(path)) {
      return cssInFlight.get(path);
    }

    const url = chrome.runtime.getURL(path);
    const pending = fetch(url)
      .then((response) => {
        if (!response.ok) return "";
        return response.text().then((css) => {
          cssCache.set(path, css);
          return css;
        });
      })
      .finally(() => {
        cssInFlight.delete(path);
      });
    cssInFlight.set(path, pending);
    return pending;
  }

  function getFeedColumnsCss(columns = "auto") {
    if (columns === "auto") {
      return "";
    }

    const count = Math.round(Number(columns));
    if (!Number.isFinite(count) || count < 3 || count > 6) {
      return "";
    }

    return `ytd-rich-grid-renderer #contents.ytd-rich-grid-renderer {
  grid-template-columns: repeat(${count}, minmax(0, 1fr)) !important;
}`;
  }

  function getTheaterPaths(theater = DEFAULT_THEATER, topBarBlur = false) {
    const paths = [THEATER_PARTS.base];

    if (theater.hideHeader !== false) {
      paths.push(THEATER_PARTS.hideHeader);
    }

    if (theater.headerBlur || topBarBlur) {
      paths.push(THEATER_PARTS.headerBlur);
    }

    if (theater.hoverComments !== false) {
      paths.push(THEATER_PARTS.hoverComments);

      if (theater.commentsBlur !== false) {
        paths.push(THEATER_PARTS.commentsBlur);
      }

      if (theater.commentsSide === "right") {
        paths.push(THEATER_PARTS.commentsRight);
      }
    }

    return paths;
  }

  function collectSiteCssPlan(siteId, merged) {
    if (!isCurrentSiteEnabled(merged, siteId)) {
      return { paths: [], extraCss: "", key: "" };
    }
    const paths = [];
    const seen = new Set();
    let extraCss = "";
    const addPath = (path) => {
      if (seen.has(path)) return;
      seen.add(path);
      paths.push(path);
    };

    for (const id of getSiteFeatureIds(siteId)) {
      if (merged.features?.[id] === false) continue;
      if (id === "theater-mode") {
        for (const path of getTheaterPaths(merged.subsettings?.theater, merged.features["top-bar-blur"])) {
          addPath(path);
        }
      } else if (id === "feed-layout") {
        addPath(FEED_PARTS.compact);
        addPath(FEED_PARTS.grid);
        extraCss = getFeedColumnsCss(merged.subsettings?.feed?.columns ?? "auto");
      } else {
        const featurePaths = FEATURES[id];
        if (featurePaths) {
          for (const path of featurePaths) addPath(path);
        }
        // Sheer keeps the original stored value and uses the base glass alone.
        if (id === "t3lluz-glass" && merged.subsettings.t3lluzGlass.background !== "transparent") {
          addPath("styles/t3lluz/t3lluz-backdrop.css");
        }
      }
    }

    const key = extraCss ? `${paths.join("\0")}\x01${extraCss}` : paths.join("\0");
    return { paths, extraCss, key };
  }

  /* Watch-state notifications.
     Theater layout, movable chat, and the hover comments panel all need to know
     when the player switches between default, theater, and fullscreen. Watching
     childList mutations across the whole document costs a callback for every DOM
     change YouTube makes — thousands of them during a theater transition — so
     watch the two attributes that matter and re-check a few times after a
     navigation, when YouTube builds the rest of the watch page. */
  const WATCH_STATE_ATTRIBUTES = ["theater", "fullscreen"];
  const WATCH_SETTLE_DELAYS = [300, 900, 2000];
  const watchStateListeners = new Set();
  let watchStateObserver = null;
  let watchStateNotifyFrame = 0;
  let watchSettleTimers = [];
  let cachedWatchFlexy = null;

  function getWatchFlexy() {
    if (cachedWatchFlexy?.isConnected && !cachedWatchFlexy.hasAttribute("hidden")) {
      return cachedWatchFlexy;
    }
    cachedWatchFlexy = document.querySelector("ytd-watch-flexy:not([hidden])");
    return cachedWatchFlexy;
  }

  function notifyWatchStateListeners() {
    watchStateNotifyFrame = 0;
    for (const listener of [...watchStateListeners]) listener();
  }

  function queueWatchStateNotify() {
    if (watchStateNotifyFrame || !watchStateListeners.size) return;
    watchStateNotifyFrame = requestAnimationFrame(notifyWatchStateListeners);
  }

  function clearWatchSettleTimers() {
    for (const timer of watchSettleTimers) clearTimeout(timer);
    watchSettleTimers = [];
  }

  function scheduleWatchStateSettle() {
    queueWatchStateNotify();
    clearWatchSettleTimers();
    watchSettleTimers = WATCH_SETTLE_DELAYS.map((delay) =>
      setTimeout(queueWatchStateNotify, delay)
    );
  }

  function onWatchStateMutations(mutations) {
    for (let i = 0; i < mutations.length; i++) {
      const tag = mutations[i].target?.tagName?.toUpperCase();
      if (tag === "YTD-WATCH-FLEXY" || tag === "YTD-APP") {
        queueWatchStateNotify();
        return;
      }
    }
  }

  function startWatchStateObserver() {
    if (watchStateObserver) return;
    watchStateObserver = new MutationObserver(onWatchStateMutations);
    watchStateObserver.observe(document.documentElement, {
      attributes: true,
      subtree: true,
      attributeFilter: WATCH_STATE_ATTRIBUTES,
    });
    window.addEventListener("yt-navigate-finish", scheduleWatchStateSettle);
    window.addEventListener("yt-page-data-updated", scheduleWatchStateSettle);
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", scheduleWatchStateSettle, { once: true });
    }
  }

  function stopWatchStateObserver() {
    watchStateObserver?.disconnect();
    watchStateObserver = null;
    window.removeEventListener("yt-navigate-finish", scheduleWatchStateSettle);
    window.removeEventListener("yt-page-data-updated", scheduleWatchStateSettle);
    document.removeEventListener("DOMContentLoaded", scheduleWatchStateSettle);
    clearWatchSettleTimers();
    if (watchStateNotifyFrame) {
      cancelAnimationFrame(watchStateNotifyFrame);
      watchStateNotifyFrame = 0;
    }
    cachedWatchFlexy = null;
  }

  function addWatchStateListener(listener) {
    const first = watchStateListeners.size === 0;
    watchStateListeners.add(listener);
    startWatchStateObserver();
    if (first || !watchSettleTimers.length) {
      scheduleWatchStateSettle();
    } else {
      queueWatchStateNotify();
    }
  }

  function removeWatchStateListener(listener) {
    watchStateListeners.delete(listener);
    if (!watchStateListeners.size) stopWatchStateObserver();
  }

  /* Page state for the stylesheets.
     `ytd-app:has(ytd-watch-flexy[theater])` and friends made Chromium re-check
     the whole page on every DOM change. YouTube rewrites the seek tooltip on
     each pointer move, so scrubbing restyled hundreds of elements per frame.
     Mirror the few states the mods need onto <html> and match those instead.
     Attribute observers run before the next paint, so nothing flashes. */
  const PAGE_STATE_ATTRIBUTES = ["theater", "fullscreen", "hidden", "page-subtype"];
  const SEARCH_ACTIVE_SELECTOR =
    ".ytSearchboxComponentInputBoxHasFocus, input.ytSearchboxComponentInput:focus";
  let pageStateEnabled = false;
  let pageStateObserver = null;
  let pageManagerFinder = null;
  let searchBoxObserver = null;
  let observedSearchBox = null;

  function setRootState(name, value) {
    const root = document.documentElement;
    const next = value === true ? "" : value;
    if (!value) {
      if (root.hasAttribute(name)) root.removeAttribute(name);
    } else if (root.getAttribute(name) !== next) {
      root.setAttribute(name, next);
    }
  }

  function syncPageState() {
    if (!pageStateEnabled) return;
    const pages = document.getElementById("page-manager")?.children ?? [];
    let theater = false;
    let fullscreen = false;
    let home = false;
    for (const page of pages) {
      const tag = page.tagName;
      if (tag === "YTD-WATCH-FLEXY") {
        const full = page.hasAttribute("fullscreen");
        fullscreen ||= full;
        theater ||= !full && page.hasAttribute("theater") && !page.hasAttribute("hidden");
      } else if (tag === "YTD-BROWSE") {
        home ||= page.getAttribute("page-subtype") === "home" && !page.hasAttribute("hidden");
      }
    }
    setRootState("chromods-theater", theater);
    setRootState("chromods-home", home);
    setRootState("chromods-fullscreen", fullscreen && (document.fullscreenElement ? "native" : "window"));
  }

  // Leaving native fullscreen, YouTube drops [fullscreen] in the same event.
  // Waiting for that skips a restyle of the whole page in between.
  function onPageFullscreenChange() {
    if (document.fullscreenElement) syncPageState();
    else requestAnimationFrame(syncPageState);
  }

  function observePages(pageManager) {
    pageStateObserver.observe(pageManager, { childList: true });
    for (const page of pageManager.children) {
      pageStateObserver.observe(page, { attributes: true, attributeFilter: PAGE_STATE_ATTRIBUTES });
    }
  }

  function attachPageManager() {
    const pageManager = document.getElementById("page-manager");
    if (!pageManager) return false;
    pageManagerFinder?.disconnect();
    pageManagerFinder = null;
    pageStateObserver = new MutationObserver((mutations) => {
      if (mutations.some((mutation) => mutation.type === "childList")) observePages(pageManager);
      syncPageState();
    });
    observePages(pageManager);
    syncPageState();
    return true;
  }

  function syncSearchState() {
    if (!pageStateEnabled) return;
    const searchBox = document.querySelector("yt-searchbox");
    const inputBox = searchBox?.querySelector(".ytSearchboxComponentInputBox") ?? null;
    if (inputBox !== observedSearchBox) {
      searchBoxObserver?.disconnect();
      observedSearchBox = inputBox;
      if (inputBox) {
        searchBoxObserver ??= new MutationObserver(syncSearchState);
        searchBoxObserver.observe(inputBox, { attributes: true, attributeFilter: ["class"] });
      }
    }
    setRootState("chromods-search", Boolean(searchBox?.querySelector(SEARCH_ACTIVE_SELECTOR)));
  }

  function setPageStateEnabled(enabled) {
    if (enabled === pageStateEnabled) return;
    pageStateEnabled = enabled;
    const method = enabled ? "addEventListener" : "removeEventListener";
    document[method]("focus", syncSearchState, true);
    document[method]("blur", syncSearchState, true);
    document[method]("fullscreenchange", onPageFullscreenChange, true);

    if (enabled) {
      syncSearchState();
      if (!attachPageManager()) {
        pageManagerFinder = new MutationObserver(attachPageManager);
        pageManagerFinder.observe(document.documentElement, { childList: true, subtree: true });
      }
      return;
    }

    pageManagerFinder?.disconnect();
    pageStateObserver?.disconnect();
    searchBoxObserver?.disconnect();
    pageManagerFinder = pageStateObserver = observedSearchBox = null;
    for (const name of ["search", "theater", "home", "fullscreen"]) setRootState(`chromods-${name}`, false);
  }

  let theaterLayoutSyncEnabled = false;
  let theaterLayoutTarget = null;
  let theaterLayoutState = false;
  let playerResizeFrame = 0;

  function signalPlayerResize() {
    // One dispatch per real state change: YouTube's resize handler re-measures
    // the entire watch page, so repeats land as dropped frames mid-transition.
    if (playerResizeFrame) return;
    playerResizeFrame = requestAnimationFrame(() => {
      playerResizeFrame = 0;
      window.dispatchEvent(new Event("resize"));
    });
  }

  function syncTheaterLayout() {
    const target = getWatchFlexy();
    const isTheater = Boolean(target?.hasAttribute("theater"));
    const targetChanged = target !== theaterLayoutTarget;
    const stateChanged =
      (targetChanged && (isTheater || theaterLayoutState)) ||
      isTheater !== theaterLayoutState;

    theaterLayoutTarget = target;
    theaterLayoutState = isTheater;

    if (stateChanged) signalPlayerResize();
  }

  function setTheaterLayoutSyncEnabled(enabled) {
    if (enabled === theaterLayoutSyncEnabled) return;
    theaterLayoutSyncEnabled = enabled;

    if (!enabled) {
      const wasTheater = theaterLayoutState;
      removeWatchStateListener(syncTheaterLayout);
      theaterLayoutTarget = null;
      theaterLayoutState = false;
      if (wasTheater) signalPlayerResize();
      return;
    }

    addWatchStateListener(syncTheaterLayout);
  }

  class MovableLiveChat {
    constructor() {
      this.enabled = false;
      this.chat = null;
      this.chatIframe = null;
      this.compactBtn = null;
      this.styleEl = null;
      this.position = null;
      this.opacity = LIVE_CHAT_DEFAULT_OPACITY;
      this.compact = false;
      this.background = "solid";
      this.resizeSide = "right";
      this.listening = false;
      this.interacting = false;
      this.inTheater = false;
      this.hasInlinePosition = false;
      this.lastCompactBtnState = null;
      this.lastAppliedRect = null;
      this.lastAppliedOpacity = null;
      this.lastAppliedIframeCss = null;
      this.lastBounds = null;
      this.iframeObserver = null;
      this.resizeFrame = 0;
      this.opacitySaveTimer = 0;
      this.activeInteractionCleanup = null;
      this.onWatchStateChange = () => this.sync();
      this.onResize = () => this.queueConstrainToViewport();
      this.onMouseEnter = () => {
        if (this.compact) this.syncChrome();
      };
      this.onMouseLeave = () => {
        if (this.compact) this.syncChrome();
      };
      this.onIframeLoad = () => {
        this.lastAppliedIframeCss = null;
        this.syncChrome();
      };
    }

    async setEnabled(enabled, options = {}) {
      const nextCompact = options.chatOnly === true;
      const nextBackground = isValidChatBackground(options.background)
        ? options.background
        : "solid";

      if (enabled === this.enabled) {
        if (enabled && (this.compact !== nextCompact || this.background !== nextBackground)) {
          this.compact = nextCompact;
          this.background = nextBackground;
          this.sync();
        }
        return;
      }

      this.enabled = enabled;
      if (!enabled) {
        this.destroy();
        return;
      }

      const stored = await chrome.storage.local.get([
        LIVE_CHAT_POSITION_KEY,
        LIVE_CHAT_OPACITY_KEY,
        LIVE_CHAT_COMPACT_KEY,
        LIVE_CHAT_OPACITY_MIGRATED_KEY,
        LIVE_CHAT_OPACITY_TRANSLUCENT_V2_KEY,
        LEGACY_LIVE_CHAT_POSITION_KEY,
        LEGACY_LIVE_CHAT_OPACITY_KEY,
      ]);
      if (!this.enabled) return;
      this.position = stored[LIVE_CHAT_POSITION_KEY] || stored[LEGACY_LIVE_CHAT_POSITION_KEY] || null;
      const storedOpacity =
        stored[LIVE_CHAT_OPACITY_KEY] ?? stored[LEGACY_LIVE_CHAT_OPACITY_KEY];
      if (
        !stored[LIVE_CHAT_OPACITY_MIGRATED_KEY] &&
        (storedOpacity == null || storedOpacity === 1)
      ) {
        this.opacity = LIVE_CHAT_DEFAULT_OPACITY;
        chrome.storage.local.set({
          [LIVE_CHAT_OPACITY_KEY]: this.opacity,
          [LIVE_CHAT_OPACITY_MIGRATED_KEY]: true,
          [LIVE_CHAT_OPACITY_TRANSLUCENT_V2_KEY]: true,
        });
      } else if (
        !stored[LIVE_CHAT_OPACITY_TRANSLUCENT_V2_KEY] &&
        (storedOpacity == null ||
          storedOpacity === 1 ||
          storedOpacity === LIVE_CHAT_LEGACY_DEFAULT_OPACITY)
      ) {
        this.opacity = LIVE_CHAT_DEFAULT_OPACITY;
        chrome.storage.local.set({
          [LIVE_CHAT_OPACITY_KEY]: this.opacity,
          [LIVE_CHAT_OPACITY_MIGRATED_KEY]: true,
          [LIVE_CHAT_OPACITY_TRANSLUCENT_V2_KEY]: true,
        });
      } else {
        this.opacity = storedOpacity ?? LIVE_CHAT_DEFAULT_OPACITY;
        if (!stored[LIVE_CHAT_OPACITY_MIGRATED_KEY] || !stored[LIVE_CHAT_OPACITY_TRANSLUCENT_V2_KEY]) {
          chrome.storage.local.set({
            [LIVE_CHAT_OPACITY_MIGRATED_KEY]: true,
            [LIVE_CHAT_OPACITY_TRANSLUCENT_V2_KEY]: true,
          });
        }
      }
      this.compact = nextCompact;
      this.background = nextBackground;
      if (
        options.chatOnly == null &&
        stored[LIVE_CHAT_COMPACT_KEY] === true
      ) {
        this.compact = true;
        this.persistChatOnly(true);
      }
      this.injectStyles();
      this.startListening();
      this.sync();
    }

    startListening() {
      if (this.listening) return;
      this.listening = true;
      addWatchStateListener(this.onWatchStateChange);
      window.addEventListener("resize", this.onResize, { passive: true });
    }

    stopListening() {
      if (!this.listening) return;
      this.listening = false;
      removeWatchStateListener(this.onWatchStateChange);
      window.removeEventListener("resize", this.onResize);
      if (this.resizeFrame) {
        cancelAnimationFrame(this.resizeFrame);
        this.resizeFrame = 0;
      }
      this.flushOpacitySave();
    }

    queueConstrainToViewport() {
      if (this.resizeFrame || !this.chat || !this.inTheater) return;
      this.resizeFrame = requestAnimationFrame(() => {
        this.resizeFrame = 0;
        this.constrainToViewport();
      });
    }

    scheduleOpacitySave() {
      if (this.opacitySaveTimer) clearTimeout(this.opacitySaveTimer);
      this.opacitySaveTimer = setTimeout(() => {
        this.opacitySaveTimer = 0;
        chrome.storage.local.set({ [LIVE_CHAT_OPACITY_KEY]: this.opacity });
      }, 250);
    }

    flushOpacitySave() {
      if (!this.opacitySaveTimer) return;
      clearTimeout(this.opacitySaveTimer);
      this.opacitySaveTimer = 0;
      chrome.storage.local.set({ [LIVE_CHAT_OPACITY_KEY]: this.opacity });
    }

    injectStyles() {
      if (this.styleEl?.isConnected) return;
      const existing = document.getElementById(MOVABLE_CHAT_STYLE_ID);
      if (existing) {
        this.styleEl = existing;
        return;
      }
      const style = document.createElement("style");
      style.id = MOVABLE_CHAT_STYLE_ID;
      style.textContent = `
        ytd-watch-flexy[theater] #chat.ytm-movable-chat {
          position: fixed !important;
          z-index: 2001 !important;
          display: flex !important;
          flex-direction: column !important;
          min-width: ${LIVE_CHAT_MIN_WIDTH}px !important;
          min-height: ${LIVE_CHAT_MIN_HEIGHT}px !important;
          margin: 0 !important;
          overflow: hidden !important;
          border: 1px solid rgba(255,255,255,.12) !important;
          border-radius: 12px !important;
          background: var(--yt-spec-base-background, #0f0f0f) !important;
          box-shadow: 0 4px 20px rgba(0,0,0,.5) !important;
          transform: none !important;
          opacity: 1 !important;
          transition:
            border-color .2s ease,
            background-color .2s ease,
            box-shadow .2s ease,
            border-radius .2s ease !important;
        }
        ytd-watch-flexy[theater] #chat.ytm-movable-chat.ytm-chat-bg-soft {
          background: color-mix(
            in srgb,
            var(--yt-spec-base-background, #0f0f0f) 88%,
            transparent
          ) !important;
        }
        ytd-watch-flexy[theater] #chat.ytm-movable-chat.ytm-chat-bg-translucent {
          opacity: 1 !important;
          background: color-mix(
            in srgb,
            var(--yt-spec-base-background, #0f0f0f) var(--ytm-chat-rest-opacity-pct, 45%),
            transparent
          ) !important;
        }
        ytd-watch-flexy[theater] #chat.ytm-movable-chat.ytm-chat-bg-translucent:hover,
        ytd-watch-flexy[theater] #chat.ytm-movable-chat.ytm-chat-bg-translucent.ytm-chat-interacting {
          background: var(--yt-spec-base-background, #0f0f0f) !important;
        }
        ytd-watch-flexy[theater] #chat.ytm-movable-chat.ytm-chat-compact:not(:hover):not(.ytm-chat-interacting),
        ytd-watch-flexy[theater] #chat.ytm-movable-chat.ytm-chat-compact:not(:hover):not(.ytm-chat-interacting) #chat-container,
        ytd-watch-flexy[theater] #chat.ytm-movable-chat.ytm-chat-compact:not(:hover):not(.ytm-chat-interacting) ytd-live-chat-frame {
          border: none !important;
          border-width: 0 !important;
          outline: none !important;
          border-radius: 0 !important;
          box-shadow: none !important;
        }
        ytd-watch-flexy[theater] #chat.ytm-movable-chat.ytm-chat-compact:not(:hover):not(.ytm-chat-interacting) #show-hide-button,
        ytd-watch-flexy[theater] #chat.ytm-movable-chat.ytm-chat-compact:not(:hover):not(.ytm-chat-interacting) #close-button {
          display: none !important;
        }
        #chat.ytm-movable-chat iframe {
          width: 100% !important;
          height: 100% !important;
          flex: 1 1 auto !important;
          min-height: 0 !important;
          border: 0 !important;
          outline: none !important;
          background: transparent !important;
        }
        #chat.ytm-movable-chat:not(.ytm-chat-compact):not(:hover, :focus-within, .ytm-chat-interacting) iframe {
          margin-top: -50px !important;
          height: calc(100% + 50px) !important;
          opacity: .95 !important;
        }
        #chat .ytm-chat-toolbar {
          position: relative;
          z-index: 1;
          display: none;
          flex: 0 0 auto;
          align-items: stretch;
          gap: 4px;
          min-height: 18px;
          padding: 2px 4px 0;
          box-sizing: border-box;
        }
        ytd-watch-flexy[theater] #chat.ytm-movable-chat .ytm-chat-toolbar {
          display: flex;
        }
        ytd-watch-flexy[theater] #chat.ytm-movable-chat.ytm-chat-compact:not(:hover):not(.ytm-chat-interacting) .ytm-chat-toolbar {
          display: none !important;
          height: 0 !important;
          min-height: 0 !important;
          padding: 0 !important;
          margin: 0 !important;
          overflow: hidden !important;
        }
        ytd-watch-flexy[theater] #chat.ytm-movable-chat.ytm-chat-compact:not(:hover):not(.ytm-chat-interacting) .ytm-chat-resize-handle {
          display: none !important;
        }
        #chat .ytm-chat-drag-handle {
          flex: 1 1 auto;
          height: 12px;
          cursor: grab;
          touch-action: none;
          border-radius: 8px;
          background: rgba(249,135,100,.4);
          opacity: 0;
          transition: opacity .3s ease;
        }
        #chat.ytm-movable-chat:hover .ytm-chat-drag-handle,
        #chat.ytm-movable-chat.ytm-chat-interacting .ytm-chat-drag-handle {
          opacity: 1;
        }
        #chat .ytm-chat-compact-btn {
          flex: 0 0 22px;
          width: 22px;
          height: 18px;
          margin: 0;
          padding: 0;
          border: 0;
          border-radius: 6px;
          cursor: pointer;
          color: ${ACCENT_COLOR};
          background: rgba(255,255,255,.08);
          opacity: .7;
          transition: opacity .18s ease, background .18s ease;
        }
        #chat .ytm-chat-compact-btn:hover,
        #chat .ytm-chat-compact-btn[aria-pressed="true"] {
          opacity: 1;
          background: rgba(255,143,107,.22);
        }
        #chat .ytm-chat-compact-btn svg {
          display: block;
          width: 14px;
          height: 14px;
          margin: 2px auto 0;
          fill: none;
          stroke: currentColor;
          stroke-width: 1.7;
          stroke-linecap: round;
          stroke-linejoin: round;
        }
        #chat .ytm-chat-resize-handle {
          display: none;
          position: absolute;
          right: 0;
          bottom: 0;
          width: 22px;
          height: 22px;
          cursor: nwse-resize;
          touch-action: none;
          background: linear-gradient(135deg, transparent 52%, ${ACCENT_COLOR} 53%);
          opacity: .7;
        }
        ytd-watch-flexy[theater] #chat.ytm-movable-chat .ytm-chat-resize-handle {
          display: block;
        }
        ytd-watch-flexy[theater] #chat.ytm-movable-chat.ytm-chat-resize-left .ytm-chat-resize-handle {
          left: 0;
          right: auto;
          cursor: nesw-resize;
          background: linear-gradient(225deg, transparent 52%, ${ACCENT_COLOR} 53%);
        }
        #chat.ytm-chat-interacting iframe {
          pointer-events: none !important;
        }
      `;
      (document.head || document.documentElement).appendChild(style);
      this.styleEl = style;
    }

    sync() {
      if (!this.enabled || this.interacting) return;
      const flexy = getWatchFlexy();
      const chat =
        this.chat?.isConnected && flexy?.contains(this.chat)
          ? this.chat
          : flexy?.querySelector("#chat") || null;
      if (!chat) {
        if (this.chat && !this.chat.isConnected) this.detachChat();
        this.inTheater = false;
        return;
      }

      if (this.chat !== chat) {
        this.detachChat();
        this.chat = chat;
        this.setupChat();
      }

      const inTheater = Boolean(flexy?.hasAttribute("theater"));
      this.inTheater = inTheater;
      this.chat.classList.toggle("ytm-movable-chat", inTheater);
      this.chat.classList.toggle("ytm-chat-compact", inTheater && this.compact);
      this.chat.classList.toggle("ytm-chat-bg-soft", inTheater && this.background === "soft");
      this.chat.classList.toggle(
        "ytm-chat-bg-translucent",
        inTheater && this.background === "translucent"
      );
      if (inTheater) {
        this.applyCompactButton();
        this.applyPosition();
        this.syncChrome();
      } else {
        this.clearPosition();
      }
    }

    setupChat() {
      const toolbar = document.createElement("div");
      toolbar.className = "ytm-chat-toolbar";

      const dragHandle = document.createElement("div");
      dragHandle.className = "ytm-chat-drag-handle";
      dragHandle.setAttribute("aria-hidden", "true");
      toolbar.appendChild(dragHandle);

      const compactBtn = document.createElement("button");
      compactBtn.type = "button";
      compactBtn.className = "ytm-chat-compact-btn";
      compactBtn.title = "Chat only";
      compactBtn.setAttribute("aria-label", "Chat only");
      compactBtn.setAttribute("aria-pressed", this.compact ? "true" : "false");
      compactBtn.innerHTML =
        '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.2 3.2h9.6a1.3 1.3 0 0 1 1.3 1.3v5.2a1.3 1.3 0 0 1-1.3 1.3H7.1L4.4 13.4V11H3.2a1.3 1.3 0 0 1-1.3-1.3V4.5a1.3 1.3 0 0 1 1.3-1.3z"/><path d="M5 6.4h6.2M5 8.8h4.2"/></svg>';
      toolbar.appendChild(compactBtn);
      this.compactBtn = compactBtn;
      this.lastCompactBtnState = null;
      this.chat.prepend(toolbar);
      this.applyCompactButton();

      const resizeHandle = document.createElement("div");
      resizeHandle.className = "ytm-chat-resize-handle";
      resizeHandle.setAttribute("aria-hidden", "true");
      this.chat.appendChild(resizeHandle);

      dragHandle.addEventListener("pointerdown", (event) =>
        this.startInteraction(event, "move")
      );
      resizeHandle.addEventListener("pointerdown", (event) =>
        this.startInteraction(event, "resize")
      );
      compactBtn.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        this.setCompact(!this.compact);
      });
      dragHandle.addEventListener(
        "wheel",
        (event) => {
          if (!this.chat?.classList.contains("ytm-movable-chat")) return;
          event.preventDefault();
          this.opacity = Math.max(
            0.25,
            Math.min(1, this.opacity + (event.deltaY < 0 ? 0.05 : -0.05))
          );
          this.applyOpacity();
          this.scheduleOpacitySave();
        },
        { passive: false }
      );

      this.chat.addEventListener("mouseenter", this.onMouseEnter);
      this.chat.addEventListener("mouseleave", this.onMouseLeave);
      this.watchChatFrame();
    }

    applyCompactButton() {
      const btn = this.compactBtn?.isConnected
        ? this.compactBtn
        : this.chat?.querySelector(".ytm-chat-compact-btn");
      if (!btn) return;
      this.compactBtn = btn;
      if (this.lastCompactBtnState === this.compact) return;
      this.lastCompactBtnState = this.compact;
      btn.setAttribute("aria-pressed", this.compact ? "true" : "false");
      btn.title = this.compact ? "Show chat chrome" : "Chat only";
      btn.setAttribute("aria-label", btn.title);
    }

    setCompact(compact) {
      this.compact = Boolean(compact);
      this.chat?.classList.toggle("ytm-chat-compact", this.compact);
      this.applyCompactButton();
      chrome.storage.local.set({ [LIVE_CHAT_COMPACT_KEY]: this.compact });
      this.persistChatOnly(this.compact);
      this.syncChrome();
    }

    async persistChatOnly(chatOnly) {
      try {
        const stored = await chrome.storage.sync.get([
          SETTINGS_KEY,
          LEGACY_SETTINGS_KEY,
        ]);
        const current = mergeSettings(
          stored[SETTINGS_KEY] ?? stored[LEGACY_SETTINGS_KEY]
        );
        current.subsettings.movableLiveChat = {
          ...migrateMovableLiveChat(current.subsettings?.movableLiveChat),
          chatOnly: Boolean(chatOnly),
        };
        await chrome.storage.sync.set({ [SETTINGS_KEY]: current });
      } catch {
        /* ignore storage races */
      }
    }

    bindChatIframe(iframe) {
      if (this.chatIframe === iframe) return false;
      if (this.chatIframe) {
        this.chatIframe.removeEventListener("load", this.onIframeLoad);
      }
      this.chatIframe = iframe || null;
      this.lastAppliedIframeCss = null;
      if (this.chatIframe) {
        this.chatIframe.addEventListener("load", this.onIframeLoad);
        return true;
      }
      return false;
    }

    watchChatFrame() {
      this.iframeObserver?.disconnect();
      this.bindChatIframe(this.chat?.querySelector("iframe"));
      this.iframeObserver = new MutationObserver(() => {
        if (this.chatIframe?.isConnected && this.chat?.contains(this.chatIframe)) {
          return;
        }
        const next = this.chat?.querySelector("iframe") || null;
        if (this.bindChatIframe(next)) {
          this.syncChrome();
        }
      });
      if (this.chat) {
        this.iframeObserver.observe(this.chat, { childList: true, subtree: true });
      }
      this.syncChrome();
    }

    syncChrome() {
      if (!this.chat?.classList.contains("ytm-movable-chat")) return;
      const iframe =
        this.chatIframe?.isConnected && this.chat.contains(this.chatIframe)
          ? this.chatIframe
          : this.chat.querySelector("iframe");
      if (!iframe) return;
      if (iframe !== this.chatIframe) this.bindChatIframe(iframe);
      try {
        const doc = iframe.contentDocument;
        if (!doc?.head) return;
        const revealed =
          this.chat.matches(":hover") ||
          this.chat.classList.contains("ytm-chat-interacting");
        const parts = [];
        if (this.background === "soft") parts.push(LIVE_CHAT_SOFT_IFRAME_CSS);
        if (this.background === "translucent") {
          parts.push(LIVE_CHAT_TRANSLUCENT_IFRAME_CSS);
        }
        if (this.compact && !revealed) parts.push(LIVE_CHAT_COMPACT_IFRAME_CSS);
        const nextCss = parts.join("\n");
        let style = doc.getElementById(LIVE_CHAT_IFRAME_STYLE_ID);
        if (!style && !nextCss) {
          this.lastAppliedIframeCss = "";
          return;
        }
        if (!style) {
          style = doc.createElement("style");
          style.id = LIVE_CHAT_IFRAME_STYLE_ID;
          doc.head.appendChild(style);
        } else if (this.lastAppliedIframeCss === nextCss && style.textContent === nextCss) {
          return;
        }
        this.lastAppliedIframeCss = nextCss;
        if (style.textContent !== nextCss) style.textContent = nextCss;
      } catch {
        /* cross-origin or not ready */
      }
    }

    startInteraction(event, mode) {
      if (!this.chat?.classList.contains("ytm-movable-chat")) return;
      event.preventDefault();
      this.activeInteractionCleanup?.();
      const start = this.chat.getBoundingClientRect();
      const bounds = this.getMoveBounds();
      const originX = event.clientX;
      const originY = event.clientY;
      const handle = event.currentTarget;
      const resizeFromLeft = mode === "resize" && this.resizeSide === "left";
      this.interacting = true;
      this.chat.classList.add("ytm-chat-interacting");
      this.syncChrome();
      try {
        handle.setPointerCapture(event.pointerId);
      } catch {
        /* ignore synthetic pointer events */
      }

      let dragFrame = 0;
      let latestX = originX;
      let latestY = originY;

      const applyDrag = () => {
        dragFrame = 0;
        const dx = latestX - originX;
        const dy = latestY - originY;
        if (mode === "move") {
          this.setRect(start.left + dx, start.top + dy, start.width, start.height, bounds);
          return;
        }
        if (resizeFromLeft) {
          const width = Math.max(LIVE_CHAT_MIN_WIDTH, start.width - dx);
          const left = start.left + (start.width - width);
          this.setRect(
            left,
            start.top,
            width,
            Math.max(LIVE_CHAT_MIN_HEIGHT, start.height + dy),
            bounds
          );
          return;
        }
        this.setRect(
          start.left,
          start.top,
          Math.max(LIVE_CHAT_MIN_WIDTH, start.width + dx),
          Math.max(LIVE_CHAT_MIN_HEIGHT, start.height + dy),
          bounds
        );
      };

      const onMove = (moveEvent) => {
        latestX = moveEvent.clientX;
        latestY = moveEvent.clientY;
        if (!dragFrame) dragFrame = requestAnimationFrame(applyDrag);
      };

      const cleanup = () => {
        if (dragFrame) {
          cancelAnimationFrame(dragFrame);
          dragFrame = 0;
        }
        handle.removeEventListener("pointermove", onMove);
        handle.removeEventListener("pointerup", onEnd);
        handle.removeEventListener("pointercancel", onEnd);
        this.interacting = false;
        this.activeInteractionCleanup = null;
      };

      const onEnd = () => {
        if (dragFrame) {
          cancelAnimationFrame(dragFrame);
          dragFrame = 0;
          applyDrag();
        }
        cleanup();
        this.chat?.classList.remove("ytm-chat-interacting");
        this.constrainToViewport();
        this.savePosition();
        this.syncChrome();
      };

      this.activeInteractionCleanup = cleanup;
      handle.addEventListener("pointermove", onMove);
      handle.addEventListener("pointerup", onEnd);
      handle.addEventListener("pointercancel", onEnd);
    }

    /* Keep chat below the theater hover-header hit strip
       (theater-hide-header.css: top -40px + padding-bottom). */
    getMinTop() {
      const flexy = getWatchFlexy();
      if (!flexy || !flexy.hasAttribute("theater") || flexy.hasAttribute("fullscreen")) {
        return 0;
      }
      const masthead = document.getElementById("masthead-container");
      if (!masthead) return 0;

      const hideOffset = 40;
      const paddingBottom = parseFloat(getComputedStyle(masthead).paddingBottom) || 0;
      if (paddingBottom > 0) {
        return Math.max(0, Math.round(masthead.offsetHeight - hideOffset));
      }
      return Math.max(0, Math.round(masthead.getBoundingClientRect().bottom));
    }

    getMoveBounds() {
      const minTop = this.getMinTop();
      const flexy = getWatchFlexy();
      const video = flexy?.hasAttribute("theater")
        ? flexy.querySelector("#full-bleed-container") || flexy.querySelector("#movie_player")
        : null;
      if (video) {
        const rect = video.getBoundingClientRect();
        return {
          left: Math.max(0, Math.round(rect.left)),
          top: Math.max(minTop, Math.round(rect.top)),
          right: Math.min(window.innerWidth, Math.round(rect.right)),
          bottom: Math.min(window.innerHeight, Math.round(rect.bottom)),
        };
      }
      return {
        left: 0,
        top: minTop,
        right: window.innerWidth,
        bottom: window.innerHeight,
      };
    }

    updateResizeSide(left, width) {
      if (!this.chat) return;
      const center = left + width / 2;
      const onRight = center >= window.innerWidth / 2;
      const nextSide = onRight ? "left" : "right";
      if (this.resizeSide !== nextSide) {
        this.resizeSide = nextSide;
        this.chat.classList.toggle("ytm-chat-resize-left", onRight);
      }
    }

    applyOpacity() {
      if (!this.chat) return;
      if (this.lastAppliedOpacity === this.opacity && this.hasInlinePosition) return;
      this.lastAppliedOpacity = this.opacity;
      this.hasInlinePosition = true;
      this.chat.style.setProperty(
        "--ytm-chat-rest-opacity",
        String(this.opacity),
        "important"
      );
      this.chat.style.setProperty(
        "--ytm-chat-rest-opacity-pct",
        `${Math.round(this.opacity * 100)}%`,
        "important"
      );
      this.chat.style.removeProperty("opacity");
    }

    setRect(left, top, width, height, bounds = this.getMoveBounds()) {
      if (!this.chat) return null;
      const maxWidth = Math.max(1, bounds.right - bounds.left);
      const maxHeight = Math.max(1, bounds.bottom - bounds.top);
      const minWidth = Math.min(LIVE_CHAT_MIN_WIDTH, maxWidth);
      const minHeight = Math.min(LIVE_CHAT_MIN_HEIGHT, maxHeight);
      const clampedWidth = Math.round(Math.min(maxWidth, Math.max(minWidth, width)));
      const clampedHeight = Math.round(Math.min(maxHeight, Math.max(minHeight, height)));
      const clampedLeft = Math.round(
        Math.min(Math.max(left, bounds.left), bounds.right - clampedWidth)
      );
      const clampedTop = Math.round(
        Math.min(Math.max(top, bounds.top), bounds.bottom - clampedHeight)
      );
      const prev = this.lastAppliedRect;
      if (
        !prev ||
        prev.left !== clampedLeft ||
        prev.top !== clampedTop ||
        prev.width !== clampedWidth ||
        prev.height !== clampedHeight
      ) {
        this.hasInlinePosition = true;
        this.lastAppliedRect = {
          left: clampedLeft,
          top: clampedTop,
          width: clampedWidth,
          height: clampedHeight,
        };
        this.chat.style.setProperty("left", `${clampedLeft}px`, "important");
        this.chat.style.setProperty("top", `${clampedTop}px`, "important");
        this.chat.style.setProperty("right", "auto", "important");
        this.chat.style.setProperty("width", `${clampedWidth}px`, "important");
        this.chat.style.setProperty("height", `${clampedHeight}px`, "important");
      }
      this.updateResizeSide(clampedLeft, clampedWidth);
      return this.lastAppliedRect;
    }

    applyPosition() {
      if (!this.chat) return;
      const bounds = this.getMoveBounds();
      if (this.position && typeof this.position.top === "number" && this.position.top < bounds.top) {
        this.position = null;
        chrome.storage.local.remove([
          LIVE_CHAT_POSITION_KEY,
          LEGACY_LIVE_CHAT_POSITION_KEY,
        ]);
      }
      const fallback = {
        left: Math.max(bounds.left, bounds.right - 420),
        top: Math.max(bounds.top, Math.min(bounds.top + 20, bounds.bottom - LIVE_CHAT_MIN_HEIGHT)),
        width: Math.min(400, bounds.right - bounds.left),
        height: Math.min(620, bounds.bottom - bounds.top - 20),
      };
      const position = { ...fallback, ...(this.position || {}) };
      const applied = this.setRect(
        position.left,
        position.top,
        position.width,
        position.height,
        bounds
      );
      this.applyOpacity();
      if (
        applied &&
        (!this.position ||
          Math.round(this.position.top) !== applied.top ||
          Math.round(this.position.left) !== applied.left ||
          Math.round(this.position.width) !== applied.width ||
          Math.round(this.position.height) !== applied.height)
      ) {
        this.savePosition(applied);
      }
    }

    constrainToViewport() {
      if (!this.chat?.classList.contains("ytm-movable-chat")) return;
      const rect = this.lastAppliedRect || this.chat.getBoundingClientRect();
      this.setRect(rect.left, rect.top, rect.width, rect.height);
    }

    savePosition(rect = null) {
      if (!this.chat) return;
      const source = rect || this.lastAppliedRect || this.chat.getBoundingClientRect();
      this.position = {
        left: Math.round(source.left),
        top: Math.round(source.top),
        width: Math.round(source.width),
        height: Math.round(source.height),
      };
      chrome.storage.local.set({
        [LIVE_CHAT_POSITION_KEY]: this.position,
        [LIVE_CHAT_OPACITY_KEY]: this.opacity,
        [LIVE_CHAT_COMPACT_KEY]: this.compact,
      });
    }

    clearPosition() {
      if (!this.chat || !this.hasInlinePosition) return;
      this.hasInlinePosition = false;
      this.lastAppliedRect = null;
      this.lastAppliedOpacity = null;
      for (const property of [
        "left",
        "right",
        "top",
        "width",
        "height",
        "opacity",
        "position",
        "--ytm-chat-rest-opacity",
        "--ytm-chat-rest-opacity-pct",
      ]) {
        this.chat.style.removeProperty(property);
      }
    }

    detachChat() {
      if (!this.chat) return;
      this.activeInteractionCleanup?.();
      this.iframeObserver?.disconnect();
      this.iframeObserver = null;
      const iframe = this.chatIframe || this.chat.querySelector("iframe");
      this.bindChatIframe(null);
      this.chat.removeEventListener("mouseenter", this.onMouseEnter);
      this.chat.removeEventListener("mouseleave", this.onMouseLeave);
      this.chat.classList.remove(
        "ytm-movable-chat",
        "ytm-chat-interacting",
        "ytm-chat-compact",
        "ytm-chat-bg-soft",
        "ytm-chat-bg-translucent",
        "ytm-chat-resize-left"
      );
      this.clearPosition();
      this.chat.querySelector(".ytm-chat-toolbar")?.remove();
      this.chat.querySelector(".ytm-chat-resize-handle")?.remove();
      this.chat.querySelector(".ytm-chat-drag-handle")?.remove();
      this.chat.querySelector(".ytm-chat-compact-btn")?.remove();
      try {
        iframe?.contentDocument?.getElementById(LIVE_CHAT_IFRAME_STYLE_ID)?.remove();
      } catch {
        /* ignore */
      }
      this.chat = null;
      this.resizeSide = "right";
      this.compactBtn = null;
      this.lastCompactBtnState = null;
      this.inTheater = false;
    }

    destroy() {
      this.stopListening();
      this.detachChat();
      (this.styleEl || document.getElementById(MOVABLE_CHAT_STYLE_ID))?.remove();
      this.styleEl = null;
    }
  }

  const movableLiveChat = CURRENT_SITE_ID === "youtube" ? new MovableLiveChat() : null;

  /* Twitch movable live chat — same drag/resize/opacity UX as YouTube, but
     targeting theater-mode `.channel-root__right-column` (no live-chat iframe). */
  class MovableTwitchLiveChat {
    constructor() {
      this.enabled = false;
      this.chat = null;
      this.rightColumn = null;
      this.compactBtn = null;
      this.styleEl = null;
      this.position = null;
      this.opacity = LIVE_CHAT_DEFAULT_OPACITY;
      this.compact = false;
      this.background = "solid";
      this.resizeSide = "right";
      this.listening = false;
      this.interacting = false;
      this.inTheater = false;
      this.hasInlinePosition = false;
      this.lastCompactBtnState = null;
      this.lastAppliedRect = null;
      this.lastAppliedOpacity = null;
      this.rightColumnObserver = null;
      this.ancestorObserver = null;
      this.observedChat = null;
      this.searchObserver = null;
      this.searchTarget = null;
      this.syncFrame = 0;
      this.resizeFrame = 0;
      this.opacitySaveTimer = 0;
      this.activeInteractionCleanup = null;
      this.onResize = () => this.queueConstrainToViewport();
      this.onDomReady = () => this.sync();
      this.onRouteHint = () => this.queueSync();
    }

    async setEnabled(enabled, options = {}) {
      const nextCompact = options.chatOnly === true;
      const nextBackground = isValidChatBackground(options.background)
        ? options.background
        : "solid";

      if (enabled === this.enabled) {
        if (enabled && (this.compact !== nextCompact || this.background !== nextBackground)) {
          this.compact = nextCompact;
          this.background = nextBackground;
          this.sync();
        }
        return;
      }

      this.enabled = enabled;
      if (!enabled) {
        this.destroy();
        return;
      }

      const stored = await chrome.storage.local.get([
        TWITCH_LIVE_CHAT_POSITION_KEY,
        TWITCH_LIVE_CHAT_OPACITY_KEY,
        TWITCH_LIVE_CHAT_COMPACT_KEY,
        TWITCH_LIVE_CHAT_OPACITY_TRANSLUCENT_V2_KEY,
      ]);
      if (!this.enabled) return;
      this.position = stored[TWITCH_LIVE_CHAT_POSITION_KEY] || null;
      const storedOpacity = stored[TWITCH_LIVE_CHAT_OPACITY_KEY];
      if (
        !stored[TWITCH_LIVE_CHAT_OPACITY_TRANSLUCENT_V2_KEY] &&
        (storedOpacity == null ||
          storedOpacity === 1 ||
          storedOpacity === LIVE_CHAT_LEGACY_DEFAULT_OPACITY)
      ) {
        this.opacity = LIVE_CHAT_DEFAULT_OPACITY;
        chrome.storage.local.set({
          [TWITCH_LIVE_CHAT_OPACITY_KEY]: this.opacity,
          [TWITCH_LIVE_CHAT_OPACITY_TRANSLUCENT_V2_KEY]: true,
        });
      } else {
        this.opacity = storedOpacity ?? LIVE_CHAT_DEFAULT_OPACITY;
        if (!stored[TWITCH_LIVE_CHAT_OPACITY_TRANSLUCENT_V2_KEY]) {
          chrome.storage.local.set({
            [TWITCH_LIVE_CHAT_OPACITY_TRANSLUCENT_V2_KEY]: true,
          });
        }
      }
      this.compact = nextCompact;
      this.background = nextBackground;
      if (
        options.chatOnly == null &&
        stored[TWITCH_LIVE_CHAT_COMPACT_KEY] === true
      ) {
        this.compact = true;
        this.persistChatOnly(true);
      }
      this.injectStyles();
      this.startListening();
      this.sync();
    }

    startListening() {
      if (this.listening) return;
      this.listening = true;
      window.addEventListener("resize", this.onResize, { passive: true });
      window.addEventListener("popstate", this.onRouteHint);
      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", this.onDomReady, { once: true });
      }
    }

    stopListening() {
      if (!this.listening) return;
      this.listening = false;
      window.removeEventListener("resize", this.onResize);
      window.removeEventListener("popstate", this.onRouteHint);
      document.removeEventListener("DOMContentLoaded", this.onDomReady);
      this.stopDomObservers();
      if (this.syncFrame) {
        cancelAnimationFrame(this.syncFrame);
        this.syncFrame = 0;
      }
      if (this.resizeFrame) {
        cancelAnimationFrame(this.resizeFrame);
        this.resizeFrame = 0;
      }
      this.flushOpacitySave();
    }

    stopDomObservers() {
      this.rightColumnObserver?.disconnect();
      this.rightColumnObserver = null;
      this.ancestorObserver?.disconnect();
      this.ancestorObserver = null;
      this.rightColumn = null;
      this.observedChat = null;
      this.stopSearchObserver();
    }

    stopSearchObserver() {
      this.searchObserver?.disconnect();
      this.searchObserver = null;
      this.searchTarget = null;
    }

    ensureSearchObserver(target) {
      if (!target || this.searchTarget === target) return;
      this.stopSearchObserver();
      this.searchTarget = target;
      const selector = target === this.rightColumn ? ".channel-root__right-column" : ".right-column";
      this.searchObserver = new MutationObserver(records => {
        if (this.syncFrame || !this.enabled) return;
        for (const record of records) {
          for (const node of record.addedNodes) {
            if (node.nodeType === 1 && (node.matches(selector) || node.querySelector(selector))) {
              this.queueSync();
              return;
            }
          }
        }
      });
      this.searchObserver.observe(target, { childList: true, subtree: true });
    }

    observeRightColumn(col, chat) {
      const colChanged = this.rightColumn !== col;
      if (colChanged) {
        this.rightColumnObserver?.disconnect();
        this.rightColumn = col;
        this.rightColumnObserver = new MutationObserver(() => this.sync());
        this.rightColumnObserver.observe(col, {
          attributes: true,
          attributeFilter: ["class"],
          childList: true,
        });
      }

      if (!colChanged && this.observedChat === chat && this.ancestorObserver) {
        return;
      }
      this.observedChat = chat || null;

      /* Watch direct childList of the ancestor chain up to <body> (no subtree)
         so channel SPA unmounts detach cleanly without firing on chat messages. */
      this.ancestorObserver?.disconnect();
      this.ancestorObserver = new MutationObserver(() => {
        if (!this.rightColumn?.isConnected || (this.chat && !this.chat.isConnected)) {
          this.queueSync();
        }
      });
      const observed = new Set();
      let node = col.parentElement;
      while (node && node !== document.documentElement) {
        if (!observed.has(node)) {
          observed.add(node);
          this.ancestorObserver.observe(node, { childList: true });
        }
        node = node.parentElement;
      }
      if (chat) {
        let chatParent = chat.parentElement;
        while (chatParent && chatParent !== col && chatParent !== document.documentElement) {
          if (!observed.has(chatParent)) {
            observed.add(chatParent);
            this.ancestorObserver.observe(chatParent, { childList: true });
          }
          chatParent = chatParent.parentElement;
        }
      }
    }

    queueSync() {
      if (this.syncFrame || !this.enabled) return;
      this.syncFrame = requestAnimationFrame(() => {
        this.syncFrame = 0;
        this.sync();
      });
    }

    queueConstrainToViewport() {
      if (this.resizeFrame || !this.chat || !this.inTheater) return;
      this.resizeFrame = requestAnimationFrame(() => {
        this.resizeFrame = 0;
        this.constrainToViewport();
      });
    }

    scheduleOpacitySave() {
      if (this.opacitySaveTimer) clearTimeout(this.opacitySaveTimer);
      this.opacitySaveTimer = setTimeout(() => {
        this.opacitySaveTimer = 0;
        chrome.storage.local.set({ [TWITCH_LIVE_CHAT_OPACITY_KEY]: this.opacity });
      }, 250);
    }

    flushOpacitySave() {
      if (!this.opacitySaveTimer) return;
      clearTimeout(this.opacitySaveTimer);
      this.opacitySaveTimer = 0;
      chrome.storage.local.set({ [TWITCH_LIVE_CHAT_OPACITY_KEY]: this.opacity });
    }

    injectStyles() {
      if (this.styleEl?.isConnected) return;
      const existing = document.getElementById(TWITCH_MOVABLE_CHAT_STYLE_ID);
      if (existing) {
        this.styleEl = existing;
        return;
      }
      const style = document.createElement("style");
      style.id = TWITCH_MOVABLE_CHAT_STYLE_ID;
      style.textContent = `
        body.ttv-movable-chat-on .persistent-player--theatre {
          width: 100% !important;
        }
        body.ttv-movable-chat-on .right-column--theatre:not(.right-column--collapsed) {
          width: 0 !important;
          min-width: 0 !important;
          border: none !important;
          transform: none !important;
        }
        body.ttv-movable-chat-on .right-column--theatre:not(.right-column--collapsed) .right-column__toggle-visibility {
          display: none !important;
        }
        .right-column--theatre .channel-root__right-column.ttv-movable-chat {
          position: fixed !important;
          z-index: 2001 !important;
          display: flex !important;
          flex-direction: column !important;
          box-sizing: border-box !important;
          min-width: ${LIVE_CHAT_MIN_WIDTH}px !important;
          min-height: ${LIVE_CHAT_MIN_HEIGHT}px !important;
          margin: 0 !important;
          overflow: hidden !important;
          border: 1px solid rgba(255,255,255,.12) !important;
          border-radius: 14px !important;
          background: var(--color-background-base, #0e0e10) !important;
          box-shadow: 0 14px 50px rgba(0,0,0,.5) !important;
          transform: none !important;
          opacity: 1 !important;
          transition:
            border-color .2s ease,
            background-color .2s ease,
            box-shadow .2s ease,
            border-radius .2s ease !important;
        }
        .right-column--theatre .channel-root__right-column.ttv-movable-chat.ttv-chat-bg-soft,
        .right-column--theatre .channel-root__right-column.channel-root__right-column--expanded.ttv-movable-chat.ttv-chat-bg-soft {
          background: color-mix(
            in srgb,
            var(--color-background-base, #0e0e10) 88%,
            transparent
          ) !important;
          background-color: color-mix(
            in srgb,
            var(--color-background-base, #0e0e10) 88%,
            transparent
          ) !important;
          box-shadow: 0 10px 36px rgba(0,0,0,.28) !important;
        }
        .right-column--theatre .channel-root__right-column.ttv-movable-chat.ttv-chat-bg-translucent,
        .right-column--theatre .channel-root__right-column.channel-root__right-column--expanded.ttv-movable-chat.ttv-chat-bg-translucent {
          opacity: 1 !important;
          background: color-mix(
            in srgb,
            var(--color-background-base, #0e0e10) var(--ttv-chat-rest-opacity-pct, 45%),
            transparent
          ) !important;
          background-color: color-mix(
            in srgb,
            var(--color-background-base, #0e0e10) var(--ttv-chat-rest-opacity-pct, 45%),
            transparent
          ) !important;
          box-shadow: 0 8px 28px rgba(0,0,0,.22) !important;
        }
        .right-column--theatre .channel-root__right-column.ttv-movable-chat.ttv-chat-bg-translucent:hover,
        .right-column--theatre .channel-root__right-column.ttv-movable-chat.ttv-chat-bg-translucent.ttv-chat-interacting,
        .right-column--theatre .channel-root__right-column.channel-root__right-column--expanded.ttv-movable-chat.ttv-chat-bg-translucent:hover,
        .right-column--theatre .channel-root__right-column.channel-root__right-column--expanded.ttv-movable-chat.ttv-chat-bg-translucent.ttv-chat-interacting {
          background: var(--color-background-base, #0e0e10) !important;
          background-color: var(--color-background-base, #0e0e10) !important;
          box-shadow: 0 14px 50px rgba(0,0,0,.5) !important;
        }
        .right-column--theatre .channel-root__right-column.ttv-movable-chat.ttv-chat-compact:not(:hover):not(.ttv-chat-interacting) {
          border: none !important;
          border-width: 0 !important;
          outline: none !important;
          border-radius: 0 !important;
          box-shadow: none !important;
        }

        /* Strip Twitch chrome — messages only while floating */
        .channel-root__right-column.ttv-movable-chat .stream-chat-header,
        .channel-root__right-column.ttv-movable-chat .video-chat__header,
        .channel-root__right-column.ttv-movable-chat .channel-leaderboard,
        .channel-root__right-column.ttv-movable-chat .community-highlight-stack,
        .channel-root__right-column.ttv-movable-chat [class*="community-highlight"],
        .channel-root__right-column.ttv-movable-chat .marquee-animation,
        .channel-root__right-column.ttv-movable-chat .marquee-animation__original,
        .channel-root__right-column.ttv-movable-chat [data-test-selector="community-highlight-carousel"],
        .channel-root__right-column.ttv-movable-chat .pinned-chat,
        .channel-root__right-column.ttv-movable-chat .chat-room__header,
        .channel-root__right-column.ttv-movable-chat .right-column__toggle-visibility {
          display: none !important;
          height: 0 !important;
          min-height: 0 !important;
          max-height: 0 !important;
          overflow: hidden !important;
          flex: 0 0 0 !important;
        }

        .channel-root__right-column.ttv-movable-chat > :not(.ttv-chat-toolbar):not(.ttv-chat-resize-handle),
        .channel-root__right-column.ttv-movable-chat .chat-shell,
        .channel-root__right-column.ttv-movable-chat .chat-shell__expanded,
        .channel-root__right-column.ttv-movable-chat .chat-room,
        .channel-root__right-column.ttv-movable-chat .stream-chat,
        .channel-root__right-column.ttv-movable-chat .video-chat,
        .channel-root__right-column.ttv-movable-chat .chat-room__content {
          display: flex !important;
          flex-direction: column !important;
          flex: 1 1 auto !important;
          min-height: 0 !important;
          height: auto !important;
          max-height: none !important;
        }
        .channel-root__right-column.ttv-movable-chat .chat-list,
        .channel-root__right-column.ttv-movable-chat .chat-list--default,
        .channel-root__right-column.ttv-movable-chat .chat-scrollable-area__message-container,
        .channel-root__right-column.ttv-movable-chat [data-test-selector="chat-scrollable-area__message-container"],
        .channel-root__right-column.ttv-movable-chat .simplebar-wrapper,
        .channel-root__right-column.ttv-movable-chat .simplebar-mask,
        .channel-root__right-column.ttv-movable-chat .simplebar-offset,
        .channel-root__right-column.ttv-movable-chat .simplebar-content-wrapper,
        .channel-root__right-column.ttv-movable-chat .video-chat__message-list-wrapper {
          flex: 1 1 auto !important;
          min-height: 0 !important;
          height: auto !important;
        }

        .channel-root__right-column.ttv-movable-chat .ttv-chat-toolbar {
          display: none;
          flex: 0 0 auto !important;
          align-items: stretch;
          gap: 4px;
          height: auto !important;
          min-height: 18px;
          max-height: none !important;
          padding: 4px 6px 2px;
          box-sizing: border-box;
          z-index: 3;
        }
        .right-column--theatre .channel-root__right-column.ttv-movable-chat .ttv-chat-toolbar {
          display: flex;
        }
        .right-column--theatre .channel-root__right-column.ttv-movable-chat.ttv-chat-compact:not(:hover):not(.ttv-chat-interacting) .ttv-chat-toolbar {
          display: none !important;
          height: 0 !important;
          min-height: 0 !important;
          padding: 0 !important;
          margin: 0 !important;
          overflow: hidden !important;
        }
        .right-column--theatre .channel-root__right-column.ttv-movable-chat.ttv-chat-compact:not(:hover):not(.ttv-chat-interacting) .ttv-chat-resize-handle {
          display: none !important;
        }
        .right-column--theatre .channel-root__right-column.ttv-movable-chat.ttv-chat-compact:not(:hover):not(.ttv-chat-interacting) .chat-input,
        .right-column--theatre .channel-root__right-column.ttv-movable-chat.ttv-chat-compact:not(:hover):not(.ttv-chat-interacting) .chat-input-tray,
        .right-column--theatre .channel-root__right-column.ttv-movable-chat.ttv-chat-compact:not(:hover):not(.ttv-chat-interacting) [data-a-target="chat-input"] {
          display: none !important;
        }
        .channel-root__right-column.ttv-movable-chat .chat-input {
          flex: 0 0 auto !important;
          height: auto !important;
          min-height: 0 !important;
          max-height: none !important;
        }
        .channel-root__right-column .ttv-chat-drag-handle {
          flex: 1 1 auto;
          height: 14px;
          cursor: grab;
          touch-action: none;
          border-radius: 8px;
          background: linear-gradient(90deg, transparent, ${ACCENT_COLOR}99, transparent);
          opacity: .55;
          transition: opacity .18s ease;
        }
        .channel-root__right-column.ttv-movable-chat:hover .ttv-chat-drag-handle,
        .channel-root__right-column.ttv-movable-chat.ttv-chat-interacting .ttv-chat-drag-handle {
          opacity: 1;
        }
        .channel-root__right-column .ttv-chat-compact-btn {
          flex: 0 0 22px;
          width: 22px;
          height: 18px;
          margin: 0;
          padding: 0;
          border: 0;
          border-radius: 6px;
          cursor: pointer;
          color: ${ACCENT_COLOR};
          background: rgba(255,255,255,.08);
          opacity: .7;
          transition: opacity .18s ease, background .18s ease;
        }
        .channel-root__right-column .ttv-chat-compact-btn:hover,
        .channel-root__right-column .ttv-chat-compact-btn[aria-pressed="true"] {
          opacity: 1;
          background: rgba(255,143,107,.22);
        }
        .channel-root__right-column .ttv-chat-compact-btn svg {
          display: block;
          width: 14px;
          height: 14px;
          margin: 2px auto 0;
          fill: none;
          stroke: currentColor;
          stroke-width: 1.7;
          stroke-linecap: round;
          stroke-linejoin: round;
        }
        .channel-root__right-column .ttv-chat-resize-handle {
          display: none;
          position: absolute;
          right: 0;
          bottom: 0;
          width: 28px;
          height: 28px;
          cursor: nwse-resize;
          touch-action: none;
          z-index: 20;
          background: linear-gradient(135deg, transparent 48%, ${ACCENT_COLOR} 49%);
          opacity: .95;
          pointer-events: auto;
        }
        .right-column--theatre .channel-root__right-column.ttv-movable-chat .ttv-chat-resize-handle {
          display: block;
        }
        .right-column--theatre .channel-root__right-column.ttv-movable-chat.ttv-chat-resize-left .ttv-chat-resize-handle {
          left: 0;
          right: auto;
          cursor: nesw-resize;
          background: linear-gradient(225deg, transparent 48%, ${ACCENT_COLOR} 49%);
        }
        .channel-root__right-column.ttv-chat-bg-soft > *:not(.ttv-chat-toolbar):not(.ttv-chat-resize-handle),
        .channel-root__right-column.ttv-chat-bg-soft .chat-shell,
        .channel-root__right-column.ttv-chat-bg-soft .chat-shell__expanded,
        .channel-root__right-column.ttv-chat-bg-soft .chat-room,
        .channel-root__right-column.ttv-chat-bg-soft .stream-chat,
        .channel-root__right-column.ttv-chat-bg-soft .video-chat,
        .channel-root__right-column.ttv-chat-bg-soft .chat-room__content,
        .channel-root__right-column.ttv-chat-bg-soft .chat-list,
        .channel-root__right-column.ttv-chat-bg-soft .chat-list--default,
        .channel-root__right-column.ttv-chat-bg-soft .scrollable-area,
        .channel-root__right-column.ttv-chat-bg-soft .simplebar-wrapper,
        .channel-root__right-column.ttv-chat-bg-soft .simplebar-mask,
        .channel-root__right-column.ttv-chat-bg-soft .simplebar-offset,
        .channel-root__right-column.ttv-chat-bg-soft .simplebar-content-wrapper,
        .channel-root__right-column.ttv-chat-bg-soft .simplebar-content,
        .channel-root__right-column.ttv-chat-bg-soft .chat-scrollable-area__message-container,
        .channel-root__right-column.ttv-chat-bg-soft [data-test-selector="chat-scrollable-area__message-container"],
        .channel-root__right-column.ttv-chat-bg-soft [data-test-selector="chat-room-component-layout"],
        .channel-root__right-column.ttv-chat-bg-soft [data-a-target="right-column-chat-bar"],
        .channel-root__right-column.ttv-chat-bg-soft .tw-c-background-base,
        .channel-root__right-column.ttv-chat-bg-soft .tw-c-background-alt,
        .channel-root__right-column.ttv-chat-bg-soft .tw-c-background-body,
        .channel-root__right-column.ttv-chat-bg-soft [class*="Layout-"],
        .channel-root__right-column.ttv-chat-bg-soft [class*="InjectLayout"],
        .channel-root__right-column.ttv-chat-bg-soft .chat-input,
        .channel-root__right-column.ttv-chat-bg-soft .chat-input__textarea,
        .channel-root__right-column.ttv-chat-bg-translucent > *:not(.ttv-chat-toolbar):not(.ttv-chat-resize-handle),
        .channel-root__right-column.ttv-chat-bg-translucent .chat-shell,
        .channel-root__right-column.ttv-chat-bg-translucent .chat-shell__expanded,
        .channel-root__right-column.ttv-chat-bg-translucent .chat-room,
        .channel-root__right-column.ttv-chat-bg-translucent .stream-chat,
        .channel-root__right-column.ttv-chat-bg-translucent .video-chat,
        .channel-root__right-column.ttv-chat-bg-translucent .chat-room__content,
        .channel-root__right-column.ttv-chat-bg-translucent .chat-list,
        .channel-root__right-column.ttv-chat-bg-translucent .chat-list--default,
        .channel-root__right-column.ttv-chat-bg-translucent .scrollable-area,
        .channel-root__right-column.ttv-chat-bg-translucent .simplebar-wrapper,
        .channel-root__right-column.ttv-chat-bg-translucent .simplebar-mask,
        .channel-root__right-column.ttv-chat-bg-translucent .simplebar-offset,
        .channel-root__right-column.ttv-chat-bg-translucent .simplebar-content-wrapper,
        .channel-root__right-column.ttv-chat-bg-translucent .simplebar-content,
        .channel-root__right-column.ttv-chat-bg-translucent .chat-scrollable-area__message-container,
        .channel-root__right-column.ttv-chat-bg-translucent [data-test-selector="chat-scrollable-area__message-container"],
        .channel-root__right-column.ttv-chat-bg-translucent [data-test-selector="chat-room-component-layout"],
        .channel-root__right-column.ttv-chat-bg-translucent [data-a-target="right-column-chat-bar"],
        .channel-root__right-column.ttv-chat-bg-translucent .tw-c-background-base,
        .channel-root__right-column.ttv-chat-bg-translucent .tw-c-background-alt,
        .channel-root__right-column.ttv-chat-bg-translucent .tw-c-background-body,
        .channel-root__right-column.ttv-chat-bg-translucent [class*="Layout-"],
        .channel-root__right-column.ttv-chat-bg-translucent [class*="InjectLayout"],
        .channel-root__right-column.ttv-chat-bg-translucent .chat-input,
        .channel-root__right-column.ttv-chat-bg-translucent .chat-input__textarea {
          background: transparent !important;
          background-color: transparent !important;
          background-image: none !important;
          box-shadow: none !important;
        }
        .channel-root__right-column.ttv-chat-bg-soft .chat-line__message,
        .channel-root__right-column.ttv-chat-bg-soft [data-a-target="chat-line-message"],
        .channel-root__right-column.ttv-chat-bg-soft .text-fragment,
        .channel-root__right-column.ttv-chat-bg-soft .chat-author__display-name,
        .channel-root__right-column.ttv-chat-bg-translucent .chat-line__message,
        .channel-root__right-column.ttv-chat-bg-translucent [data-a-target="chat-line-message"],
        .channel-root__right-column.ttv-chat-bg-translucent .text-fragment,
        .channel-root__right-column.ttv-chat-bg-translucent .chat-author__display-name {
          opacity: 1 !important;
        }
      `;
      (document.head || document.documentElement).appendChild(style);
      this.styleEl = style;
    }

    getRightColumn() {
      if (this.rightColumn?.isConnected) return this.rightColumn;
      return document.querySelector(".right-column");
    }

    isTheatre(col = this.getRightColumn()) {
      return Boolean(
        col?.classList.contains("right-column--theatre") &&
          !col.classList.contains("right-column--collapsed")
      );
    }

    findChat(col = this.getRightColumn()) {
      if (!col || !this.isTheatre(col)) return null;
      return col.querySelector(".channel-root__right-column");
    }

    sync() {
      if (!this.enabled || this.interacting) return;
      this.injectStyles();

      const col = this.getRightColumn();
      if (!col) {
        if (this.rightColumn) this.stopDomObservers();
        if (this.chat) this.detachChat();
        this.inTheater = false;
        document.body?.classList.remove("ttv-movable-chat-on");
        this.ensureSearchObserver(document.body || document.documentElement);
        return;
      }

      const inTheater = this.isTheatre(col);
      this.inTheater = inTheater;
      document.body?.classList.toggle("ttv-movable-chat-on", inTheater);

      const chat = inTheater ? this.findChat(col) : null;
      this.observeRightColumn(col, chat);

      if (!chat) {
        if (this.chat) this.detachChat();
        if (inTheater) {
          this.ensureSearchObserver(col);
        } else {
          this.stopSearchObserver();
        }
        return;
      }

      this.stopSearchObserver();

      if (this.chat !== chat) {
        this.detachChat();
        this.chat = chat;
        this.setupChat();
      }

      this.chat.classList.toggle("ttv-movable-chat", inTheater);
      this.chat.classList.toggle("ttv-chat-compact", inTheater && this.compact);
      this.chat.classList.toggle("ttv-chat-bg-soft", inTheater && this.background === "soft");
      this.chat.classList.toggle(
        "ttv-chat-bg-translucent",
        inTheater && this.background === "translucent"
      );
      if (inTheater) {
        this.applyCompactButton();
        this.applyPosition();
      } else {
        this.clearPosition();
      }
    }

    setupChat() {
      const toolbar = document.createElement("div");
      toolbar.className = "ttv-chat-toolbar";

      const dragHandle = document.createElement("div");
      dragHandle.className = "ttv-chat-drag-handle";
      dragHandle.setAttribute("aria-hidden", "true");
      toolbar.appendChild(dragHandle);

      const compactBtn = document.createElement("button");
      compactBtn.type = "button";
      compactBtn.className = "ttv-chat-compact-btn";
      compactBtn.title = "Chat only";
      compactBtn.setAttribute("aria-label", "Chat only");
      compactBtn.setAttribute("aria-pressed", this.compact ? "true" : "false");
      compactBtn.innerHTML =
        '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.2 3.2h9.6a1.3 1.3 0 0 1 1.3 1.3v5.2a1.3 1.3 0 0 1-1.3 1.3H7.1L4.4 13.4V11H3.2a1.3 1.3 0 0 1-1.3-1.3V4.5a1.3 1.3 0 0 1 1.3-1.3z"/><path d="M5 6.4h6.2M5 8.8h4.2"/></svg>';
      toolbar.appendChild(compactBtn);
      this.compactBtn = compactBtn;
      this.lastCompactBtnState = null;
      this.chat.prepend(toolbar);
      this.applyCompactButton();

      const resizeHandle = document.createElement("div");
      resizeHandle.className = "ttv-chat-resize-handle";
      resizeHandle.setAttribute("aria-hidden", "true");
      this.chat.appendChild(resizeHandle);

      dragHandle.addEventListener("pointerdown", (event) =>
        this.startInteraction(event, "move")
      );
      resizeHandle.addEventListener("pointerdown", (event) =>
        this.startInteraction(event, "resize")
      );
      compactBtn.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        this.setCompact(!this.compact);
      });
      dragHandle.addEventListener(
        "wheel",
        (event) => {
          if (!this.chat?.classList.contains("ttv-movable-chat")) return;
          event.preventDefault();
          this.opacity = Math.max(
            0.25,
            Math.min(1, this.opacity + (event.deltaY < 0 ? 0.05 : -0.05))
          );
          this.applyOpacity();
          this.scheduleOpacitySave();
        },
        { passive: false }
      );
    }

    applyCompactButton() {
      const btn = this.compactBtn?.isConnected
        ? this.compactBtn
        : this.chat?.querySelector(".ttv-chat-compact-btn");
      if (!btn) return;
      this.compactBtn = btn;
      if (this.lastCompactBtnState === this.compact) return;
      this.lastCompactBtnState = this.compact;
      btn.setAttribute("aria-pressed", this.compact ? "true" : "false");
      btn.title = this.compact ? "Show chat chrome" : "Chat only";
      btn.setAttribute("aria-label", btn.title);
    }

    setCompact(compact) {
      this.compact = Boolean(compact);
      this.chat?.classList.toggle("ttv-chat-compact", this.compact);
      this.applyCompactButton();
      chrome.storage.local.set({ [TWITCH_LIVE_CHAT_COMPACT_KEY]: this.compact });
      this.persistChatOnly(this.compact);
    }

    async persistChatOnly(chatOnly) {
      try {
        const stored = await chrome.storage.sync.get([
          SETTINGS_KEY,
          LEGACY_SETTINGS_KEY,
        ]);
        const current = mergeSettings(
          stored[SETTINGS_KEY] ?? stored[LEGACY_SETTINGS_KEY]
        );
        current.subsettings.twitchMovableLiveChat = {
          ...migrateMovableLiveChat(
            current.subsettings?.twitchMovableLiveChat,
            DEFAULT_TWITCH_MOVABLE_LIVE_CHAT
          ),
          chatOnly: Boolean(chatOnly),
        };
        await chrome.storage.sync.set({ [SETTINGS_KEY]: current });
      } catch {
        /* ignore storage races */
      }
    }

    startInteraction(event, mode) {
      if (!this.chat?.classList.contains("ttv-movable-chat")) return;
      event.preventDefault();
      this.activeInteractionCleanup?.();
      const start = this.chat.getBoundingClientRect();
      const bounds = this.getMoveBounds();
      const originX = event.clientX;
      const originY = event.clientY;
      const handle = event.currentTarget;
      const resizeFromLeft = mode === "resize" && this.resizeSide === "left";
      this.interacting = true;
      this.chat.classList.add("ttv-chat-interacting");
      try {
        handle.setPointerCapture(event.pointerId);
      } catch {
        /* ignore synthetic pointer events */
      }

      let dragFrame = 0;
      let latestX = originX;
      let latestY = originY;

      const applyDrag = () => {
        dragFrame = 0;
        const dx = latestX - originX;
        const dy = latestY - originY;
        if (mode === "move") {
          this.setRect(start.left + dx, start.top + dy, start.width, start.height, bounds);
          return;
        }
        if (resizeFromLeft) {
          const width = Math.max(LIVE_CHAT_MIN_WIDTH, start.width - dx);
          const left = start.left + (start.width - width);
          this.setRect(
            left,
            start.top,
            width,
            Math.max(LIVE_CHAT_MIN_HEIGHT, start.height + dy),
            bounds
          );
          return;
        }
        this.setRect(
          start.left,
          start.top,
          Math.max(LIVE_CHAT_MIN_WIDTH, start.width + dx),
          Math.max(LIVE_CHAT_MIN_HEIGHT, start.height + dy),
          bounds
        );
      };

      const onMove = (moveEvent) => {
        latestX = moveEvent.clientX;
        latestY = moveEvent.clientY;
        if (!dragFrame) dragFrame = requestAnimationFrame(applyDrag);
      };

      const cleanup = () => {
        if (dragFrame) {
          cancelAnimationFrame(dragFrame);
          dragFrame = 0;
        }
        handle.removeEventListener("pointermove", onMove);
        handle.removeEventListener("pointerup", onEnd);
        handle.removeEventListener("pointercancel", onEnd);
        this.interacting = false;
        this.activeInteractionCleanup = null;
      };

      const onEnd = () => {
        if (dragFrame) {
          cancelAnimationFrame(dragFrame);
          dragFrame = 0;
          applyDrag();
        }
        cleanup();
        this.chat?.classList.remove("ttv-chat-interacting");
        this.constrainToViewport();
        this.savePosition();
      };

      this.activeInteractionCleanup = cleanup;
      handle.addEventListener("pointermove", onMove);
      handle.addEventListener("pointerup", onEnd);
      handle.addEventListener("pointercancel", onEnd);
    }

    getMoveBounds() {
      /* Theater chat floats over the full player; use the viewport so a
         mis-measured video rect cannot collapse the minimum size. */
      return {
        left: 0,
        top: 0,
        right: window.innerWidth,
        bottom: window.innerHeight,
      };
    }

    updateResizeSide(left, width) {
      if (!this.chat) return;
      const center = left + width / 2;
      const onRight = center >= window.innerWidth / 2;
      const nextSide = onRight ? "left" : "right";
      if (this.resizeSide !== nextSide) {
        this.resizeSide = nextSide;
        this.chat.classList.toggle("ttv-chat-resize-left", onRight);
      }
    }

    applyOpacity() {
      if (!this.chat) return;
      if (this.lastAppliedOpacity === this.opacity && this.hasInlinePosition) return;
      this.lastAppliedOpacity = this.opacity;
      this.hasInlinePosition = true;
      this.chat.style.setProperty(
        "--ttv-chat-rest-opacity",
        String(this.opacity),
        "important"
      );
      this.chat.style.setProperty(
        "--ttv-chat-rest-opacity-pct",
        `${Math.round(this.opacity * 100)}%`,
        "important"
      );
      this.chat.style.removeProperty("opacity");
    }

    setRect(left, top, width, height, bounds = this.getMoveBounds()) {
      if (!this.chat) return null;
      const minWidth = Math.min(LIVE_CHAT_MIN_WIDTH, window.innerWidth);
      const minHeight = Math.min(LIVE_CHAT_MIN_HEIGHT, window.innerHeight);
      const maxWidth = Math.max(minWidth, bounds.right - bounds.left);
      const maxHeight = Math.max(minHeight, bounds.bottom - bounds.top);
      const clampedWidth = Math.round(Math.min(maxWidth, Math.max(minWidth, width)));
      const clampedHeight = Math.round(Math.min(maxHeight, Math.max(minHeight, height)));
      const clampedLeft = Math.round(
        Math.min(Math.max(left, bounds.left), bounds.right - clampedWidth)
      );
      const clampedTop = Math.round(
        Math.min(Math.max(top, bounds.top), bounds.bottom - clampedHeight)
      );
      const prev = this.lastAppliedRect;
      if (
        !prev ||
        prev.left !== clampedLeft ||
        prev.top !== clampedTop ||
        prev.width !== clampedWidth ||
        prev.height !== clampedHeight ||
        prev.minWidth !== minWidth ||
        prev.minHeight !== minHeight
      ) {
        this.hasInlinePosition = true;
        this.lastAppliedRect = {
          left: clampedLeft,
          top: clampedTop,
          width: clampedWidth,
          height: clampedHeight,
          minWidth,
          minHeight,
        };
        this.chat.style.setProperty("left", `${clampedLeft}px`, "important");
        this.chat.style.setProperty("top", `${clampedTop}px`, "important");
        this.chat.style.setProperty("right", "auto", "important");
        this.chat.style.setProperty("width", `${clampedWidth}px`, "important");
        this.chat.style.setProperty("height", `${clampedHeight}px`, "important");
        this.chat.style.setProperty("min-width", `${minWidth}px`, "important");
        this.chat.style.setProperty("min-height", `${minHeight}px`, "important");
      }
      this.updateResizeSide(clampedLeft, clampedWidth);
      return this.lastAppliedRect;
    }

    applyPosition() {
      if (!this.chat) return;
      const bounds = this.getMoveBounds();
      const minWidth = Math.min(LIVE_CHAT_MIN_WIDTH, window.innerWidth);
      const minHeight = Math.min(LIVE_CHAT_MIN_HEIGHT, window.innerHeight);
      const fallback = {
        left: Math.max(bounds.left, bounds.right - 420),
        top: Math.max(bounds.top, Math.min(bounds.top + 20, bounds.bottom - minHeight)),
        width: Math.max(minWidth, Math.min(400, bounds.right - bounds.left)),
        height: Math.max(minHeight, Math.min(620, bounds.bottom - bounds.top - 20)),
      };
      const position = { ...fallback, ...(this.position || {}) };
      const applied = this.setRect(
        position.left,
        position.top,
        position.width,
        position.height,
        bounds
      );
      this.applyOpacity();
      if (
        applied &&
        (!this.position ||
          Math.round(this.position.top) !== applied.top ||
          Math.round(this.position.left) !== applied.left ||
          Math.round(this.position.width) !== applied.width ||
          Math.round(this.position.height) !== applied.height)
      ) {
        this.savePosition(applied);
      }
    }

    constrainToViewport() {
      if (!this.chat?.classList.contains("ttv-movable-chat")) return;
      const rect = this.lastAppliedRect || this.chat.getBoundingClientRect();
      this.setRect(rect.left, rect.top, rect.width, rect.height);
    }

    savePosition(rect = null) {
      if (!this.chat) return;
      const source = rect || this.lastAppliedRect || this.chat.getBoundingClientRect();
      this.position = {
        left: Math.round(source.left),
        top: Math.round(source.top),
        width: Math.round(source.width),
        height: Math.round(source.height),
      };
      chrome.storage.local.set({
        [TWITCH_LIVE_CHAT_POSITION_KEY]: this.position,
        [TWITCH_LIVE_CHAT_OPACITY_KEY]: this.opacity,
        [TWITCH_LIVE_CHAT_COMPACT_KEY]: this.compact,
      });
    }

    clearPosition() {
      if (!this.chat || !this.hasInlinePosition) return;
      this.hasInlinePosition = false;
      this.lastAppliedRect = null;
      this.lastAppliedOpacity = null;
      for (const property of [
        "left",
        "right",
        "top",
        "width",
        "height",
        "min-width",
        "min-height",
        "opacity",
        "position",
        "--ttv-chat-rest-opacity",
        "--ttv-chat-rest-opacity-pct",
      ]) {
        this.chat.style.removeProperty(property);
      }
    }

    detachChat() {
      if (!this.chat) return;
      this.activeInteractionCleanup?.();
      this.chat.classList.remove(
        "ttv-movable-chat",
        "ttv-chat-interacting",
        "ttv-chat-compact",
        "ttv-chat-bg-soft",
        "ttv-chat-bg-translucent",
        "ttv-chat-resize-left"
      );
      this.clearPosition();
      this.chat.querySelector(".ttv-chat-toolbar")?.remove();
      this.chat.querySelector(".ttv-chat-resize-handle")?.remove();
      this.chat.querySelector(".ttv-chat-drag-handle")?.remove();
      this.chat.querySelector(".ttv-chat-compact-btn")?.remove();
      this.chat = null;
      this.resizeSide = "right";
      this.compactBtn = null;
      this.lastCompactBtnState = null;
      this.inTheater = false;
    }

    destroy() {
      this.stopListening();
      this.detachChat();
      document.body?.classList.remove("ttv-movable-chat-on");
      (this.styleEl || document.getElementById(TWITCH_MOVABLE_CHAT_STYLE_ID))?.remove();
      this.styleEl = null;
    }
  }

  const movableTwitchLiveChat = CURRENT_SITE_ID === "twitch" ? new MovableTwitchLiveChat() : null;

  const FULLSCREEN_TRANSITION_MS = 230;
  const FULLSCREEN_TRANSITION_EASING = "cubic-bezier(0.22, 1, 0.36, 1)";
  const FULLSCREEN_SCALE_CLASS = "ytm-fs-scaling";
  /* Chromium's UA stylesheet pins the fullscreen element to `transform: none`,
     and a UA !important declaration outranks inline styles, author !important,
     and Web Animations alike. Entering fullscreen therefore has to scale a
     descendant; leaving it animates the player, which is no longer the
     fullscreen element by the time the event fires. */
  const FULLSCREEN_SCALE_TARGETS = [
    ".html5-video-container",
    "video.html5-main-video",
    "video",
  ];
  function copyBox(rect) {
    return {
      left: rect.left,
      top: rect.top,
      width: rect.width,
      height: rect.height,
    };
  }

  function isUsableBox(box) {
    return Boolean(box && box.width >= 64 && box.height >= 64);
  }

  function boxesAreClose(a, b) {
    if (!a || !b) return false;
    return (
      Math.abs(a.left - b.left) < 8 &&
      Math.abs(a.top - b.top) < 8 &&
      Math.abs(a.width - b.width) < 8 &&
      Math.abs(a.height - b.height) < 8
    );
  }

  function invertBoxTransform(fromBox, toBox) {
    const sx = fromBox.width / toBox.width;
    const sy = fromBox.height / toBox.height;
    if (!Number.isFinite(sx) || !Number.isFinite(sy) || sx <= 0 || sy <= 0) {
      return null;
    }
    const tx = fromBox.left - toBox.left;
    const ty = fromBox.top - toBox.top;
    return `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) scale(${sx.toFixed(5)}, ${sy.toFixed(5)})`;
  }

  function prefersReducedMotion() {
    return Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches);
  }

  function getWatchPlayer(allowFallbackScan = true) {
    const flexy = getWatchFlexy();
    const byId = document.getElementById("movie_player");
    if (flexy && !flexy.hasAttribute("hidden")) {
      if (byId && flexy.contains(byId)) return byId;
      return flexy.querySelector(".html5-video-player");
    }
    if (byId && (!flexy || !flexy.contains(byId))) {
      return byId;
    }
    if (!allowFallbackScan) return null;
    return document.querySelector(".html5-video-player");
  }

  function getFullscreenScaleTarget(player) {
    for (const selector of FULLSCREEN_SCALE_TARGETS) {
      const target = player.querySelector(selector);
      if (target) return target;
    }
    return null;
  }

  function getNativeFullscreenPlayer() {
    const fs = document.fullscreenElement || document.webkitFullscreenElement;
    if (!fs || fs === document.documentElement || fs === document.body) {
      return null;
    }
    if (fs.id === "movie_player" || fs.classList?.contains("html5-video-player")) {
      return fs;
    }
    return (
      fs.closest?.("#movie_player, .html5-video-player") ||
      fs.querySelector?.("#movie_player, .html5-video-player")
    );
  }

  class FullscreenTransition {
    constructor() {
      this.enabled = false;
      this.listening = false;
      this.inPlayerFullscreen = false;
      this.fromRect = null;
      this.fromRectDirty = true;
      this.sampledPlayer = null;
      this.lastSampleScrollX = 0;
      this.lastSampleScrollY = 0;
      this.lastSampleW = 0;
      this.lastSampleH = 0;
      this.fullscreenRect = null;
      this.animation = null;
      this.finishTimer = 0;
      this.transitionFrame = 0;
      this.resizeFrame = 0;
      this.animatingPlayer = null;
      this.animatingTarget = null;
      this.onFullscreenChange = () => this.sync();
      this.onWatchStateChange = () => {
        const flexy = getWatchFlexy();
        const theater = Boolean(flexy?.hasAttribute("theater"));
        if (this.watchPage === flexy && this.theater === theater) return;
        if (this.watchPage !== flexy) {
          this.fromRect = null;
          this.sampledPlayer = null;
        }
        this.watchPage = flexy;
        this.theater = theater;
        this.fromRectDirty = true;
        if (flexy && !this.inPlayerFullscreen) this.sampleFromRect();
      };
      this.onPointerDown = (event) => this.onSamplePointer(event);
      this.onKeyDown = (event) => this.onSampleKey(event);
      this.onResize = () => this.queueViewportChange();
    }

    setEnabled(enabled) {
      if (enabled === this.enabled) return;
      this.enabled = enabled;
      if (!enabled) {
        this.stopListening();
        this.finishAnimation();
        this.inPlayerFullscreen = false;
        this.fromRect = null;
        this.fromRectDirty = true;
        this.sampledPlayer = null;
        this.watchPage = null;
        this.fullscreenRect = null;
        return;
      }
      this.startListening();
      this.onWatchStateChange();
      this.sync();
    }

    startListening() {
      if (this.listening) return;
      this.listening = true;
      document.addEventListener("fullscreenchange", this.onFullscreenChange);
      addWatchStateListener(this.onWatchStateChange);
      document.addEventListener("pointerdown", this.onPointerDown, { capture: true, passive: true });
      document.addEventListener("keydown", this.onKeyDown, { capture: true, passive: true });
      window.addEventListener("resize", this.onResize, { passive: true });
    }

    stopListening() {
      if (!this.listening) return;
      this.listening = false;
      document.removeEventListener("fullscreenchange", this.onFullscreenChange);
      removeWatchStateListener(this.onWatchStateChange);
      document.removeEventListener("pointerdown", this.onPointerDown, true);
      document.removeEventListener("keydown", this.onKeyDown, true);
      window.removeEventListener("resize", this.onResize);
      if (this.resizeFrame) {
        cancelAnimationFrame(this.resizeFrame);
        this.resizeFrame = 0;
      }
      if (this.transitionFrame) {
        cancelAnimationFrame(this.transitionFrame);
        this.transitionFrame = 0;
      }
    }

    onSamplePointer(event) {
      if (!this.enabled || this.inPlayerFullscreen || this.animation) return;
      if (typeof event.button === "number" && event.button !== 0) return;
      const target = event.target;
      const targetEl = target?.nodeType === 1 ? target : target?.parentElement;
      const button = targetEl?.closest?.(".ytp-fullscreen-button");
      if (!button && !this.sampledPlayer && !targetEl?.closest?.(".html5-video-player")) return;
      const player = this.sampledPlayer?.isConnected ? this.sampledPlayer : getWatchPlayer(false);
      if (!player || (!button && !player.contains(target))) return;
      this.sampleFromRect(player, { force: Boolean(button) || event.detail >= 2 });
    }

    onSampleKey(event) {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const key = event.key;
      const activateButton = (key === "Enter" || key === " ") &&
        event.target?.closest?.(".ytp-fullscreen-button");
      if ((activateButton || key === "f" || key === "F") && !event.repeat && !event.target?.isContentEditable &&
          !event.target?.closest?.('input, textarea, [role="textbox"]')) {
        this.sampleFromRect(null, { force: true });
      }
    }

    queueViewportChange() {
      if (this.resizeFrame) return;
      this.resizeFrame = requestAnimationFrame(() => {
        this.resizeFrame = 0;
        this.onViewportChange();
      });
    }

    onViewportChange() {
      this.fromRectDirty = true;
      if (this.inPlayerFullscreen) {
        const player = getNativeFullscreenPlayer() || getWatchPlayer();
        if (!player) return;
        const box = copyBox(player.getBoundingClientRect());
        if (isUsableBox(box)) this.fullscreenRect = box;
        return;
      }
    }

    sampleFromRect(playerArg = null, { force = false } = {}) {
      if (!this.enabled || this.inPlayerFullscreen || this.animation || document.fullscreenElement) return;
      const player = playerArg || getWatchPlayer(force);
      if (!player) return;
      const sx = window.scrollX || 0;
      const sy = window.scrollY || 0;
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (
        !force &&
        !this.fromRectDirty &&
        this.fromRect &&
        this.sampledPlayer === player &&
        sx === this.lastSampleScrollX &&
        sy === this.lastSampleScrollY &&
        w === this.lastSampleW &&
        h === this.lastSampleH
      ) {
        return;
      }
      const box = copyBox(player.getBoundingClientRect());
      if (isUsableBox(box)) {
        this.fromRect = box;
        this.fromRectDirty = false;
        this.sampledPlayer = player;
        this.lastSampleScrollX = sx;
        this.lastSampleScrollY = sy;
        this.lastSampleW = w;
        this.lastSampleH = h;
      }
    }

    fallbackFromBox(toBox) {
      return {
        left: toBox.left + toBox.width * 0.06,
        top: toBox.top + toBox.height * 0.06,
        width: toBox.width * 0.88,
        height: toBox.height * 0.88,
      };
    }

    animate(player, target, fromTransform, toTransform, exiting) {
      if (typeof target.animate !== "function") return;
      this.animatingPlayer = player;
      this.animatingTarget = target;
      player.classList.toggle("ytm-fs-exiting", Boolean(exiting));
      setRootState("chromods-fs-exiting", Boolean(exiting));
      player.classList.add("ytm-fs-animating");
      if (target !== player) target.classList.add(FULLSCREEN_SCALE_CLASS);

      const animation = target.animate(
        [
          { transform: fromTransform },
          { transform: toTransform },
        ],
        {
          duration: FULLSCREEN_TRANSITION_MS,
          easing: FULLSCREEN_TRANSITION_EASING,
          fill: "both",
        }
      );
      this.animation = animation;
      const done = () => {
        if (this.animation !== animation) return;
        this.finishAnimation();
      };
      animation.finished.then(done, done);
      this.finishTimer = setTimeout(done, FULLSCREEN_TRANSITION_MS + 80);
    }

    finishAnimation() {
      if (this.transitionFrame) {
        cancelAnimationFrame(this.transitionFrame);
        this.transitionFrame = 0;
      }
      if (this.finishTimer) {
        clearTimeout(this.finishTimer);
        this.finishTimer = 0;
      }
      if (this.animation) {
        try {
          this.animation.cancel();
        } catch {
          /* already finished */
        }
        this.animation = null;
      }
      const player = this.animatingPlayer;
      const target = this.animatingTarget;
      this.animatingPlayer = null;
      this.animatingTarget = null;
      if (target && target !== player) {
        target.classList.remove(FULLSCREEN_SCALE_CLASS);
      }
      if (!player) return;
      player.classList.remove("ytm-fs-animating", "ytm-fs-exiting");
      setRootState("chromods-fs-exiting", false);
      this.fromRectDirty = true;
    }

    playEnter(retries = 0) {
      const player = getNativeFullscreenPlayer() || getWatchPlayer();
      if (!player || !this.inPlayerFullscreen) return;

      const playerBox = document.fullscreenElement === player
        ? { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight }
        : copyBox(player.getBoundingClientRect());
      if (isUsableBox(playerBox)) this.fullscreenRect = playerBox;

      /* Scaling the fullscreen element itself is a no-op, so without an inner
         box to scale there is nothing to animate — and hiding the player chrome
         for a transition that cannot run would only swallow clicks. */
      const target = getFullscreenScaleTarget(player);
      if (!target || !isUsableBox(playerBox)) {
        if (retries >= 8) return;
        if (this.transitionFrame) cancelAnimationFrame(this.transitionFrame);
        this.transitionFrame = requestAnimationFrame(() => {
          this.transitionFrame = 0;
          if (this.enabled && this.inPlayerFullscreen) this.playEnter(retries + 1);
        });
        return;
      }

      /* YouTube's .html5-video-container is a zero-height wrapper pinned to the
         player's top-left corner. A transform on it still scales the video
         inside, and its origin is the player's origin, so the player's box is
         the reference. An inner box with a size of its own — a letterboxed
         video, say — is measured on its own terms. */
      const targetBox = target.classList.contains("html5-video-container")
        ? playerBox : copyBox(target.getBoundingClientRect());
      const toBox = isUsableBox(targetBox) ? targetBox : playerBox;

      const fromBox = isUsableBox(this.fromRect) ? this.fromRect : this.fallbackFromBox(toBox);
      if (boxesAreClose(fromBox, toBox)) return;

      const invert = invertBoxTransform(fromBox, toBox);
      if (!invert) return;
      this.animate(player, target, invert, "none", false);
    }

    playExit() {
      const player = getWatchPlayer();
      if (!player) return;

      const toBox = copyBox(player.getBoundingClientRect());
      const fromBox = isUsableBox(this.fullscreenRect)
        ? this.fullscreenRect
        : {
            left: 0,
            top: 0,
            width: window.innerWidth,
            height: window.innerHeight,
          };
      if (!isUsableBox(toBox) || boxesAreClose(fromBox, toBox)) {
        this.fromRectDirty = true;
        return;
      }

      // A transform already creates a stacking context. Keep the player in
      // flow so YouTube can size it once and retain its own inline styles.
      const invert = invertBoxTransform(fromBox, toBox);
      if (!invert) return;
      this.animate(player, player, invert, "none", true);
    }

    sync() {
      if (!this.enabled) return;
      const playerFs = Boolean(getNativeFullscreenPlayer());
      if (playerFs === this.inPlayerFullscreen) {
        return;
      }
      // Cancel a fast reversal before measuring the untransformed player.
      this.finishAnimation();
      this.inPlayerFullscreen = playerFs;
      if (prefersReducedMotion() || document.hidden) {
        this.fullscreenRect = null;
        return;
      }
      if (playerFs) {
        this.playEnter();
      } else {
        // Let the site size the video using its normal box before we scale it.
        this.transitionFrame = requestAnimationFrame(() => {
          this.transitionFrame = 0;
          if (this.enabled && !this.inPlayerFullscreen) this.playExit();
        });
      }
    }
  }

  const fullscreenTransition = CURRENT_SITE_ID === "youtube" ? new FullscreenTransition() : null;

  const THEATER_COMMENTS_WIDTH_KEY = "chroModsTheaterCommentsWidth";
  const LEGACY_THEATER_COMMENTS_WIDTH_KEY = "youtubeThemingTheaterCommentsWidth";
  const THEATER_COMMENTS_MIN_WIDTH = 300;
  const THEATER_COMMENTS_MAX_WIDTH = 720;

  class TheaterHoverComments {
    constructor() {
      this.enabled = false;
      this.loaded = false;
      this.commentsSide = "left";
      this.widths = { left: null, right: null };
      this.comments = null;
      this.watchFlexy = null;
      this.handle = null;
      this.listening = false;
      this.lastAppliedWidth = null;
      this.lastSide = null;
      this.activeResizeCleanup = null;
      this.onWatchStateChange = () => this.sync();
    }

    async setEnabled(enabled, options = {}) {
      const nextSide = options.commentsSide === "right" ? "right" : "left";
      const sideChanged = nextSide !== this.commentsSide;

      if (enabled === this.enabled && !sideChanged) {
        return;
      }

      this.commentsSide = nextSide;

      if (!enabled) {
        this.enabled = false;
        this.destroy();
        return;
      }

      const wasEnabled = this.enabled;
      this.enabled = true;
      if (!this.loaded) {
        const stored = await chrome.storage.local.get([
          THEATER_COMMENTS_WIDTH_KEY,
          LEGACY_THEATER_COMMENTS_WIDTH_KEY,
        ]);
        if (!this.enabled) return;
        this.loaded = true;
        this.widths = {
          left: null,
          right: null,
          ...(stored[LEGACY_THEATER_COMMENTS_WIDTH_KEY] || {}),
          ...(stored[THEATER_COMMENTS_WIDTH_KEY] || {}),
        };
      }
      if (!wasEnabled) this.startListening();
      this.sync();
    }

    startListening() {
      if (this.listening) return;
      this.listening = true;
      addWatchStateListener(this.onWatchStateChange);
    }

    stopListening() {
      if (!this.listening) return;
      this.listening = false;
      removeWatchStateListener(this.onWatchStateChange);
    }

    getStoredWidth() {
      const stored = this.widths[this.commentsSide];
      if (!Number.isFinite(stored)) return null;
      return this.clampWidth(stored);
    }

    clampWidth(width) {
      const maxByViewport = Math.max(
        THEATER_COMMENTS_MIN_WIDTH,
        window.innerWidth - 64
      );
      return Math.round(
        Math.min(
          THEATER_COMMENTS_MAX_WIDTH,
          maxByViewport,
          Math.max(THEATER_COMMENTS_MIN_WIDTH, width)
        )
      );
    }

    applyWidth(width) {
      if (!this.watchFlexy || !Number.isFinite(width)) return;
      const clamped = this.clampWidth(width);
      this.widths[this.commentsSide] = clamped;
      if (this.lastAppliedWidth === clamped) return;
      this.lastAppliedWidth = clamped;
      this.watchFlexy.style.setProperty(
        "--ytm-comments-panel-width",
        `${clamped}px`
      );
      if (this.comments) {
        this.comments.style.setProperty("width", `${clamped}px`, "important");
      }
    }

    clearWidth() {
      if (this.lastAppliedWidth === null) return;
      this.lastAppliedWidth = null;
      this.watchFlexy?.style.removeProperty("--ytm-comments-panel-width");
      this.comments?.style.removeProperty("width");
    }

    saveWidth() {
      chrome.storage.local.set({
        [THEATER_COMMENTS_WIDTH_KEY]: this.widths,
      });
    }

    getHandleMount() {
      if (!this.comments) return null;
      const root = this.comments.shadowRoot;
      if (root) {
        this.injectShadowHandleStyles(root);
        const container =
          root.querySelector("#header")?.parentElement ||
          root.querySelector("#contents")?.parentElement ||
          root.querySelector("#container") ||
          root.firstElementChild;
        return container || root;
      }
      return this.comments;
    }

    injectShadowHandleStyles(root) {
      if (root.querySelector("#ytm-comments-handle-style")) return;
      const style = document.createElement("style");
      style.id = "ytm-comments-handle-style";
      style.textContent = `
        .ytm-comments-resize-handle {
          position: absolute;
          top: 50%;
          z-index: 5;
          width: 4px;
          height: 44px;
          margin: 0;
          padding: 0;
          border: 0;
          border-radius: 2px;
          background: rgba(255, 255, 255, 0.22);
          transform: translateY(-50%);
          cursor: ew-resize;
          touch-action: none;
          opacity: 0;
          visibility: hidden;
          pointer-events: none;
        }
        :host(.ytm-comments-side-left) .ytm-comments-resize-handle {
          right: 10px;
          left: auto;
        }
        :host(.ytm-comments-side-right) .ytm-comments-resize-handle {
          left: 10px;
          right: auto;
        }
        :host(:hover) .ytm-comments-resize-handle,
        :host(.ytm-comments-interacting) .ytm-comments-resize-handle {
          opacity: 1;
          visibility: visible;
          pointer-events: auto;
        }
        .ytm-comments-resize-handle:hover,
        .ytm-comments-resize-handle.ytm-comments-resize-active {
          background: rgba(255, 255, 255, 0.42);
        }
      `;
      root.appendChild(style);
    }

    ensureHandle() {
      if (this.handle?.isConnected) return;
      const mount = this.getHandleMount();
      if (!mount) return;

      if (this.handle?.parentElement === mount) return;

      this.handle?.remove();
      this.handle = document.createElement("div");
      this.handle.className = "ytm-comments-resize-handle";
      this.handle.setAttribute("aria-hidden", "true");
      this.handle.addEventListener("pointerdown", (event) => this.startResize(event));
      mount.appendChild(this.handle);
    }

    removeHandle() {
      this.handle?.remove();
      this.handle = null;
      this.comments?.shadowRoot?.querySelector("#ytm-comments-handle-style")?.remove();
    }

    startResize(event) {
      if (!this.comments || !this.watchFlexy || !this.handle) return;
      event.preventDefault();
      event.stopPropagation();
      this.activeResizeCleanup?.();

      const startWidth =
        this.comments.getBoundingClientRect().width || this.getStoredWidth() || 360;
      const originX = event.clientX;
      const handle = event.currentTarget;
      const side = this.commentsSide;

      this.comments.classList.add("ytm-comments-interacting");
      this.handle.classList.add("ytm-comments-resize-active");
      try {
        handle.setPointerCapture(event.pointerId);
      } catch {
        /* ignore synthetic pointer events */
      }

      let dragFrame = 0;
      let latestX = originX;
      const applyDrag = () => {
        dragFrame = 0;
        const dx = latestX - originX;
        const nextWidth = side === "left" ? startWidth + dx : startWidth - dx;
        this.applyWidth(nextWidth);
      };

      const onMove = (moveEvent) => {
        latestX = moveEvent.clientX;
        if (!dragFrame) dragFrame = requestAnimationFrame(applyDrag);
      };

      const cleanup = () => {
        if (dragFrame) {
          cancelAnimationFrame(dragFrame);
          dragFrame = 0;
        }
        handle.removeEventListener("pointermove", onMove);
        handle.removeEventListener("pointerup", onEnd);
        handle.removeEventListener("pointercancel", onEnd);
        this.activeResizeCleanup = null;
      };

      const onEnd = () => {
        if (dragFrame) {
          cancelAnimationFrame(dragFrame);
          dragFrame = 0;
          applyDrag();
        }
        cleanup();
        this.comments?.classList.remove("ytm-comments-interacting");
        this.handle?.classList.remove("ytm-comments-resize-active");
        this.saveWidth();
      };

      this.activeResizeCleanup = cleanup;
      handle.addEventListener("pointermove", onMove);
      handle.addEventListener("pointerup", onEnd);
      handle.addEventListener("pointercancel", onEnd);
    }

    detachComments() {
      if (!this.comments) return;
      this.activeResizeCleanup?.();
      this.comments.classList.remove(
        "ytm-theater-comments-resizable",
        "ytm-comments-interacting",
        "ytm-comments-side-left",
        "ytm-comments-side-right"
      );
      this.removeHandle();
      this.comments = null;
      this.lastSide = null;
    }

    sync() {
      if (!this.enabled) return;

      const flexy = getWatchFlexy();
      const watchFlexy =
        flexy && flexy.hasAttribute("theater") && !flexy.hasAttribute("fullscreen")
          ? flexy
          : null;

      if (!watchFlexy) {
        if (!this.watchFlexy && !this.comments) return;
        this.clearWidth();
        this.detachComments();
        this.watchFlexy = null;
        return;
      }

      const comments =
        this.comments?.isConnected && watchFlexy.contains(this.comments)
          ? this.comments
          : watchFlexy.querySelector("ytd-comments");
      if (!comments) return;

      const commentsChanged = this.comments !== comments;
      if (commentsChanged) {
        this.detachComments();
        this.comments = comments;
      }

      this.watchFlexy = watchFlexy;
      if (commentsChanged || this.lastSide !== this.commentsSide) {
        this.lastSide = this.commentsSide;
        this.comments.classList.add("ytm-theater-comments-resizable");
        this.comments.classList.toggle("ytm-comments-side-left", this.commentsSide === "left");
        this.comments.classList.toggle("ytm-comments-side-right", this.commentsSide === "right");
      }
      this.ensureHandle();

      const storedWidth = this.getStoredWidth();
      if (storedWidth) {
        this.applyWidth(storedWidth);
      } else {
        this.clearWidth();
      }
    }

    destroy() {
      this.stopListening();
      this.clearWidth();
      this.detachComments();
      this.watchFlexy = null;
    }
  }

  const theaterHoverComments = CURRENT_SITE_ID === "youtube" ? new TheaterHoverComments() : null;

  const YTM_QUEUE_WIDTH_KEY = "chroModsYtmQueueWidth";
  const YTM_QUEUE_COLLAPSED_KEY = "chroModsYtmQueueCollapsed";
  const YTM_QUEUE_DEFAULT_WIDTH = 360;
  const YTM_QUEUE_MIN_WIDTH = 260;
  const YTM_QUEUE_MAX_WIDTH = 560;
  const YTM_QUEUE_MAX_VIEWPORT_SHARE = 0.45;
  const YTM_QUEUE_KEY_STEP = 16;
  /* Narrower than this and the page behind the rail stops being usable, which
     is the whole reason the rail can tuck itself away. */
  const YTM_QUEUE_MIN_CONTENT_WIDTH = 560;
  const YTM_QUEUE_DOCKED_CLASS = "ytm-queue-docked";
  const YTM_QUEUE_COLLAPSED_CLASS = "ytm-queue-collapsed";
  const YTM_QUEUE_RESIZING_CLASS = "ytm-queue-resizing";
  const YTM_QUEUE_ANIMATED_CLASS = "ytm-queue-animated";
  const YTM_QUEUE_WIDTH_VAR = "--chromods-ytm-queue-width";
  /* The layout reflects `player-visible` while anything is queued and
     `player-page-open` only while the full player is up. */
  const YTM_QUEUE_ATTRIBUTES = ["player-visible", "player-page-open", "player-ui-state"];
  /* The layout is built well after document_start, and a page that loads with a
     queue already restored never changes an attribute for the observer to see,
     so re-check a few times while the app settles. */
  const YTM_QUEUE_SETTLE_DELAYS = [0, 300, 900, 2000];
  const YTM_QUEUE_CHEVRON =
    '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10.5 3.5 5.5 8l5 4.5"/></svg>';

  /* Docks YouTube Music's queue as a resizable right-hand rail.
     The width and collapsed state are the user's, so they live in storage and
     follow them across tabs; the auto-collapse is the window's business and is
     recomputed from the viewport every time it changes. */
  class StickyQueue {
    constructor() {
      this.enabled = false;
      this.loaded = false;
      this.autoCompact = true;
      this.width = YTM_QUEUE_DEFAULT_WIDTH;
      this.userCollapsed = false;
      this.autoCollapsed = false;
      this.docked = false;
      this.handle = null;
      this.toggle = null;
      this.layoutEl = null;
      this.guideEl = null;
      this.sidePanelEl = null;
      this.activeGuideWidth = null;
      this.lastAppliedWidth = null;
      this.lastAppliedCollapsed = null;
      this.lastHandleWidth = null;
      this.lastToggleCollapsed = null;
      this.attributeObserver = null;
      this.listening = false;
      this.resizeFrame = 0;
      this.settleTimers = [];
      this.animateFrame = 0;
      this.activeResizeCleanup = null;
      this.onViewportChange = () => this.queueSync();
      this.onNavigate = () => this.scheduleSettle();
      this.onDomReady = () => this.scheduleSettle();
      this.onStorageChange = (changes, area) => this.applyStoredChanges(changes, area);
    }

    async setEnabled(enabled, options = {}) {
      const autoCompact = options.autoCompact !== false;
      const autoCompactChanged = autoCompact !== this.autoCompact;
      this.autoCompact = autoCompact;

      if (!enabled) {
        if (this.enabled) this.destroy();
        this.enabled = false;
        return;
      }

      const wasEnabled = this.enabled;
      if (wasEnabled && !autoCompactChanged) return;
      this.enabled = true;
      if (!this.loaded) await this.loadStoredState();
      if (!this.enabled) return;
      this.startListening();
      this.sync();
    }

    async loadStoredState() {
      let stored = null;
      try {
        stored = await chrome.storage.local.get([YTM_QUEUE_WIDTH_KEY, YTM_QUEUE_COLLAPSED_KEY]);
      } catch {
        /* first run, or storage is unavailable: the defaults are fine */
      }
      this.loaded = true;
      const width = Number(stored?.[YTM_QUEUE_WIDTH_KEY]);
      if (Number.isFinite(width)) this.width = width;
      this.userCollapsed = stored?.[YTM_QUEUE_COLLAPSED_KEY] === true;
    }

    startListening() {
      if (this.listening) return;
      this.listening = true;
      /* The layout element is built after document_start, so watch the tree for
         the attributes rather than waiting for the element itself. */
      this.attributeObserver = new MutationObserver((mutations) => {
        for (let i = 0; i < mutations.length; i++) {
          if (mutations[i].target?.tagName?.toUpperCase() === "YTMUSIC-APP-LAYOUT") {
            this.sync();
            return;
          }
        }
      });
      this.attributeObserver.observe(document.documentElement, {
        attributes: true,
        subtree: true,
        attributeFilter: YTM_QUEUE_ATTRIBUTES,
      });
      window.addEventListener("resize", this.onViewportChange, { passive: true });
      window.addEventListener("yt-navigate-finish", this.onNavigate);
      chrome.storage.onChanged.addListener(this.onStorageChange);
      this.scheduleSettle();
    }

    stopListening() {
      if (!this.listening) return;
      this.listening = false;
      this.attributeObserver?.disconnect();
      this.attributeObserver = null;
      window.removeEventListener("resize", this.onViewportChange);
      window.removeEventListener("yt-navigate-finish", this.onNavigate);
      document.removeEventListener("DOMContentLoaded", this.onDomReady);
      chrome.storage.onChanged.removeListener(this.onStorageChange);
      this.clearSettleTimers();
      if (this.resizeFrame) {
        cancelAnimationFrame(this.resizeFrame);
        this.resizeFrame = 0;
      }
      this.layoutEl = null;
      this.guideEl = null;
      this.sidePanelEl = null;
    }

    clearSettleTimers() {
      for (const timer of this.settleTimers) clearTimeout(timer);
      this.settleTimers = [];
    }

    /* The layout is built long after document_start, and a page that opens with
       a queue already restored never changes one of the watched attributes, so
       the observer alone would never fire. Re-check while the app settles. */
    scheduleSettle() {
      this.clearSettleTimers();
      this.settleTimers = YTM_QUEUE_SETTLE_DELAYS.map((delay) =>
        setTimeout(() => this.sync(), delay)
      );
      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", this.onDomReady, { once: true });
      }
    }

    /* Another tab moved the handle or hid the rail. */
    applyStoredChanges(changes, area) {
      if (area !== "local" || !this.enabled) return;
      let changed = false;
      const width = Number(changes[YTM_QUEUE_WIDTH_KEY]?.newValue);
      if (Number.isFinite(width) && width !== this.width) {
        this.width = width;
        changed = true;
      }
      if (YTM_QUEUE_COLLAPSED_KEY in changes) {
        const collapsed = changes[YTM_QUEUE_COLLAPSED_KEY].newValue === true;
        if (collapsed !== this.userCollapsed) {
          this.userCollapsed = collapsed;
          changed = true;
        }
      }
      if (changed) this.sync();
    }

    queueSync() {
      if (this.resizeFrame) return;
      this.resizeFrame = requestAnimationFrame(() => {
        this.resizeFrame = 0;
        this.sync();
      });
    }

    getLayout() {
      if (this.layoutEl?.isConnected) return this.layoutEl;
      this.layoutEl = document.querySelector("ytmusic-app-layout");
      return this.layoutEl;
    }

    /* The rail only makes sense with a queue to show and the full player away. */
    shouldDock() {
      const layout = this.getLayout();
      if (!layout) return false;
      if (!layout.hasAttribute("player-visible")) return false;
      if (layout.hasAttribute("player-page-open")) return false;
      if (layout.getAttribute("player-ui-state") === "FULLSCREEN") return false;
      if (this.sidePanelEl?.isConnected) return true;
      this.sidePanelEl = document.querySelector("#player-page #side-panel");
      return Boolean(this.sidePanelEl);
    }

    /* The width the user asked for, which is what gets remembered. Its bounds
       are the mod's own, not the window's, so a stint in a narrow window does
       not quietly forget how wide they like the rail. */
    normalizeWidth(width) {
      const wanted = Number.isFinite(width) ? width : YTM_QUEUE_DEFAULT_WIDTH;
      return Math.round(Math.min(YTM_QUEUE_MAX_WIDTH, Math.max(YTM_QUEUE_MIN_WIDTH, wanted)));
    }

    /* The width the rail actually gets, once this window has had its say: a
       share of the viewport, and whatever room the page still needs beside it.
       Both floor at the minimum, so a window with no room to spare clamps here
       and then auto-collapses rather than inverting the rail. */
    clampWidth(width) {
      const ceiling = Math.max(
        YTM_QUEUE_MIN_WIDTH,
        Math.min(
          YTM_QUEUE_MAX_WIDTH,
          Math.round(window.innerWidth * YTM_QUEUE_MAX_VIEWPORT_SHARE),
          this.contentRoomBeside(YTM_QUEUE_MIN_CONTENT_WIDTH)
        )
      );
      return Math.min(ceiling, this.normalizeWidth(width));
    }

    /* The page's own overhead, which is what the rail is really competing with.
       On a narrow window the guide stops being a column and becomes an overlay
       drawer as wide as the viewport, so cap it: still counted as a reason the
       page is cramped, never allowed to dominate the sum. */
    guideWidth() {
      if (this.activeGuideWidth !== null) return this.activeGuideWidth;
      const layout = this.getLayout();
      if (!layout) return 0;
      const guide =
        this.guideEl?.isConnected && layout.contains(this.guideEl)
          ? this.guideEl
          : (this.guideEl = layout.querySelector("#guide"));
      const width = guide?.getBoundingClientRect().width ?? 0;
      return width < 8 ? 0 : Math.min(width, 320);
    }

    contentRoomBeside(width) {
      return window.innerWidth - this.guideWidth() - width;
    }

    /* Deliberately independent of the chosen width: widening the rail is the
       user asking for more of it, so it must never be what tucks it away. Only
       a window with no room for even the narrowest rail does that. */
    resolveAutoCollapsed() {
      if (!this.autoCompact) return false;
      return this.contentRoomBeside(YTM_QUEUE_MIN_WIDTH) < YTM_QUEUE_MIN_CONTENT_WIDTH;
    }

    isCollapsed() {
      return this.userCollapsed || this.autoCollapsed;
    }

    sync() {
      if (!this.enabled) return;

      const docked = this.shouldDock();
      if (!docked) {
        if (this.docked) this.undock();
        return;
      }

      const wasDocked = this.docked;
      this.docked = true;
      const hadActiveGuide = this.activeGuideWidth !== null;
      if (!hadActiveGuide) {
        this.activeGuideWidth = this.guideWidth();
      }
      let width;
      try {
        width = this.clampWidth(this.width);
        this.autoCollapsed = this.resolveAutoCollapsed();
      } finally {
        if (!hadActiveGuide) this.activeGuideWidth = null;
      }

      const collapsed = this.isCollapsed();
      const root = document.documentElement;
      if (!wasDocked || this.lastAppliedWidth !== width) {
        this.lastAppliedWidth = width;
        root.style.setProperty(YTM_QUEUE_WIDTH_VAR, `${width}px`);
      }
      if (!wasDocked) {
        root.classList.add(YTM_QUEUE_DOCKED_CLASS);
      }
      if (!wasDocked || this.lastAppliedCollapsed !== collapsed) {
        this.lastAppliedCollapsed = collapsed;
        root.classList.toggle(YTM_QUEUE_COLLAPSED_CLASS, collapsed);
      }
      this.ensureChrome();
      this.updateChrome(width);
      if (!wasDocked) this.animateAfterPaint();
    }

    /* The rail starts life parked a viewport below, so transitioning into place
       would slide it up the screen on every load. Let the docked position paint
       first, then hand the transitions over for collapses and resizes. */
    animateAfterPaint() {
      if (this.animateFrame) return;
      this.animateFrame = requestAnimationFrame(() => {
        this.animateFrame = requestAnimationFrame(() => {
          this.animateFrame = 0;
          if (this.docked) document.documentElement.classList.add(YTM_QUEUE_ANIMATED_CLASS);
        });
      });
    }

    undock() {
      this.activeResizeCleanup?.();
      this.docked = false;
      this.lastAppliedWidth = null;
      this.lastAppliedCollapsed = null;
      this.lastHandleWidth = null;
      this.lastToggleCollapsed = null;
      if (this.animateFrame) {
        cancelAnimationFrame(this.animateFrame);
        this.animateFrame = 0;
      }
      const root = document.documentElement;
      root.classList.remove(
        YTM_QUEUE_DOCKED_CLASS,
        YTM_QUEUE_COLLAPSED_CLASS,
        YTM_QUEUE_RESIZING_CLASS,
        YTM_QUEUE_ANIMATED_CLASS
      );
      root.style.removeProperty(YTM_QUEUE_WIDTH_VAR);
      this.removeChrome();
    }

    /* Both controls are fixed and live on <body>: the rail itself is Polymer's,
       and anything parked inside it would go away with it when it collapses. */
    ensureChrome() {
      const host = document.body;
      if (!host) return;

      if (!this.handle || this.handle.parentElement !== host) {
        this.handle?.remove();
        const handle = document.createElement("div");
        handle.className = "ytm-queue-handle";
        handle.setAttribute("role", "separator");
        handle.setAttribute("aria-orientation", "vertical");
        handle.setAttribute("aria-label", "Resize the queue");
        handle.setAttribute("aria-valuemin", String(YTM_QUEUE_MIN_WIDTH));
        handle.setAttribute("aria-valuemax", String(YTM_QUEUE_MAX_WIDTH));
        handle.tabIndex = 0;
        handle.addEventListener("pointerdown", (event) => this.startResize(event));
        handle.addEventListener("keydown", (event) => this.onHandleKeyDown(event));
        handle.addEventListener("dblclick", () => this.setWidth(YTM_QUEUE_DEFAULT_WIDTH, { save: true }));
        host.appendChild(handle);
        this.handle = handle;
        this.lastHandleWidth = null;
      }

      if (!this.toggle || this.toggle.parentElement !== host) {
        this.toggle?.remove();
        const toggle = document.createElement("button");
        toggle.type = "button";
        toggle.className = "ytm-queue-toggle";
        toggle.innerHTML = YTM_QUEUE_CHEVRON;
        toggle.addEventListener("click", (event) => {
          event.preventDefault();
          this.setCollapsed(!this.isCollapsed());
        });
        host.appendChild(toggle);
        this.toggle = toggle;
        this.lastToggleCollapsed = null;
      }
    }

    updateChrome(width) {
      const collapsed = this.isCollapsed();
      if (this.handle && this.lastHandleWidth !== width) {
        this.lastHandleWidth = width;
        this.handle.setAttribute("aria-valuenow", String(width));
        this.handle.setAttribute("aria-valuetext", `${width} pixels`);
      }
      if (this.toggle && this.lastToggleCollapsed !== collapsed) {
        this.lastToggleCollapsed = collapsed;
        /* Auto-collapsed is still expandable — the user gets the last word. */
        const label = collapsed ? "Show the queue" : "Hide the queue";
        this.toggle.title = label;
        this.toggle.setAttribute("aria-label", label);
        this.toggle.setAttribute("aria-expanded", collapsed ? "false" : "true");
      }
    }

    removeChrome() {
      this.handle?.remove();
      this.handle = null;
      this.toggle?.remove();
      this.toggle = null;
      this.lastHandleWidth = null;
      this.lastToggleCollapsed = null;
    }

    setWidth(width, { save = false } = {}) {
      this.width = this.normalizeWidth(width);
      const shown = this.clampWidth(this.width);
      if (this.docked) {
        if (this.lastAppliedWidth !== shown) {
          this.lastAppliedWidth = shown;
          document.documentElement.style.setProperty(YTM_QUEUE_WIDTH_VAR, `${shown}px`);
        }
        this.updateChrome(shown);
      }
      if (save) this.saveWidth();
      return shown;
    }

    saveWidth() {
      chrome.storage.local.set({ [YTM_QUEUE_WIDTH_KEY]: this.width }).catch(() => {});
    }

    setCollapsed(collapsed) {
      const next = Boolean(collapsed);
      this.userCollapsed = next;
      /* Reopening on a narrow window is an explicit ask, so honour it until the
         window changes again. */
      if (!next) this.autoCollapsed = false;
      chrome.storage.local.set({ [YTM_QUEUE_COLLAPSED_KEY]: next }).catch(() => {});
      this.sync();
    }

    onHandleKeyDown(event) {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      /* Step from the width on screen, not the remembered one, so a key press
         always moves the edge the user is looking at. */
      const from = this.clampWidth(this.width);
      let next = null;
      if (event.key === "ArrowLeft") next = from + YTM_QUEUE_KEY_STEP;
      else if (event.key === "ArrowRight") next = from - YTM_QUEUE_KEY_STEP;
      else if (event.key === "Home") next = YTM_QUEUE_DEFAULT_WIDTH;
      else return;
      event.preventDefault();
      event.stopPropagation();
      this.setWidth(next, { save: true });
    }

    startResize(event) {
      if (!this.docked || !this.handle) return;
      event.preventDefault();
      event.stopPropagation();
      this.activeResizeCleanup?.();

      const handle = event.currentTarget;
      const measuredGuide = this.guideWidth();
      this.activeGuideWidth = measuredGuide;
      const startWidth = this.clampWidth(this.width);
      const originX = event.clientX;

      document.documentElement.classList.add(YTM_QUEUE_RESIZING_CLASS);
      handle.classList.add("is-resizing");
      try {
        handle.setPointerCapture(event.pointerId);
      } catch {
        /* capture is a nicety; the listeners below still track the drag */
      }

      let dragFrame = 0;
      let latestX = originX;
      const applyDrag = () => {
        dragFrame = 0;
        /* The rail is on the right, so dragging left widens it. */
        this.setWidth(startWidth - (latestX - originX));
      };

      const onMove = (moveEvent) => {
        latestX = moveEvent.clientX;
        if (!dragFrame) dragFrame = requestAnimationFrame(applyDrag);
      };

      const cleanup = () => {
        if (dragFrame) {
          cancelAnimationFrame(dragFrame);
          dragFrame = 0;
        }
        handle.removeEventListener("pointermove", onMove);
        handle.removeEventListener("pointerup", onEnd);
        handle.removeEventListener("pointercancel", onEnd);
        this.activeGuideWidth = null;
        this.activeResizeCleanup = null;
      };

      const onEnd = () => {
        if (dragFrame) {
          cancelAnimationFrame(dragFrame);
          dragFrame = 0;
          applyDrag();
        }
        cleanup();
        document.documentElement.classList.remove(YTM_QUEUE_RESIZING_CLASS);
        handle.classList.remove("is-resizing");
        this.saveWidth();
      };

      this.activeResizeCleanup = cleanup;
      handle.addEventListener("pointermove", onMove);
      handle.addEventListener("pointerup", onEnd);
      handle.addEventListener("pointercancel", onEnd);
    }

    destroy() {
      this.stopListening();
      this.undock();
    }
  }

  const stickyQueue = CURRENT_SITE_ID === "ytmusic" ? new StickyQueue() : null;

  async function applySettings(settings) {
    const generation = ++applyGeneration;
    const merged = mergeSettings(settings);
    const siteId = CURRENT_SITE_ID;
    const siteEnabled = isCurrentSiteEnabled(merged, siteId);
    const plan = collectSiteCssPlan(siteId, merged);

    if (siteId === "youtube") setPageStateEnabled(Boolean(plan.key));

    if (!plan.key) {
      if (lastAppliedCssKey !== "") {
        lastAppliedCssKey = "";
        lastAppliedCss = "";
        stopObserver();
        removeStyleEl();
      }
    } else if (plan.key !== lastAppliedCssKey || !styleEl?.isConnected) {
      const chunks = await Promise.all(plan.paths.map(loadCssFile));
      if (generation !== applyGeneration) return;

      if (plan.extraCss) chunks.push(plan.extraCss);
      const nextCss = chunks.filter(Boolean).join("\n\n");
      lastAppliedCssKey = plan.key;
      if (!nextCss) {
        lastAppliedCss = "";
        stopObserver();
        removeStyleEl();
      } else {
        const el = getStyleEl();
        if (lastAppliedCss !== nextCss || el.textContent !== nextCss) {
          lastAppliedCss = nextCss;
          el.textContent = nextCss;
        }
        ensureLastInHead();
        startObserver();
      }
    }

    if (generation !== applyGeneration) return;

    if (siteId === "youtube") {
      setTheaterLayoutSyncEnabled(
        siteEnabled && merged.features?.["theater-mode"] !== false
      );
      fullscreenTransition.setEnabled(
        siteEnabled && merged.features?.["fullscreen-transition"] !== false
      );
      await Promise.all([
        movableLiveChat.setEnabled(
          siteEnabled && merged.features?.["movable-live-chat"] === true,
          merged.subsettings?.movableLiveChat
        ),
        theaterHoverComments.setEnabled(
          siteEnabled &&
            merged.features?.["theater-mode"] !== false &&
            merged.subsettings?.theater?.hoverComments !== false,
          { commentsSide: merged.subsettings?.theater?.commentsSide ?? "left" }
        ),
      ]);
    } else if (siteId === "twitch") {
      await movableTwitchLiveChat.setEnabled(
        siteEnabled && merged.features?.["twitch-movable-live-chat"] === true,
        merged.subsettings?.twitchMovableLiveChat
      );
    } else if (siteId === "ytmusic") {
      await stickyQueue.setEnabled(
        siteEnabled && merged.features?.["ytm-sticky-queue"] !== false,
        merged.subsettings?.ytmusicQueue
      );
    }
  }

  async function init() {
    const stored = await chrome.storage.sync.get([SETTINGS_KEY, LEGACY_SETTINGS_KEY]);
    if (!applyGeneration) await applySettings(stored[SETTINGS_KEY] ?? stored[LEGACY_SETTINGS_KEY]);
  }

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "sync") return;
    if (changes[SETTINGS_KEY]) {
      applySettings(changes[SETTINGS_KEY].newValue).catch(() => {});
      return;
    }
    if (changes[LEGACY_SETTINGS_KEY]) {
      applySettings(changes[LEGACY_SETTINGS_KEY].newValue).catch(() => {});
    }
  });

  init().catch(() => {});
})();
