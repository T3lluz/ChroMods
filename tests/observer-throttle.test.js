import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source = readFileSync(new URL("../scripts/observer-throttle.js", import.meta.url), "utf8");

function page() {
  let time = 1000;
  let timers = [];
  const live = [];
  class MutationObserver {
    constructor(callback) { this.callback = callback; live.push(this); }
    observe() {}
    disconnect() { this.stopped = true; }
  }
  const window = {
    MutationObserver,
    performance: { now: () => time },
    setTimeout: (fn, ms, ...args) => timers.push({ at: time + ms, fn, args }),
    clearTimeout: (id) => { if (id) timers[id - 1] = null; },
  };
  const document = { documentElement: {}, body: {} };
  vm.runInNewContext(source, { window, document });
  return {
    window, document,
    mutate: () => live.forEach((o) => o.stopped || o.callback.call(o, [{}], o)),
    advance(ms) {
      time += ms;
      timers.forEach((t, i) => { if (t && t.at <= time) { timers[i] = null; t.fn(...t.args); } });
    },
  };
}
const ALL = { childList: true, subtree: true };

test("a page-wide callback that ignores its records runs at most every 250 ms", () => {
  const p = page();
  let runs = 0;
  new p.window.MutationObserver(() => { runs++; }).observe(p.document, ALL);
  p.mutate();
  assert.equal(runs, 1, "the first change is handled at once");
  for (let i = 0; i < 30; i++) { p.advance(7); p.mutate(); }
  assert.equal(runs, 1);
  p.advance(250);
  assert.equal(runs, 2, "a final run follows the last change");
  p.advance(1000);
  assert.equal(runs, 2, "it stays idle when nothing changes");
});

test("observers that read their records or watch one element are left alone", () => {
  const p = page();
  let reads = 0;
  let narrow = 0;
  new p.window.MutationObserver((records) => { reads += records.length; }).observe(p.document, ALL);
  new p.window.MutationObserver(() => { narrow++; }).observe(p.document.body, ALL);
  for (let i = 0; i < 5; i++) p.mutate();
  assert.equal(reads, 5);
  assert.equal(narrow, 5);
});

test("disconnect cancels the pending run", () => {
  const p = page();
  let runs = 0;
  const observer = new p.window.MutationObserver(() => { runs++; });
  observer.observe(p.document, ALL);
  p.mutate();
  p.mutate();
  observer.disconnect();
  p.advance(1000);
  assert.equal(runs, 1);
});

test("it stays outermost when another extension replaces MutationObserver", () => {
  const p = page();
  const Inner = p.window.MutationObserver;
  p.window.MutationObserver = new Proxy(Inner, {
    construct: (target, [callback], newTarget) =>
      Reflect.construct(target, [function (records, self) { callback.call(this, records, self); }], newTarget),
  });
  let runs = 0;
  new p.window.MutationObserver(() => { runs++; }).observe(p.document, ALL);
  for (let i = 0; i < 5; i++) p.mutate();
  assert.equal(runs, 1);
});
