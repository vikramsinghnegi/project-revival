import { fireEvent, render, screen, cleanup } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { ThemeToggle } from "@/components/site/ThemeToggle";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  document.documentElement.removeAttribute("data-aarvana-night");
  localStorage.removeItem("aarvana:theme");
});

it("starts in light mode, persists a selection and can switch back", () => {
  const first = render(<ThemeToggle />);
  const button = () => screen.getByRole("button", {name: "Dark mode"});
  expect(button()).toHaveAttribute("aria-pressed", "false");
  fireEvent.click(button());
  expect(document.documentElement).toHaveAttribute("data-aarvana-night");
  expect(localStorage.getItem("aarvana:theme")).toBe("dark");
  first.unmount();
  document.documentElement.removeAttribute("data-aarvana-night");
  render(<ThemeToggle />);
  expect(button()).toHaveAttribute("aria-pressed", "true");
  fireEvent.click(button());
  expect(document.documentElement).not.toHaveAttribute("data-aarvana-night");
  expect(localStorage.getItem("aarvana:theme")).toBe("light");
});

it("works when the browser blocks storage", () => {
  const blocked = () => { throw new Error("Storage disabled"); };
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(blocked);
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(blocked);
  render(<ThemeToggle />);
  const control = screen.getByRole("button", {name: "Dark mode"});
  fireEvent.click(control);
  expect(control).toHaveAttribute("aria-pressed", "true");
});
