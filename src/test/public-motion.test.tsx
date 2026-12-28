import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  discreteWheelDistance,
  PublicMotion,
  scrollProgress,
} from "@/components/site/PublicMotion";

function media(matches: boolean) {
  return {
    matches,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  };
}

describe("public motion", () => {
  let reduced: ReturnType<typeof media>;
  let fine: ReturnType<typeof media>;
  beforeEach(() => {
    reduced = media(false);
    fine = media(true);
    vi.stubGlobal(
      "matchMedia",
      vi.fn((q: string) => (q.includes("reduced") ? reduced : fine)),
    );
    vi.stubGlobal(
      "requestAnimationFrame",
      vi.fn(() => 1),
    );
    vi.stubGlobal("cancelAnimationFrame", vi.fn());
  });
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });
  it("clamps progress and handles short pages", () => {
    expect(scrollProgress(250, 1000, 500)).toBe(0.5);
    expect(scrollProgress(1000, 1000, 500)).toBe(1);
    expect(scrollProgress(-10, 1000, 500)).toBe(0);
    expect(scrollProgress(0, 500, 500)).toBe(0);
  });
  it("only eases discrete wheel steps, not trackpad or page gestures", () => {
    expect(discreteWheelDistance(0, 100)).toBe(100);
    expect(discreteWheelDistance(0, -120)).toBe(-120);
    expect(discreteWheelDistance(1, 3)).toBe(108);
    expect(discreteWheelDistance(0, 5.3)).toBe(0);
    expect(discreteWheelDistance(2, 1)).toBe(0);
  });
  it("mounts decorative controls, hides them for reduced motion, and cleans up on navigation", () => {
    const { getByTestId, rerender, unmount } = render(
      <PublicMotion pathname="/" />,
    );
    expect(getByTestId("scroll-progress").parentElement).toHaveAttribute(
      "aria-hidden",
      "true",
    );
    expect(document.documentElement).toHaveAttribute("data-aarvana-motion");
    reduced.matches = true;
    const callback = reduced.addEventListener.mock.calls[0]?.[1];
    if (!callback) throw new Error("Missing preference listener");
    act(() => callback());
    expect(document.documentElement).not.toHaveAttribute("data-aarvana-motion");
    reduced.matches = false;
    rerender(<PublicMotion pathname="/about" />);
    expect(reduced.removeEventListener).toHaveBeenCalled();
    expect(document.documentElement).toHaveAttribute("data-aarvana-motion");
    unmount();
    expect(document.documentElement).not.toHaveAttribute("data-aarvana-motion");
  });
  it("shows cursor only for a mouse, expands over a link, and hides on keyboard or editable fields", () => {
    const { getByTestId, getByText, getByRole } = render(
      <>
        <PublicMotion pathname="/" />
        <a href="/about">About</a>
        <input aria-label="Name" />
      </>,
    );
    const cursor = getByTestId("motion-cursor");
    const pointer = (target: Element, type: string) => {
      const event = new MouseEvent("pointermove", {
        bubbles: true,
        clientX: 50,
        clientY: 60,
      });
      Object.defineProperty(event, "pointerType", { value: type });
      fireEvent(target, event);
    };
    pointer(getByText("About"), "mouse");
    expect(cursor).toHaveAttribute("data-visible");
    expect(cursor).toHaveAttribute("data-interactive");
    expect(cursor.style.transform).toContain("50px, 60px");
    fireEvent.keyDown(window, { key: "Tab" });
    expect(cursor).not.toHaveAttribute("data-visible");
    pointer(getByRole("textbox"), "mouse");
    expect(cursor).not.toHaveAttribute("data-visible");
    pointer(getByText("About"), "touch");
    expect(cursor).not.toHaveAttribute("data-visible");
  });
});
