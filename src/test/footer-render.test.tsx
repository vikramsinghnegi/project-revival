import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { initialCms } from "@/lib/cms";
import { Footer } from "@/components/site/Footer";
import type { ReactNode } from "react";

vi.mock("@/hooks/use-cms", () => ({
  useCms: () => ({
    ...initialCms,
    pages: [
      { slug: "privacy", title: "Privacy Policy", published: true },
      { slug: "project-disclosures", title: "Project Disclosures", published: true },
      { slug: "cookie-policy", title: "Cookie Policy", published: false },
    ],
    contact: {
      ...initialCms.contact,
      phone: "+91 11111 22222",
      whatsapp: "919876543210",
      email: "info@example.com",
      region: "Uttarakhand",
      map: "https://maps.google.com/",
    },
    social: [
      { label: "Instagram", url: "instagram.com/aarvana", enabled: true },
      { label: "Facebook", url: "facebook.com/aarvana", enabled: false },
      { label: "YouTube", url: "", enabled: true },
    ],
  }),
}));
vi.mock("@/hooks/use-projects", () => ({ useProjects: () => [] }));
vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, children }: { to: string; children: ReactNode }) => <a href={to}>{children}</a>,
}));

describe("footer presentation", () => {
  it("shows correct independent contact links and enabled social icons", () => {
    render(<Footer />);
    expect(screen.getByRole("link", { name: "+91 11111 22222" })).toHaveAttribute(
      "href",
      "tel:+911111122222",
    );
    expect(screen.getByRole("link", { name: "WhatsApp +919876543210" })).toHaveAttribute(
      "href",
      "https://wa.me/919876543210",
    );
    expect(screen.getByRole("link", { name: "info@example.com" })).toHaveAttribute(
      "href",
      "mailto:info@example.com",
    );
    expect(screen.getByRole("link", { name: "Instagram" })).toHaveAttribute(
      "href",
      "https://instagram.com/aarvana",
    );
    expect(screen.queryByRole("link", { name: "Facebook" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "YouTube" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "View map" })).toHaveAttribute(
      "href",
      "https://maps.google.com/",
    );
    expect(screen.queryByRole("link", { name: "Admin" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Journal" })).toHaveAttribute("href", "/blog");
    expect(screen.getByRole("link", { name: "Privacy Policy" })).toHaveAttribute(
      "href",
      "/pages/privacy",
    );
    expect(screen.getByRole("link", { name: "Project Disclosures" })).toHaveAttribute(
      "href",
      "/pages/project-disclosures",
    );
    expect(screen.queryByRole("link", { name: "Privacy" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Cookie Policy" })).not.toBeInTheDocument();
    expect(screen.queryByText("Project disclosure.")).not.toBeInTheDocument();
    expect(
      screen.queryByText(/Nothing on this website is a property offer/),
    ).not.toBeInTheDocument();
    expect(screen.getByTestId("footer-wordmark")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByRole("contentinfo").querySelector(".aarvana-footer-closing")).not.toBeNull();
  });
});
