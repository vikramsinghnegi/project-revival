import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { OpeningLoader, OPENING_LOADER_SCRIPT } from "@/components/site/OpeningLoader";

const key = "aarvana-opening-seen-v1";
const root = document.documentElement;
const run = () => new Function(OPENING_LOADER_SCRIPT)();

describe("Aarvana opening loader", () => {
  let callback: FrameRequestCallback;
  beforeEach(() => {
    vi.useFakeTimers();
    sessionStorage.clear();
    history.replaceState({}, "", "/");
    vi.spyOn(document, "visibilityState", "get").mockReturnValue("visible");
    vi.spyOn(document, "readyState", "get").mockReturnValue("complete");
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      callback = cb;
      return 1;
    });
    vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});
    vi.spyOn(window, "matchMedia").mockReturnValue({ matches: false } as MediaQueryList);
  });
  afterEach(() => {
    window.dispatchEvent(new Event("pagehide"));
    root.removeAttribute("data-aarvana-opening");
    sessionStorage.clear();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });
  it("renders text only and includes a pre-paint script without LLP or image", () => {
    const html = renderToStaticMarkup(<OpeningLoader />);
    expect(html).toContain(">AARVANA<");
    expect(html).toContain(">ESTATES<");
    expect(html).not.toContain("LLP");
    expect(html).not.toContain("<img");
    expect(html).toContain("aria-hidden");
    expect(html).toContain("<script>");
  });
  it("starts at the first frame, counts steadily for 3.4s, holds 100%, then fades", () => {
    run();
    expect(root.hasAttribute("data-aarvana-opening")).toBe(true);
    callback(900); // slow initial paint must not consume the counter
    expect(root.style.getPropertyValue("--aarvana-opening-number")).toBe("1");
    callback(2600);
    expect(root.style.getPropertyValue("--aarvana-opening-number")).toBe("50");
    callback(4299);
    expect(root.style.getPropertyValue("--aarvana-opening-number")).toBe("99");
    callback(4300);
    expect(root.style.getPropertyValue("--aarvana-opening-number")).toBe("100");
    vi.advanceTimersByTime(199);
    expect(root.getAttribute("data-aarvana-opening")).toBe("");
    vi.advanceTimersByTime(1);
    expect(root.getAttribute("data-aarvana-opening")).toBe("exiting");
    vi.advanceTimersByTime(399);
    expect(root.hasAttribute("data-aarvana-opening")).toBe(true);
    vi.advanceTimersByTime(1);
    expect(root.hasAttribute("data-aarvana-opening")).toBe(false);
    expect(root.style.getPropertyValue("--aarvana-opening-progress")).toBe("");
    run();
    expect(root.hasAttribute("data-aarvana-opening")).toBe(false);
  });
  it("waits briefly for the HTML document but never stalls beyond the safety timeout", () => {
    vi.spyOn(document, "readyState", "get").mockReturnValue("loading");
    run();
    callback(100);
    callback(3500);
    expect(root.style.getPropertyValue("--aarvana-opening-number")).toBe("99");
    callback(5100);
    expect(root.style.getPropertyValue("--aarvana-opening-number")).toBe("100");
    vi.advanceTimersByTime(6000);
    expect(root.hasAttribute("data-aarvana-opening")).toBe(false);
  });
  it("does not dismiss prematurely on hydration autofocus", () => {
    run();
    window.dispatchEvent(new Event("focusin"));
    expect(root.hasAttribute("data-aarvana-opening")).toBe(true);
    vi.advanceTimersByTime(6000);
    expect(root.hasAttribute("data-aarvana-opening")).toBe(false);
  });
  it.each(["/admin", "/admin/content", "/auth", "/auth/reset"])(
    "skips private or auth routes: %s",
    (path) => {
      history.replaceState({}, "", path);
      run();
      expect(root.hasAttribute("data-aarvana-opening")).toBe(false);
      expect(sessionStorage.getItem(key)).toBeNull();
    },
  );
  it("skips reduced motion", () => {
    vi.mocked(window.matchMedia).mockReturnValue({ matches: true } as MediaQueryList);
    run();
    expect(root.hasAttribute("data-aarvana-opening")).toBe(false);
  });
  it("skips blocked browser storage", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw Error("denied");
    });
    run();
    expect(root.hasAttribute("data-aarvana-opening")).toBe(false);
  });
  it("dismisses promptly for keyboard users and browser history restoration", () => {
    run();
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab" }));
    expect(root.hasAttribute("data-aarvana-opening")).toBe(false);
    sessionStorage.clear();
    run();
    window.dispatchEvent(new Event("pagehide"));
    expect(root.hasAttribute("data-aarvana-opening")).toBe(false);
  });
});
