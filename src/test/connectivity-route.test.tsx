import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { ConnectivityMap } from "@/components/site/ConnectivityMap";

vi.mock("@/hooks/use-cms", () => ({
  useCopy: () => (id: string, fallback: string) =>
    id === "dharkot.distance.airport" ? "12 km" : fallback,
}));
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
it("retains existing CMS distance overrides and labels unconfirmed projects", () => {
  render(<ConnectivityMap locationLink={<a href="#location">Details</a>} />);
  expect(screen.getByText("12 km")).toBeInTheDocument();
  expect(screen.getByText("Location unverified")).toBeInTheDocument();
  expect(screen.getByRole("link")).toHaveAttribute("href", "#location");
  expect(screen.getAllByRole("button")).toHaveLength(13);
});
it("supports manual exploration and replay with reduced motion", async () => {
  const original = window.matchMedia("all");
  vi.stubGlobal("matchMedia", () => ({ ...original, matches: true }));
  class Observer {
    observe() {}
    disconnect() {}
  }
  vi.stubGlobal("ResizeObserver", Observer);
  vi.stubGlobal("IntersectionObserver", Observer);
  const proto = SVGElement.prototype;
  Object.defineProperties(proto, {
    getTotalLength: { value: () => 1700, configurable: true },
    getPointAtLength: { value: (y: number) => ({ x: 330, y }), configurable: true },
  });
  try {
    render(<ConnectivityMap />);
    fireEvent.click(screen.getByRole("button", { name: "Explore the location" }));
    await waitFor(() => expect(screen.getByRole("slider")).toHaveValue("9"));
    fireEvent.change(screen.getByRole("slider"), { target: { value: "10" } });
    await screen.findByText("10 / 10");
    fireEvent.click(screen.getByText("Replay"));
    await screen.findByText("01 / 10");
    fireEvent.click(screen.getByText("Pause"));
    expect(screen.getByText("Play")).toBeInTheDocument();
  } finally {
    Reflect.deleteProperty(proto, "getTotalLength");
    Reflect.deleteProperty(proto, "getPointAtLength");
  }
});
