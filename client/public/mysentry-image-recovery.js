/* Same-origin image recovery only. No analytics, visitor storage or image substitutions. */
(function () {
  if (window.__mysentryImageRecovery) return;
  window.__mysentryImageRecovery = true;
  var states = new WeakMap();
  var origin = location.origin;
  var criticalReady;
  function safe(url) {
    try { var parsed = new URL(url, location.href); return parsed.origin === origin && /^\/(performance-art|assets|images|manus-storage)\//.test(parsed.pathname) ? parsed.href : ''; }
    catch (_) { return ''; }
  }
  function state(image) {
    if (!states.has(image)) states.set(image, { attempts: 0, tried: new Set(), defaultSource: image.getAttribute('src') || '' });
    return states.get(image);
  }
  function recover(image) {
    if (!image || image.tagName !== 'IMG') return;
    var current = state(image);
    if (current.attempts >= 2 || navigator.onLine === false) return;
    var failed = safe(image.currentSrc || image.src);
    if (failed) current.tried.add(failed);
    var candidates = [current.defaultSource, image.getAttribute('data-image-fallback')];
    var replacement = '';
    for (var i = 0; i < candidates.length; i++) {
      var candidate = safe(candidates[i]);
      if (candidate && !current.tried.has(candidate)) { replacement = candidate; break; }
    }
    // One cache-bypassing retry is useful for an interrupted original request.
    if (!replacement && current.attempts === 0 && failed) {
      var retry = new URL(failed); retry.searchParams.set('mysentry-image-retry', '1'); replacement = retry.href;
    }
    if (!replacement) return;
    current.attempts++; current.tried.add(replacement);
    image.removeAttribute('srcset'); image.loading = 'eager';
    image.src = replacement;
  }
  function warm(image, visible) {
    if (!image || image.dataset.deferredSrc || image.complete && image.naturalWidth > 0) return;
    state(image);
    image.fetchPriority = visible ? 'high' : 'low';
    image.loading = 'eager';
    if (image.complete && image.naturalWidth === 0) recover(image);
  }
  function near(image, margin) {
    var rect = image.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0 && rect.bottom > -margin && rect.top < innerHeight + margin;
  }
  function init() {
    var all = document.querySelectorAll('img');
    all.forEach(function (image) {
      state(image);
      if (image.getAttribute('src') && image.complete && !image.naturalWidth) recover(image);
    });
    var critical = Array.from(document.querySelectorAll('.brand img,#heroDevice img'));
    criticalReady = Promise.all(critical.map(function (image) {
      if (image.complete && image.naturalWidth) return Promise.resolve();
      return new Promise(function (resolve) {
        image.addEventListener('load', resolve, { once: true });
        image.addEventListener('error', resolve, { once: true });
      });
    }));
    // These images are static section visuals, not the hidden carousel neighbors.
    var images = document.querySelectorAll('#ring img,#support img,.feature img:not(.scene-art)');
    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var image = entry.target;
          if (near(image, 0)) warm(image, true);
          else criticalReady.then(function () {
            if (!document.hidden && !(navigator.connection && navigator.connection.saveData) && near(image, 1000)) warm(image, false);
          });
        });
      }, { rootMargin: '1000px 0px' });
      var visibleObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) { if (entry.isIntersecting) warm(entry.target, true); });
      });
      images.forEach(function (image) { observer.observe(image); visibleObserver.observe(image); });
    } else images.forEach(function (image) { image.loading = 'eager'; });
    window.addEventListener('online', function () {
      all.forEach(function (image) { if (near(image, 0) && image.complete && !image.naturalWidth) recover(image); });
    });
  }
  document.addEventListener('error', function (event) { recover(event.target); }, true);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
