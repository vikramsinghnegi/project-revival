import type { ReactNode, ComponentType } from "react";
import { render, screen } from "@testing-library/react";
import { it, expect, vi } from "vitest";
import { initialCms } from "@/lib/cms";
import { Route } from "@/routes/about";

const cms = {
  ...initialCms,
  photos: { "about-who-main": "/balcony.jpg", "about-who-small": "/garden.jpg" },
  copy: { "about.1": "Our hillside story" } as Record<string, string>,
  dharkot: { ...initialCms.dharkot, visible: true },
};

vi.mock("@/hooks/use-cms", () => ({
  useCms: () => cms,
  useCopy: () => (key: string, fallback: string) => cms.copy[key] ?? fallback,
  usePhoto: () => (photo: unknown) => photo,
}));
vi.mock("@/hooks/use-projects", () => ({ useProjects: () => [] }));
vi.mock("@tanstack/react-router", async (importOriginal) => ({
  ...await importOriginal<typeof import("@tanstack/react-router")>(),
  Link: ({ to, children }: { to: string; children: ReactNode }) => <a href={to}>{children}</a>,
}));

it("keeps separate About photos and removes the project promotion when hidden", () => {
  const About = Route.options.component as ComponentType;
  const { container, rerender } = render(<About />);
  expect(screen.getByRole("heading", { name: "Our hillside story" })).toBeInTheDocument();
  expect(container.querySelector('img[src="/balcony.jpg"]')).toBeInTheDocument();
  expect(container.querySelector('a[href="/projects/dharkot-ridge"] img[src="/garden.jpg"]')).toBeInTheDocument();
  expect(screen.getByText("Explore Our Projects")).toHaveAttribute("href", "#about-projects");
  expect(container.querySelector("#about-projects")).toBeInTheDocument();
  expect(screen.getByText(/Aarvana Estates is a Dehradun-based real estate practice/)).toBeInTheDocument();
  cms.copy["about.17"] = "Edited principle";
  rerender(<About />);
  expect(screen.getByText("Edited principle")).toBeInTheDocument();
  cms.dharkot.visible = false;
  rerender(<About />);
  expect(screen.queryByText("Featured Project")).not.toBeInTheDocument();
  expect(container.querySelector('img[src="/balcony.jpg"]')).toBeInTheDocument();
});
