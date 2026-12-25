# ChroMods audit, December 2026

I checked all 77 switches, including six additions, with [my-internet styles](https://github.com/sameerasw/my-internet/tree/370adb55c4824feb554357724c5a54bebf0a9842/websites) and [Zen Internet's content script](https://github.com/sameerasw/zeninternet/blob/a5e29bf782c400705fdb89b37d53bac351218fe9/content-script.js). The six new controls default to off. Chromium keeps the page background opaque. The [generated catalog](../README.md#features) lists every switch and default.

| Site | Findings and changes |
| --- | --- |
| YouTube | The guide uses 44px buttons with a 12px inset. Automatic feed layout uses four columns at 1400px, five at 1700px and six at 2180px. Manual choices take priority. Player control groups use 5px blur and menus use 10px. Thumbnail timing follows upstream. Search suggestions stay inside the viewport. The new home filter option moves the last chip beside All and turns off Hide filter chips. The exact label depends on YouTube. |
| YouTube Music | Added hover navigation, centered playback with a sliding queue, a floating control bar and rounded artwork with a mini player. The sticky queue keeps priority while browsing. Fullscreen and narrow screens retain native controls. |
| GitHub | Repository tab text now opens on keyboard focus. Sidebars stay accessible on touch. Restored menu fills and cleared nested editor shadows. Only file tables lose borders so README tables and diffs remain readable. |
| Google Search | Restored the AI Overview tint and outline without clipping the expander. Filter chips stay visible on touch. Unrelated Google apps exit the site script immediately. |
| DuckDuckGo | The search switch blurs results when suggestions open. The popup switch independently handles menus and settings. Neither zooms results. |
| Gmail | Restored the half-strength inbox tint using Gmail's own colors. Kept email HTML outside the preview restyle. |
| Gemini | Removed stacked shadows on nested composer and code wrappers. Restored light and dark glass fills. Hover hides only the menu button and top actions. |
| X and Twitter | Restored the upstream sticky header selector. Limited the fallback to the tab row. Hover sidebars remain visible on touch. |
| Twitch | Replaced once-per-second chat polling with DOM notifications. Added optional theater navigation and chat styling. |
| ChatGPT | Ported current composer, reasoning picker, attachment, title bar, message, code, settings and Dots selectors. One shared token sheet replaces eight copies. Restored 18px and 30px glass tokens, 40px sidebar blur, and 24px composer blur. Dots uses a scoped palette and hides the decorative gradient behind the input. |

## Performance

Dark Reader and its page hooks used to run on every HTTP document and frame. The extension now requests them for the specific document that needs dark mode. Turning dark mode off releases the hooks. Shortcuts and the per-host settings check still run on ordinary pages. The scripts declared for every frame fell from 390,688 to 30,714 source bytes. This measures file size, not memory.

The site script skips unrelated settings changes and ignores new head nodes that cannot affect stylesheet order. It removes its styles and head observer when disabled. Drag handlers apply at most one pending movement per animation frame and flush the last movement on release.

I compared commit `a33a722` with the initial performance build before the visual parity pass using `node tests/startup.mjs <baseline-folder> <working-folder>`. Each build ran in its own Chromium context. I alternated the order and discarded the first load per host. Each row shows the median of seven fresh local documents, 300 ms after load, with default settings and forced dark mode off. Heap figures include the document and Chromium's JS environment after garbage collection.

| Host | Script ms before | Script ms after | Heap KiB before | Heap KiB after |
| --- | ---: | ---: | ---: | ---: |
| example.org | 16.44 | 4.56 | 1161 | 847 |
| www.youtube.com | 12.57 | 4.88 | 1266 | 1094 |
| music.youtube.com | 8.77 | 3.08 | 1255 | 1014 |
| github.com | 9.46 | 3.84 | 1260 | 1026 |
| www.google.com | 10.76 | 4.92 | 1259 | 1010 |
| mail.google.com | 12.42 | 3.77 | 1259 | 1006 |
| gemini.google.com | 11.03 | 4.81 | 1259 | 1005 |
| duckduckgo.com | 12.38 | 4.29 | 1259 | 1020 |
| x.com | 10.14 | 4.40 | 1259 | 1003 |
| www.twitch.tv | 10.94 | 4.50 | 1252 | 1011 |
| chatgpt.com | 10.20 | 3.97 | 1259 | 1107 |

The average of the ten supported hosts' medians fell from 10.87 to 4.25 ms and from 1,259 to 1,030 KiB. Timings vary with machine load. The test excludes site JavaScript, streaming, GPU composition and active Dark Reader work. Blur and playback still cost resources.

## Coverage and limits

The sidebar comparison used the latest Zen mini guide block and the Chromium port on identical avatar markup in isolated Chromium. Both produced a 44 × 44 CSS pixel target at x = 12 and identical PNGs at 2× scale. Signed-out YouTube also measured 44 × 44 at x = 12 in both versions. The regression test checks hit testing at both rounded ends, avatar centering, scrollbar stability and fullscreen cleanup.

The runtime suite checks one switch at a time on each supported origin, verifies representative computed styles, and exercises chat dragging, native dark detection and cleanup. Separate browser tests cover the popup, live signed-out YouTube search, browser fullscreen and the sticky queue. The ChatGPT comparison uses the same sample markup for each stylesheet. Authenticated layouts and site experiments can differ. Third-party Viewstats and timed-comment integrations, Studio and browser-window transparency remain outside this port.

## Fullscreen, blur and idle work

I compared the installed 1.6.0 build before this pass, the updated build and Chromium without ChroMods. Each ran in a separate headless profile. The playback test used Vulkan compositing on the laptop's RTX 4060, a local 1920 × 1080 VP9 clip at 60 fps and a watch page with 1,200 related items. I discarded one warmup and measured five fullscreen round trips per build.

| Build | Median layout and style time per round trip | Median layout passes | Median style recalculations | Dropped video frames across five runs |
| --- | ---: | ---: | ---: | ---: |
| Native Chromium | 5.25 ms | 2 | 4 | 1 of 345 |
| Previous ChroMods | 18.73 ms | 6 | 52 | 1 of 346 |
| Updated ChroMods | 11.27 ms | 5 | 33 | 1 of 344 |

The updated animation used about 40% less layout and style time than the previous build. Native fullscreen still used less. No run had a gap above 25 ms between animation frame callbacks. These measurements cover the whole round trip, including entry and exit. They do not measure GPU time or guarantee the same results in a busy Ardia session.

The exit animation now leaves the player in its normal position and preserves YouTube's inline sizing. On a signed-out watch page I checked the video was above the masthead and related thumbnails during exit, including the shorter theater player with the ChroMods theater layout disabled. With that layout enabled the player already filled the viewport and skipped the scale.

The theater header uses one 10px filter on the visible bar. It clears the extra fixed layer and the masthead's inner fill, then releases the filter after the bar fades out. Top bar blur also applies in theater. Blur header keeps theater glass on independently when Top bar blur is off. Player controls stop blurring while hidden. ChatGPT keeps blur on floating controls, pinned code headers and turns above splash artwork, and skips it on ordinary message and code backgrounds.

The per-switch benchmark ran each of the 77 switches on its own and compared it with a separate extension-free profile. After startup animations settled, all 77 cases recorded zero layouts and zero style recalculations over 250 ms of idle time. Updating and scrolling a separate 500-row list over 12 frames produced 12 layouts in every case. Median layout and style time across the 77 documents was 3.74 ms enabled and 3.77 ms native. The difference is within run-to-run noise. Small fixtures cannot reproduce long authenticated conversations, every hover state, streaming ads or all GPU effects.

I repeated the five largest positive differences three times. The DuckDuckGo footer result did not repeat. With immersive search active the medians across 12 updates were 5.60 ms versus 4.39 ms native on DuckDuckGo, 5.83 versus 4.20 on GitHub and 5.07 versus 4.37 on YouTube. These effects still have a measurable cost. The Google search result varied in both directions.

### Reproduce the checks

Install Playwright Chromium and run these commands from the extension directory. The playback benchmark accepts a local WebM video and optional unpacked build directories. Omit GPU=1 for the browser's default renderer.

```sh
npm test
npm run test:css
npm run test:runtime
npm run test:blur
npm run test:fullscreen
npm run test:ytmusic
npm run test:e2e
npm run bench:mods
GPU=1 npm run bench:playback -- video.webm /path/to/previous/build .
```

The blur suite compares screenshots of high-contrast stripes and a white patch behind the header, playback controls, comments, the Music queue and ChatGPT composer. It also checks keyboard focus, light and dark themes, the disabled state and splash art. Other sites use computed-style checks. The popup and signed-out search test needs network access.
