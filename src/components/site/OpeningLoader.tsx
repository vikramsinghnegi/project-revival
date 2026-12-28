/**
 * A short, decorative opening sequence, not a measurement of network progress.
 * The static shell script runs before the public page is painted. CSS remains
 * fail-open without JavaScript and automatically hides the overlay if the normal completion script fails.
 *
 * Mutate only the document root (not React-owned loader text) before hydration.
 * RootShell suppresses hydration warnings on that root for these client attributes.
 */
export const OPENING_LOADER_SCRIPT = `(function () {
  var root = document.documentElement;
  var key = "aarvana-opening-seen-v1";
  var frame = 0;
  var holdTimer = 0;
  var exitTimer = 0;
  var safetyTimer = 0;
  var countDuration = 3400;
  var holdDuration = 200;
  var fadeDuration = 400;
  var safetyDuration = 6000;
  var active = false;
  var type = "data-aarvana-opening";

  function finish() {
    if (!active) return;
    active = false;
    window.cancelAnimationFrame(frame);
    window.clearTimeout(holdTimer);
    window.clearTimeout(exitTimer);
    window.clearTimeout(safetyTimer);
    root.removeAttribute(type);
    root.style.removeProperty("--aarvana-opening-number");
    root.style.removeProperty("--aarvana-opening-progress");
    window.removeEventListener("keydown", finish, true);
    window.removeEventListener("pagehide", finish);
    document.removeEventListener("visibilitychange", checkVisibility);
  }
  function checkVisibility() {
    if (document.visibilityState === "hidden") finish();
  }
  try {
    if (/^\\/(admin|auth)(\\/|$)/i.test(window.location.pathname)) return;
    if (document.visibilityState === "hidden") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // If storage is unavailable, skip rather than replaying on every full page load.
    if (window.sessionStorage.getItem(key)) return;
    window.sessionStorage.setItem(key, "1");

    root.style.setProperty("--aarvana-opening-number", "1");
    root.style.setProperty("--aarvana-opening-progress", "0.01");
    active = true;
    root.setAttribute(type, "");
    // Always release the overlay; CSS also has an independent fail-open animation.
    safetyTimer = window.setTimeout(finish, safetyDuration);

    // Start on the first animation frame, not while the HTML is still being parsed.
    // This keeps startup/SSR latency from consuming the visible counting animation.
    var start = null;
    function tick(now) {
      if (!active) return;
      if (start === null) start = now;
      var elapsed = Math.max(0, now - start);
      var fraction = Math.min(1, elapsed / countDuration);
      // Give the document a short chance to finish parsing, without waiting forever
      // for slow images, videos or external resources. This is a visual sequence.
      if (document.readyState === "loading" && elapsed < 5000) {
        fraction = Math.min(fraction, 0.99);
      }
      var number = Math.max(1, Math.floor(fraction * 100));
      root.style.setProperty("--aarvana-opening-number", String(number));
      root.style.setProperty("--aarvana-opening-progress", String(Math.max(0.01, fraction)));
      if (fraction < 1) {
        frame = window.requestAnimationFrame(tick);
      } else {
        // Keep 100% visible briefly; only then start the fade-out.
        holdTimer = window.setTimeout(function () {
          if (!active) return;
          root.setAttribute(type, "exiting");
          exitTimer = window.setTimeout(finish, fadeDuration);
        }, holdDuration);
      }
    }
    frame = window.requestAnimationFrame(tick);
    // Keyboard users and restored browser history must never be trapped by the intro.
    window.addEventListener("keydown", finish, true);
    window.addEventListener("pagehide", finish);
    document.addEventListener("visibilitychange", checkVisibility);
  } catch (_) {
    finish();
  }
})();`;

export function OpeningLoader() {
  return (
    <>
      <div className="aarvana-opening" aria-hidden="true">
        <div className="aarvana-opening-brand">
          <span className="aarvana-opening-name">AARVANA</span>
          <span className="aarvana-opening-subtitle">ESTATES</span>
        </div>
        <div className="aarvana-opening-bottom">
          <div className="aarvana-opening-status">
            <span className="aarvana-opening-label">LOADING</span>
            <span className="aarvana-opening-percent" />
          </div>
          <div className="aarvana-opening-track">
            <span className="aarvana-opening-fill" />
          </div>
        </div>
      </div>
      <script dangerouslySetInnerHTML={{ __html: OPENING_LOADER_SCRIPT }} />
    </>
  );
}
