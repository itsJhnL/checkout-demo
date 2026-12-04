// Lightweight analytics helper (added last sprint so tracking never slows the UI).
// Queues events and sends them when the browser is idle.
window.trackEvent = function trackEvent(name, props) {
  requestIdleCallback(() => {
    navigator.sendBeacon?.('/api/events', JSON.stringify({ name, props, ts: Date.now() }));
  });
};
