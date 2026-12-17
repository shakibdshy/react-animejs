// Anime.js v5's engine feeds the requestAnimationFrame timestamp into
// engine.update(time), while timers are keyed off performance.now(). Real
// browsers share one time origin between the two; jsdom's rAF timestamp is
// offset from performance.now(), which makes timing-sensitive tests stall.
const nativeRaf = window.requestAnimationFrame.bind(window);

window.requestAnimationFrame = (callback) =>
  nativeRaf(() => callback(performance.now()));
