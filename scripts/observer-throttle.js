/* Runs in YouTube's own world, before its scripts.

   Ad blockers add a watchdog to the watch page: a MutationObserver on the whole
   document that calls getStatsForNerds() after every DOM change. YouTube
   rewrites the seek tooltip on each pointer move, so scrubbing ran it once per
   frame, about 1 ms each time.

   Only observers that watch the whole document AND whose callback takes no
   arguments are slowed down. Such a callback just asks "did anything change?",
   so running it at most four times a second loses nothing: the first change is
   still handled at once, and a final run always follows the last one. */
(() => {
  const INTERVAL_MS = 250;
  const { setTimeout, clearTimeout, performance } = window;
  const later = setTimeout.bind(window);
  const cancel = clearTimeout.bind(window);
  const now = performance.now.bind(performance);

  const watchesWholePage = (target, options) =>
    (target === document || target === document.documentElement) &&
    Boolean(options?.childList && options.subtree);

  function wrap(Observer) {
    if (typeof Observer !== "function") return Observer;
    return new Proxy(Observer, {
      construct(target, args, newTarget) {
        const callback = args[0];
        if (typeof callback !== "function" || callback.length !== 0) {
          return Reflect.construct(target, args, newTarget);
        }

        let wholePage = false;
        let timer = 0;
        let lastRun = -Infinity;
        let pending = [];

        const run = (observer) => {
          timer = 0;
          lastRun = now();
          const records = pending;
          pending = [];
          callback.call(observer, records, observer);
        };

        const observer = Reflect.construct(
          target,
          [
            (records, self) => {
              if (!wholePage) return callback.call(self, records, self);
              pending = pending.concat(records);
              if (timer) return;
              const wait = lastRun + INTERVAL_MS - now();
              if (wait <= 0) run(self);
              else timer = later(run, wait, self);
            },
          ],
          newTarget
        );

        const { observe, disconnect } = observer;
        observer.observe = function (node, options) {
          wholePage ||= watchesWholePage(node, options);
          return observe.call(this, node, options);
        };
        observer.disconnect = function () {
          cancel(timer);
          timer = 0;
          pending = [];
          wholePage = false;
          return disconnect.call(this);
        };
        return observer;
      },
    });
  }

  // Password managers replace window.MutationObserver too. Re-wrapping whatever
  // they assign keeps this outermost no matter which extension loads first.
  let current = wrap(window.MutationObserver);
  Object.defineProperty(window, "MutationObserver", {
    configurable: true,
    enumerable: false,
    get: () => current,
    set: (value) => {
      current = value === current ? value : wrap(value);
    },
  });
})();
