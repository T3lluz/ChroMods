import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

const SITES_SOURCE = fs.readFileSync(path.join(root, "scripts/sites.js"), "utf8");
const CONTENT_SOURCE = fs.readFileSync(path.join(root, "scripts/content-script.js"), "utf8");

function createStyleDeclaration() {
  const props = new Map();
  let setCount = 0;
  let removeCount = 0;
  return {
    setProperty(name, value) {
      setCount += 1;
      props.set(name, String(value));
    },
    removeProperty(name) {
      removeCount += 1;
      props.delete(name);
    },
    getPropertyValue(name) {
      return props.get(name) ?? "";
    },
    get _setCount() {
      return setCount;
    },
    get _removeCount() {
      return removeCount;
    },
    get _props() {
      return props;
    },
  };
}

function createClassList(el) {
  const classes = new Set();
  const syncAttr = () => {
    el._attributes.set("class", [...classes].join(" "));
  };
  return {
    add(...names) {
      let changed = false;
      for (const name of names) {
        if (!classes.has(name)) {
          classes.add(name);
          changed = true;
        }
      }
      if (changed) {
        syncAttr();
        el._notifyAttr("class");
      }
    },
    remove(...names) {
      let changed = false;
      for (const name of names) {
        if (classes.delete(name)) changed = true;
      }
      if (changed) {
        syncAttr();
        el._notifyAttr("class");
      }
    },
    toggle(name, force) {
      const want = force === undefined ? !classes.has(name) : Boolean(force);
      if (want) {
        if (!classes.has(name)) {
          classes.add(name);
          syncAttr();
          el._notifyAttr("class");
        }
        return true;
      }
      if (classes.delete(name)) {
        syncAttr();
        el._notifyAttr("class");
      }
      return false;
    },
    contains(name) {
      return classes.has(name);
    },
    setFromString(str) {
      classes.clear();
      for (const token of String(str || "").split(/\s+/).filter(Boolean)) {
        classes.add(token);
      }
    },
    toString() {
      return [...classes].join(" ");
    },
  };
}

function createHarness({ hostname, syncSettings = {}, localStorage = {}, readyState = "complete" }) {
  const metrics = {
    syncStorageGetCalls: 0,
    syncStorageSetCalls: 0,
    localStorageGetCalls: 0,
    localStorageSetCalls: 0,
    storageListenersAdded: 0,
    storageListenersRemoved: 0,
    fetchCalls: [],
    intervalsCreated: 0,
    activeIntervals: new Set(),
    activeTimeouts: new Set(),
    activeRafs: new Map(),
    observersCreated: 0,
    activeObservers: new Set(),
    observerCallbacksFired: 0,
    querySelectorCalls: [],
    rectCalls: [],
    styleTextWrites: new Map(),
    headAppends: 0,
    windowResizeDispatches: 0,
  };

  let nextTimerId = 1;
  let nextRafId = 1;
  const scheduledTimeouts = new Map();
  const scheduledRafs = new Map();

  class MockMutationObserver {
    constructor(callback) {
      this.callback = callback;
      this.targets = [];
      metrics.observersCreated += 1;
    }
    observe(target, options = {}) {
      this.targets.push({ target, options });
      metrics.activeObservers.add(this);
      target._observers.add(this);
    }
    disconnect() {
      for (const { target } of this.targets) {
        target._observers.delete(this);
      }
      this.targets = [];
      metrics.activeObservers.delete(this);
    }
    _trigger(records) {
      if (!records.length) return;
      metrics.observerCallbacksFired += 1;
      this.callback(records, this);
    }
  }

  function dispatchMutations(target, record) {
    let cur = target;
    let depth = 0;
    const matched = new Map();
    while (cur) {
      for (const obs of cur._observers) {
        for (const entry of obs.targets) {
          if (entry.target !== cur) continue;
          const opts = entry.options;
          if (depth > 0 && !opts.subtree) continue;
          if (record.type === "childList" && !opts.childList) continue;
          if (record.type === "attributes") {
            if (!opts.attributes) continue;
            if (opts.attributeFilter && !opts.attributeFilter.includes(record.attributeName)) {
              continue;
            }
          }
          if (!matched.has(obs)) matched.set(obs, []);
          matched.get(obs).push(record);
        }
      }
      cur = cur.parentNode;
      depth += 1;
    }
    for (const [obs, records] of matched) {
      obs._trigger(records);
    }
  }

  function matchesSimpleSelector(el, selector) {
    const trimmed = selector.trim();
    if (!trimmed) return false;
    if (trimmed.includes(",")) {
      return trimmed.split(",").some((part) => matchesSimpleSelector(el, part));
    }
    if (trimmed.includes(" ")) {
      const parts = trimmed.split(/\s+/).filter(Boolean);
      const last = parts[parts.length - 1];
      if (!matchesSimpleSelector(el, last)) return false;
      let ancestor = el.parentElement;
      let idx = parts.length - 2;
      while (ancestor && idx >= 0) {
        if (matchesSimpleSelector(ancestor, parts[idx])) idx -= 1;
        ancestor = ancestor.parentElement;
      }
      return idx < 0;
    }

    let rest = trimmed;
    const negations = [];
    rest = rest.replace(/:not\(([^)]+)\)/g, (_, inner) => {
      negations.push(inner);
      return "";
    });
    for (const neg of negations) {
      if (matchesSimpleSelector(el, neg)) return false;
    }

    const attrMatches = [...rest.matchAll(/\[([^\]=]+)(?:=["']([^"']*)["'])?\]/g)];
    rest = rest.replace(/\[[^\]]+\]/g, "");
    for (const [, attr, expected] of attrMatches) {
      if (!el.hasAttribute(attr)) return false;
      if (expected !== undefined && el.getAttribute(attr) !== expected) return false;
    }

    const idMatches = [...rest.matchAll(/#([a-zA-Z0-9_-]+)/g)];
    rest = rest.replace(/#[a-zA-Z0-9_-]+/g, "");
    for (const [, id] of idMatches) {
      if (el.id !== id) return false;
    }

    const classMatches = [...rest.matchAll(/\.([a-zA-Z0-9_-]+)/g)];
    rest = rest.replace(/\.[a-zA-Z0-9_-]+/g, "");
    for (const [, cls] of classMatches) {
      if (!el.classList.contains(cls)) return false;
    }

    const tag = rest.trim();
    if (tag && el.tagName !== tag.toUpperCase()) return false;
    return true;
  }

  class MockElement {
    constructor(tagName, ownerDoc) {
      this.nodeType = 1;
      this.tagName = tagName.toUpperCase();
      this.localName = tagName.toLowerCase();
      this.ownerDocument = ownerDoc;
      this.parentNode = null;
      this.childNodes = [];
      this._attributes = new Map();
      this._observers = new Set();
      this._listeners = new Map();
      this._textContent = "";
      this._hovered = false;
      this._rect = { left: 0, top: 0, width: 0, height: 0, right: 0, bottom: 0 };
      this.offsetHeight = 0;
      this.style = createStyleDeclaration();
      this.classList = createClassList(this);
    }

    get parentElement() {
      return this.parentNode && this.parentNode.nodeType === 1 ? this.parentNode : null;
    }

    get isConnected() {
      let cur = this;
      while (cur) {
        if (cur === this.ownerDocument.documentElement) return true;
        cur = cur.parentNode;
      }
      return false;
    }

    get id() {
      return this._attributes.get("id") ?? "";
    }
    set id(val) {
      this._attributes.set("id", String(val));
    }

    get rel() {
      return this._attributes.get("rel") ?? "";
    }
    set rel(val) {
      this._attributes.set("rel", String(val));
    }

    get className() {
      return this.classList.toString();
    }
    set className(val) {
      this.classList.setFromString(val);
      this._attributes.set("class", this.classList.toString());
    }

    get lastChild() {
      return this.childNodes[this.childNodes.length - 1] ?? null;
    }

    get firstElementChild() {
      return this.childNodes.find((n) => n.nodeType === 1) ?? null;
    }

    get textContent() {
      return this._textContent;
    }
    set textContent(val) {
      this._textContent = String(val);
      if (this.tagName === "STYLE") {
        const key = this.id || "anonymous-style";
        metrics.styleTextWrites.set(key, (metrics.styleTextWrites.get(key) ?? 0) + 1);
      }
    }

    get innerHTML() {
      return this._innerHTML ?? "";
    }
    set innerHTML(val) {
      this._innerHTML = String(val);
    }

    _notifyAttr(name) {
      dispatchMutations(this, { type: "attributes", target: this, attributeName: name });
    }

    setAttribute(name, value) {
      const str = String(value);
      this._attributes.set(name, str);
      if (name === "class") this.classList.setFromString(str);
      this._notifyAttr(name);
    }

    getAttribute(name) {
      return this._attributes.has(name) ? this._attributes.get(name) : null;
    }

    hasAttribute(name) {
      return this._attributes.has(name);
    }

    removeAttribute(name) {
      if (this._attributes.delete(name)) {
        if (name === "class") this.classList.setFromString("");
        this._notifyAttr(name);
      }
    }

    toggleAttribute(name, force) {
      const has = this.hasAttribute(name);
      const want = force === undefined ? !has : Boolean(force);
      if (want && !has) this.setAttribute(name, "");
      else if (!want && has) this.removeAttribute(name);
      return want;
    }

    appendChild(child) {
      if (child.parentNode) {
        const oldParent = child.parentNode;
        const idx = oldParent.childNodes.indexOf(child);
        if (idx >= 0) oldParent.childNodes.splice(idx, 1);
        dispatchMutations(oldParent, {
          type: "childList",
          target: oldParent,
          addedNodes: [],
          removedNodes: [child],
        });
      }
      child.parentNode = this;
      this.childNodes.push(child);
      if (this === this.ownerDocument.head) {
        metrics.headAppends += 1;
      }
      dispatchMutations(this, {
        type: "childList",
        target: this,
        addedNodes: [child],
        removedNodes: [],
      });
      return child;
    }

    prepend(child) {
      if (child.parentNode) child.remove();
      child.parentNode = this;
      this.childNodes.unshift(child);
      dispatchMutations(this, {
        type: "childList",
        target: this,
        addedNodes: [child],
        removedNodes: [],
      });
    }

    insertBefore(child, ref) {
      if (!ref) return this.appendChild(child);
      if (child.parentNode) child.remove();
      const idx = this.childNodes.indexOf(ref);
      child.parentNode = this;
      if (idx < 0) this.childNodes.push(child);
      else this.childNodes.splice(idx, 0, child);
      dispatchMutations(this, {
        type: "childList",
        target: this,
        addedNodes: [child],
        removedNodes: [],
      });
      return child;
    }

    remove() {
      if (!this.parentNode) return;
      const parent = this.parentNode;
      const idx = parent.childNodes.indexOf(this);
      if (idx >= 0) parent.childNodes.splice(idx, 1);
      this.parentNode = null;
      dispatchMutations(parent, {
        type: "childList",
        target: parent,
        addedNodes: [],
        removedNodes: [this],
      });
    }

    contains(node) {
      let cur = node;
      while (cur) {
        if (cur === this) return true;
        cur = cur.parentNode;
      }
      return false;
    }

    compareDocumentPosition(other) {
      if (this.parentNode && this.parentNode === other.parentNode) {
        const a = this.parentNode.childNodes.indexOf(this);
        const b = this.parentNode.childNodes.indexOf(other);
        if (a < b) return 4; // DOCUMENT_POSITION_FOLLOWING
        if (a > b) return 2; // DOCUMENT_POSITION_PRECEDING
      }
      return 0;
    }

    matches(selector) {
      if (selector === ":hover") return this._hovered;
      return matchesSimpleSelector(this, selector);
    }

    closest(selector) {
      let cur = this;
      while (cur && cur.nodeType === 1) {
        if (matchesSimpleSelector(cur, selector)) return cur;
        cur = cur.parentElement;
      }
      return null;
    }

    querySelector(selector) {
      metrics.querySelectorCalls.push(selector);
      const stack = [...this.childNodes];
      while (stack.length) {
        const node = stack.shift();
        if (node.nodeType !== 1) continue;
        if (matchesSimpleSelector(node, selector)) return node;
        if (node.childNodes.length) stack.unshift(...node.childNodes);
      }
      return null;
    }

    getBoundingClientRect() {
      metrics.rectCalls.push(this.id || this.className || this.tagName);
      return {
        ...this._rect,
        right: this._rect.left + this._rect.width,
        bottom: this._rect.top + this._rect.height,
      };
    }

    setPointerCapture() {}

    addEventListener(type, fn) {
      if (!this._listeners.has(type)) this._listeners.set(type, new Set());
      this._listeners.get(type).add(fn);
    }

    removeEventListener(type, fn) {
      this._listeners.get(type)?.delete(fn);
    }

    dispatchEvent(event) {
      const list = [...(this._listeners.get(event.type) || [])];
      for (const fn of list) fn(event);
      return true;
    }
  }

  function createDocument() {
    const doc = {
      readyState,
      fullscreenElement: null,
      webkitFullscreenElement: null,
      _listeners: new Map(),
      createElement(tag) {
        return new MockElement(tag, doc);
      },
      getElementById(id) {
        return doc.documentElement.querySelector(`#${id}`);
      },
      querySelector(selector) {
        return doc.documentElement.querySelector(selector);
      },
      addEventListener(type, fn) {
        if (!doc._listeners.has(type)) doc._listeners.set(type, new Set());
        doc._listeners.get(type).add(fn);
      },
      removeEventListener(type, fn) {
        doc._listeners.get(type)?.delete(fn);
      },
      dispatchEvent(event) {
        const list = [...(doc._listeners.get(event.type) || [])];
        for (const fn of list) fn(event);
        return true;
      },
    };
    doc.documentElement = new MockElement("html", doc);
    doc.head = new MockElement("head", doc);
    doc.body = new MockElement("body", doc);
    doc.documentElement.appendChild(doc.head);
    doc.documentElement.appendChild(doc.body);
    return doc;
  }

  const document = createDocument();
  const windowListeners = new Map();
  const syncStore = { chroModsSettings: syncSettings };
  const localStore = { ...localStorage };
  const storageOnChangedListeners = new Set();

  const chrome = {
    runtime: {
      getURL(rel) {
        return `chrome-extension://test/${rel}`;
      },
    },
    storage: {
      sync: {
        async get(keys) {
          metrics.syncStorageGetCalls += 1;
          const out = {};
          for (const k of Array.isArray(keys) ? keys : [keys]) {
            if (k in syncStore) out[k] = syncStore[k];
          }
          return out;
        },
        async set(values) {
          metrics.syncStorageSetCalls += 1;
          Object.assign(syncStore, values);
        },
      },
      local: {
        async get(keys) {
          metrics.localStorageGetCalls += 1;
          const out = {};
          for (const k of Array.isArray(keys) ? keys : [keys]) {
            if (k in localStore) out[k] = localStore[k];
          }
          return out;
        },
        async set(values) {
          metrics.localStorageSetCalls += 1;
          Object.assign(localStore, values);
        },
        async remove(keys) {
          for (const k of Array.isArray(keys) ? keys : [keys]) {
            delete localStore[k];
          }
        },
      },
      onChanged: {
        addListener(fn) {
          metrics.storageListenersAdded += 1;
          storageOnChangedListeners.add(fn);
        },
        removeListener(fn) {
          metrics.storageListenersRemoved += 1;
          storageOnChangedListeners.delete(fn);
        },
      },
    },
  };

  const windowObj = {
    innerWidth: 1440,
    innerHeight: 900,
    scrollX: 0,
    scrollY: 0,
    matchMedia: () => ({ matches: false }),
    addEventListener(type, fn) {
      if (!windowListeners.has(type)) windowListeners.set(type, new Set());
      windowListeners.get(type).add(fn);
    },
    removeEventListener(type, fn) {
      windowListeners.get(type)?.delete(fn);
    },
    dispatchEvent(event) {
      if (event.type === "resize") metrics.windowResizeDispatches += 1;
      const list = [...(windowListeners.get(event.type) || [])];
      for (const fn of list) fn(event);
      return true;
    },
  };

  const sandbox = {
    window: windowObj,
    document,
    location: { hostname, pathname: "/" },
    chrome,
    Node: { DOCUMENT_POSITION_FOLLOWING: 4, DOCUMENT_POSITION_PRECEDING: 2 },
    Event: class MockEvent {
      constructor(type) {
        this.type = type;
      }
      preventDefault() {}
      stopPropagation() {}
    },
    MutationObserver: MockMutationObserver,
    getComputedStyle: () => ({ paddingBottom: "0px" }),
    fetch: async (url) => {
      const rel = url.replace("chrome-extension://test/", "");
      metrics.fetchCalls.push(rel);
      const fullPath = path.join(root, rel);
      if (!fs.existsSync(fullPath)) return { ok: false, text: async () => "" };
      const text = fs.readFileSync(fullPath, "utf8");
      return { ok: true, text: async () => text };
    },
    setTimeout(fn, delay = 0) {
      const id = nextTimerId++;
      metrics.activeTimeouts.add(id);
      scheduledTimeouts.set(id, { fn, delay });
      return id;
    },
    clearTimeout(id) {
      metrics.activeTimeouts.delete(id);
      scheduledTimeouts.delete(id);
    },
    setInterval(fn, delay = 0) {
      const id = nextTimerId++;
      metrics.intervalsCreated += 1;
      metrics.activeIntervals.add(id);
      return id;
    },
    clearInterval(id) {
      metrics.activeIntervals.delete(id);
    },
    requestAnimationFrame(fn) {
      const id = nextRafId++;
      metrics.activeRafs.set(id, fn);
      scheduledRafs.set(id, fn);
      return id;
    },
    cancelAnimationFrame(id) {
      metrics.activeRafs.delete(id);
      scheduledRafs.delete(id);
    },
    URL,
    console,
  };

  vm.createContext(sandbox);

  async function flushMicrotasks(rounds = 3) {
    for (let i = 0; i < rounds; i++) {
      await new Promise((resolve) => setImmediate(resolve));
    }
  }

  function flushRaf() {
    const entries = [...scheduledRafs.entries()];
    scheduledRafs.clear();
    for (const [id, fn] of entries) {
      metrics.activeRafs.delete(id);
      fn();
    }
  }

  function flushTimeouts() {
    const entries = [...scheduledTimeouts.entries()];
    scheduledTimeouts.clear();
    for (const [id, item] of entries) {
      metrics.activeTimeouts.delete(id);
      item.fn();
    }
  }

  function emitSyncChange(nextSettings) {
    syncStore.chroModsSettings = nextSettings;
    for (const fn of [...storageOnChangedListeners]) {
      fn({ chroModsSettings: { newValue: nextSettings } }, "sync");
    }
  }

  function boot() {
    vm.runInContext(SITES_SOURCE, sandbox);
    vm.runInContext(CONTENT_SOURCE, sandbox);
  }

  return {
    sandbox,
    document,
    window: windowObj,
    metrics,
    boot,
    flushMicrotasks,
    flushRaf,
    flushTimeouts,
    emitSyncChange,
    createDocument,
  };
}

test("unmatched hosts exit immediately with zero storage, DOM, or observer work", async () => {
  const h = createHarness({ hostname: "docs.google.com" });
  h.boot();
  await h.flushMicrotasks();

  assert.equal(h.metrics.syncStorageGetCalls, 0);
  assert.equal(h.metrics.storageListenersAdded, 0);
  assert.equal(h.metrics.observersCreated, 0);
  assert.equal(h.metrics.fetchCalls.length, 0);
  assert.equal(h.document.getElementById("chromods-styles"), null);
});

test("ChatGPT deduplicates shared cgpt-tokens.css fetches and CSS injection", async () => {
  const h = createHarness({ hostname: "chatgpt.com" });
  h.boot();
  await h.flushMicrotasks();

  const tokenFetches = h.metrics.fetchCalls.filter((p) => p === "styles/chatgpt/cgpt-tokens.css");
  assert.equal(tokenFetches.length, 1, "cgpt-tokens.css should be fetched once, not 8x");
  assert.equal(h.metrics.fetchCalls.length, 13, "all 13 unique ChatGPT CSS files fetched once");

  const css = h.document.getElementById("chromods-styles")?.textContent ?? "";
  const tokenOccurrences = css.split("/* cgpt-tokens").length - 1;
  assert.equal(tokenOccurrences, 1, "cgpt-tokens.css should be injected once, not 8x");
});

test("unrelated site settings changes skip CSS fetches, style writes, and reflows", async () => {
  const h = createHarness({ hostname: "github.com" });
  h.boot();
  await h.flushMicrotasks();

  const initialFetches = h.metrics.fetchCalls.length;
  const initialStyleWrites = h.metrics.styleTextWrites.get("chromods-styles") ?? 0;
  const initialHeadAppends = h.metrics.headAppends;

  h.emitSyncChange({ features: { "ddg-no-footer": false, "x-hover": true } });
  await h.flushMicrotasks();

  assert.equal(h.metrics.fetchCalls.length, initialFetches, "no CSS re-fetches");
  assert.equal(h.metrics.styleTextWrites.get("chromods-styles"), initialStyleWrites, "no style rewrite");
  assert.equal(h.metrics.headAppends, initialHeadAppends, "no head re-append");
  assert.equal(h.metrics.rectCalls.length, 0, "no forced layout reads");
});

test("disabling a site disconnects the head observer and removes the style element", async () => {
  const h = createHarness({ hostname: "github.com" });
  h.boot();
  await h.flushMicrotasks();

  assert.equal(h.metrics.activeObservers.size, 1);
  assert.ok(h.document.getElementById("chromods-styles"));

  h.emitSyncChange({ sites: { github: { enabled: false } } });
  await h.flushMicrotasks();

  assert.equal(h.metrics.activeObservers.size, 0, "head observer disconnected when site disabled");
  assert.equal(h.document.getElementById("chromods-styles"), null, "style removed when site disabled");

  h.emitSyncChange({ sites: { github: { enabled: true } } });
  await h.flushMicrotasks();

  assert.equal(h.metrics.activeObservers.size, 1, "head observer restored on re-enable");
  assert.ok(h.document.getElementById("chromods-styles")?.textContent.length > 0);
});

test("head observer ignores non-stylesheet nodes and earlier styles, only moving for later stylesheets", async () => {
  const h = createHarness({ hostname: "github.com" });
  h.boot();
  await h.flushMicrotasks();

  const before = h.metrics.headAppends;
  const styleEl = h.document.getElementById("chromods-styles");

  const script = h.document.createElement("script");
  const meta = h.document.createElement("meta");
  const preload = h.document.createElement("link");
  preload.rel = "preload";
  const icon = h.document.createElement("link");
  icon.rel = "icon";
  h.document.head.appendChild(script);
  h.document.head.appendChild(meta);
  h.document.head.appendChild(preload);
  h.document.head.appendChild(icon);

  // Only our 4 test appends happened, zero extra moves of chromods-styles.
  assert.equal(h.metrics.headAppends, before + 4);

  // Inserting a <style> BEFORE chromods-styles needs no move.
  const earlierStyle = h.document.createElement("style");
  h.document.head.insertBefore(earlierStyle, styleEl);
  assert.equal(h.metrics.headAppends, before + 4);

  // Appending a <link rel="stylesheet"> AFTER chromods-styles moves chromods-styles last.
  const laterSheet = h.document.createElement("link");
  laterSheet.rel = "stylesheet";
  h.document.head.appendChild(laterSheet);
  assert.equal(h.document.head.lastChild, styleEl);
  assert.equal(h.metrics.headAppends, before + 6);
});

test("Twitch movable chat uses targeted observers with zero polling timers and zero chat-message churn", async () => {
  const h = createHarness({
    hostname: "www.twitch.tv",
    syncSettings: { features: { "twitch-movable-live-chat": true } },
  });

  const root = h.document.createElement("div");
  const channelRoot = h.document.createElement("div");
  const rightCol = h.document.createElement("div");
  rightCol.className = "right-column right-column--theatre";
  const chat = h.document.createElement("div");
  chat.className = "channel-root__right-column";
  const messages = h.document.createElement("div");
  messages.className = "chat-scrollable-area__message-container";
  chat.appendChild(messages);
  rightCol.appendChild(chat);
  channelRoot.appendChild(rightCol);
  root.appendChild(channelRoot);
  h.document.body.appendChild(root);

  h.boot();
  await h.flushMicrotasks();

  assert.equal(h.metrics.intervalsCreated, 0, "must never create a polling setInterval");
  assert.ok(chat.classList.contains("ttv-movable-chat"));
  assert.ok(h.document.body.classList.contains("ttv-movable-chat-on"));
  assert.equal(
    h.metrics.styleTextWrites.get("chromods-twitch-movable-chat-styles"),
    1,
    "Twitch movable chat CSS should be written once"
  );

  // Simulate 200 incoming Twitch chat messages: zero observer callbacks, zero reflows, zero style writes!
  const obsBefore = h.metrics.observerCallbacksFired;
  const rectsBefore = h.metrics.rectCalls.length;
  for (let i = 0; i < 200; i++) {
    const line = h.document.createElement("div");
    line.className = "chat-line__message";
    messages.appendChild(line);
  }
  assert.equal(h.metrics.observerCallbacksFired, obsBefore, "chat messages must not wake observers");
  assert.equal(h.metrics.rectCalls.length, rectsBefore, "chat messages must not trigger layout reads");
  assert.equal(h.metrics.styleTextWrites.get("chromods-twitch-movable-chat-styles"), 1);

  // Exiting theater mode reacts immediately via attribute observer
  rightCol.classList.remove("right-column--theatre");
  assert.equal(chat.classList.contains("ttv-movable-chat"), false);
  assert.equal(h.document.body.classList.contains("ttv-movable-chat-on"), false);

  // Re-entering theater mode reattaches without rewriting styles
  rightCol.classList.add("right-column--theatre");
  assert.equal(chat.classList.contains("ttv-movable-chat"), true);
  assert.equal(h.metrics.styleTextWrites.get("chromods-twitch-movable-chat-styles"), 1);

  // Unmounting an ancestor (SPA navigation) detaches cleanly
  channelRoot.remove();
  h.flushRaf();
  assert.equal(h.document.body.classList.contains("ttv-movable-chat-on"), false);

  // Disabling tears down every Twitch observer & style
  h.emitSyncChange({ features: { "twitch-movable-live-chat": false } });
  await h.flushMicrotasks();
  assert.equal(h.document.getElementById("chromods-twitch-movable-chat-styles"), null);
  assert.equal(h.metrics.activeIntervals.size, 0);
  // Only the head observer for twitch-no-footer remains active
  assert.equal(h.metrics.activeObservers.size, 1);
});

test("YouTube movable chat avoids iframe load listener leaks and redundant iframe style writes", async () => {
  const h = createHarness({
    hostname: "www.youtube.com",
    syncSettings: {
      features: { "movable-live-chat": true, "fullscreen-transition": false },
      subsettings: { movableLiveChat: { chatOnly: false, background: "solid" } },
    },
  });

  const flexy = h.document.createElement("ytd-watch-flexy");
  flexy.setAttribute("theater", "");
  const chat = h.document.createElement("div");
  chat.id = "chat";
  const iframe = h.document.createElement("iframe");
  iframe.contentDocument = h.createDocument();
  let iframeLoadAdds = 0;
  const origAdd = iframe.addEventListener.bind(iframe);
  iframe.addEventListener = (type, fn) => {
    if (type === "load") iframeLoadAdds += 1;
    return origAdd(type, fn);
  };
  chat.appendChild(iframe);
  flexy.appendChild(chat);
  h.document.body.appendChild(flexy);

  h.boot();
  await h.flushMicrotasks();
  h.flushRaf();

  assert.equal(iframeLoadAdds, 1, "iframe load listener attached once");

  // Mutate siblings inside #chat 20 times while iframe stays connected
  for (let i = 0; i < 20; i++) {
    const child = h.document.createElement("div");
    chat.appendChild(child);
    child.remove();
  }
  assert.equal(iframeLoadAdds, 1, "child mutations must not stack duplicate iframe load listeners");

  // Hovering with chatOnly=false does not touch iframe styles
  const writesBefore = h.metrics.styleTextWrites.get("ytm-movable-chat-iframe") ?? 0;
  chat.dispatchEvent(new h.sandbox.Event("mouseenter"));
  chat.dispatchEvent(new h.sandbox.Event("mouseleave"));
  assert.equal(h.metrics.styleTextWrites.get("ytm-movable-chat-iframe") ?? 0, writesBefore);
});

test("YouTube homepage avoids spurious resize dispatches and pointerdown forced reflows", async () => {
  const h = createHarness({ hostname: "www.youtube.com" });
  const link = h.document.createElement("a");
  h.document.body.appendChild(link);

  h.boot();
  await h.flushMicrotasks();
  h.flushRaf();
  h.flushTimeouts();
  h.flushRaf();

  assert.equal(h.metrics.windowResizeDispatches, 0, "homepage should not dispatch synthetic resize");

  const rectsBefore = h.metrics.rectCalls.length;
  const queriesBefore = h.metrics.querySelectorCalls.filter((s) => s === ".html5-video-player").length;
  for (let i = 0; i < 20; i++) {
    const ev = new h.sandbox.Event("pointerdown");
    ev.button = 0;
    ev.target = link;
    h.document.dispatchEvent(ev);
  }
  assert.equal(h.metrics.rectCalls.length, rectsBefore, "homepage clicks must not force layout");
  assert.equal(
    h.metrics.querySelectorCalls.filter((s) => s === ".html5-video-player").length,
    queriesBefore,
    "homepage clicks must not scan for .html5-video-player"
  );
});

test("YouTube Music sticky queue measures guide once per sync, zero times mid-drag, and ignores child attribute noise", async () => {
  const h = createHarness({ hostname: "music.youtube.com" });

  const layout = h.document.createElement("ytmusic-app-layout");
  layout.setAttribute("player-visible", "");
  layout.setAttribute("player-ui-state", "MINIPLAYER");
  const guide = h.document.createElement("div");
  guide.id = "guide";
  guide._rect = { left: 0, top: 64, width: 240, height: 800 };
  const playerBar = h.document.createElement("ytmusic-player-bar");
  const playerPage = h.document.createElement("div");
  playerPage.id = "player-page";
  const sidePanel = h.document.createElement("div");
  sidePanel.id = "side-panel";
  playerPage.appendChild(sidePanel);
  layout.appendChild(guide);
  layout.appendChild(playerPage);
  layout.appendChild(playerBar);
  h.document.body.appendChild(layout);

  h.boot();
  await h.flushMicrotasks();

  assert.equal(h.document.documentElement.classList.contains("ytm-queue-docked"), true);
  assert.equal(
    h.metrics.rectCalls.filter((id) => id === "guide").length,
    1,
    "initial sync should measure #guide once, not twice"
  );

  // Mutating player-ui-state on child element must not trigger sync/reflow
  playerBar.setAttribute("player-ui-state", "MINIPLAYER");
  playerBar.setAttribute("player-ui-state", "FULLSCREEN");
  assert.equal(h.metrics.rectCalls.filter((id) => id === "guide").length, 1);

  // Dragging across 20 pointermove events measures #guide once on pointerdown, 0 times during moves
  const handle = h.document.querySelector(".ytm-queue-handle");
  assert.ok(handle);
  const downEv = new h.sandbox.Event("pointerdown");
  downEv.clientX = 1000;
  downEv.pointerId = 1;
  downEv.currentTarget = handle;
  handle.dispatchEvent(downEv);

  const guideReadsAfterDown = h.metrics.rectCalls.filter((id) => id === "guide").length;
  for (let i = 1; i <= 20; i++) {
    const moveEv = new h.sandbox.Event("pointermove");
    moveEv.clientX = 1000 - i * 4;
    handle.dispatchEvent(moveEv);
  }
  assert.equal(
    h.metrics.rectCalls.filter((id) => id === "guide").length,
    guideReadsAfterDown,
    "pointermove events must not force #guide layout reads"
  );

  const upEv = new h.sandbox.Event("pointerup");
  handle.dispatchEvent(upEv);
  assert.equal(
    h.document.documentElement.style.getPropertyValue("--chromods-ytm-queue-width"),
    "440px",
    "pointerup commits final dragged width immediately"
  );

  // Opening full player on ytmusic-app-layout undocks synchronously in observer microtask
  layout.setAttribute("player-page-open", "");
  assert.equal(h.document.documentElement.classList.contains("ytm-queue-docked"), false);

  // Disabling the site leaves zero observers and zero timers
  h.emitSyncChange({ sites: { ytmusic: { enabled: false } } });
  await h.flushMicrotasks();
  assert.equal(h.metrics.activeObservers.size, 0);
  assert.equal(h.metrics.activeTimeouts.size, 0);
});

test("YouTube watch page avoids repeated pointerdown reflows while still sampling fullscreen triggers", async () => {
  const h = createHarness({ hostname: "www.youtube.com" });
  const flexy = h.document.createElement("ytd-watch-flexy");
  const player = h.document.createElement("div");
  player.id = "movie_player";
  player.className = "html5-video-player";
  player._rect = { left: 100, top: 80, width: 854, height: 480 };
  const comment = h.document.createElement("p");
  const fsBtn = h.document.createElement("button");
  fsBtn.className = "ytp-fullscreen-button";
  flexy.appendChild(player);
  h.document.body.appendChild(flexy);
  h.document.body.appendChild(comment);
  h.document.body.appendChild(fsBtn);

  h.boot();
  await h.flushMicrotasks();
  h.flushRaf();

  const rectsAfterInit = h.metrics.rectCalls.length;

  // Clicking non-button elements outside the player causes zero layout reads
  for (let i = 0; i < 15; i++) {
    const ev = new h.sandbox.Event("pointerdown");
    ev.button = 0;
    ev.target = comment;
    h.document.dispatchEvent(ev);
  }
  assert.equal(h.metrics.rectCalls.length, rectsAfterInit, "comment clicks must not force reflow");

  // Single-clicking inside the player repeatedly without scrolling reuses fresh sample
  for (let i = 0; i < 10; i++) {
    const ev = new h.sandbox.Event("pointerdown");
    ev.button = 0;
    ev.detail = 1;
    ev.target = player;
    h.document.dispatchEvent(ev);
  }
  assert.equal(
    h.metrics.rectCalls.length,
    rectsAfterInit,
    "repeated player single-clicks without scroll must not re-read layout"
  );

  // Clicking a button (e.g. fullscreen button) forces a fresh sample right before fullscreenchange
  const btnEv = new h.sandbox.Event("pointerdown");
  btnEv.button = 0;
  btnEv.target = fsBtn;
  h.document.dispatchEvent(btnEv);
  assert.equal(
    h.metrics.rectCalls.length,
    rectsAfterInit + 1,
    "button pointerdown samples player rect before fullscreen"
  );

  for (const tag of ["input", "textarea", "button"]) {
    const ev = new h.sandbox.Event("keydown");
    ev.key = tag === "button" ? "Enter" : "f";
    ev.target = h.document.createElement(tag);
    h.document.dispatchEvent(ev);
  }
  assert.equal(h.metrics.rectCalls.length, rectsAfterInit + 1, "typing and ordinary buttons do not sample");

  for (const key of ["Enter", " "]) {
    const ev = new h.sandbox.Event("keydown");
    ev.key = key;
    ev.target = fsBtn;
    h.document.dispatchEvent(ev);
  }
  assert.equal(h.metrics.rectCalls.length, rectsAfterInit + 3, "keyboard activation samples the current rect");

  // Toggling theater mode dispatches exactly one resize, leaving dispatches one more
  const resizesBefore = h.metrics.windowResizeDispatches;
  flexy.setAttribute("theater", "");
  h.flushRaf();
  h.flushRaf();
  assert.equal(h.metrics.windowResizeDispatches, resizesBefore + 1);

  flexy.removeAttribute("theater");
  h.flushRaf();
  h.flushRaf();
  assert.equal(h.metrics.windowResizeDispatches, resizesBefore + 2);
});

test("YouTube theater hover comments caches storage and skips redundant width/handle writes", async () => {
  const h = createHarness({
    hostname: "www.youtube.com",
    localStorage: { chroModsTheaterCommentsWidth: { left: 420, right: 460 } },
    syncSettings: {
      features: { "theater-mode": true, "fullscreen-transition": false },
      subsettings: { theater: { hoverComments: true, commentsSide: "left" } },
    },
  });

  const flexy = h.document.createElement("ytd-watch-flexy");
  flexy.setAttribute("theater", "");
  const comments = h.document.createElement("ytd-comments");
  flexy.appendChild(comments);
  h.document.body.appendChild(flexy);

  h.boot();
  await h.flushMicrotasks();
  h.flushRaf();

  assert.equal(flexy.style.getPropertyValue("--ytm-comments-panel-width"), "420px");
  const localGetsAfterInit = h.metrics.localStorageGetCalls;
  const styleSetsAfterInit = flexy.style._setCount;

  // Settle timers should not re-write unchanged width styles
  h.flushTimeouts();
  h.flushRaf();
  assert.equal(flexy.style._setCount, styleSetsAfterInit, "settle timers must not rewrite unchanged width");

  // Switching sides uses cached widths without re-reading chrome.storage.local
  h.emitSyncChange({
    features: { "theater-mode": true, "fullscreen-transition": false },
    subsettings: { theater: { hoverComments: true, commentsSide: "right" } },
  });
  await h.flushMicrotasks();
  assert.equal(h.metrics.localStorageGetCalls, localGetsAfterInit, "side switch reuses cached widths");
  assert.equal(flexy.style.getPropertyValue("--ytm-comments-panel-width"), "460px");
});
