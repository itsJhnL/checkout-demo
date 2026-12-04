// Lightweight analytics helper (added last sprint so tracking never slows the UI).
// Queues events and sends them when the browser is idle.
window.trackEvent = function trackEvent(name, props) {
  const send = () => {
    try {
      navigator.sendBeacon?.('/api/events', JSON.stringify({ name, props, ts: Date.now() }));
    } catch {
      // Tracking is best-effort; never let it surface to the page.
    }
  };
  // Safari has no requestIdleCallback, so fall back to a timer there.
  if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(send);
  else setTimeout(send, 0);
};
