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
    vi.spyOn(window, "performance", "get").mockReturnValue({ now: () => 0 } as Performance);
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
  it("runs 1–100 over 2.1 seconds, releases after 2.5s and never repeats in the same tab session", () => {
    run();
    expect(root.hasAttribute("data-aarvana-opening")).toBe(true);
    expect(root.style.getPropertyValue("--aarvana-opening-number")).toBe("1");
    callback(1050);
    expect(root.style.getPropertyValue("--aarvana-opening-number")).toBe("50");
    callback(2100);
    expect(root.style.getPropertyValue("--aarvana-opening-number")).toBe("100");
    vi.advanceTimersByTime(2500);
    expect(root.hasAttribute("data-aarvana-opening")).toBe(false);
    expect(root.style.getPropertyValue("--aarvana-opening-progress")).toBe("");
    run();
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
