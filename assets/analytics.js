/* Analytics integration — prepared 2026-12-12, DISABLED until TANG fills the ID.
 *
 * Recommended service: Umami Cloud (Hobby plan is free for 1 website /
 * 100k events per month, cookieless, custom events with properties).
 * To enable: sign up at umami.is, add website tzm1111.github.io/jamal-tzbaby,
 * copy the Website ID into UMAMI_WEBSITE_ID below, push. Nothing else changes.
 * China accessibility of cloud.umami.is is unverified; if the script is
 * blocked for mainland visitors, events simply do not fire (no page impact).
 *
 * What is measured once enabled (reading and playback kept separate):
 *  - pageview            (Umami automatic)
 *  - engaged_bucket      heartbeat buckets 15/30/60/120/300s of visible,
 *                        recently-interacted time; median dwell is derived
 *                        from bucket counts, capped to exclude idle tabs
 *  - next_article_click  related-reading / trilogy / latest-card clicks
 *  - play_session        first actual audio play per page
 * No cookies, no personal data, no fingerprinting in this file.
 */
(function () {
  var UMAMI_WEBSITE_ID = ''; /* <-- TANG: paste Umami Website ID here to enable */
  var queue = [];
  window.JamalAnalytics = {
    track: function (name, props) {
      if (!UMAMI_WEBSITE_ID) return;
      if (window.umami && window.umami.track) window.umami.track(name, props || {});
      else queue.push([name, props || {}]);
    }
  };
  if (!UMAMI_WEBSITE_ID) return;

  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://cloud.umami.is/script.js';
  s.setAttribute('data-website-id', UMAMI_WEBSITE_ID);
  s.onload = function () {
    queue.forEach(function (q) { window.umami.track(q[0], q[1]); });
    queue = [];
  };
  document.head.appendChild(s);

  /* next-article clicks */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('.series-nav a, .latest-card, .series-hook a');
    if (a) window.JamalAnalytics.track('next_article_click', { to: a.getAttribute('href') || '' });
  });

  /* first real playback per page (capture: media events do not bubble) */
  var played = false;
  document.addEventListener('play', function () {
    if (played) return; played = true;
    window.JamalAnalytics.track('play_session', { path: location.pathname });
  }, true);

  /* engaged-time heartbeat buckets */
  var buckets = [15, 30, 60, 120, 300], fired = {}, engaged = 0, lastAct = Date.now();
  ['scroll', 'click', 'keydown', 'touchstart'].forEach(function (ev) {
    document.addEventListener(ev, function () { lastAct = Date.now(); }, { passive: true });
  });
  setInterval(function () {
    if (document.hidden) return;
    if (Date.now() - lastAct > 60000) return; /* idle tab does not count */
    engaged += 5;
    buckets.forEach(function (b) {
      if (engaged >= b && !fired[b]) {
        fired[b] = true;
        window.JamalAnalytics.track('engaged_bucket', { seconds: b, path: location.pathname });
      }
    });
  }, 5000);
})();
