import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { EnquiryForm } from "@/components/site/EnquiryForm";
import { initialCms } from "@/lib/cms";

const { rpc } = vi.hoisted(() => ({ rpc: vi.fn().mockResolvedValue({ error: null }) }));
vi.mock("@/lib/cms-admin", () => ({ db: { rpc } }));
vi.mock("@/hooks/use-cms", () => ({ useCms: () => initialCms }));
vi.mock("@/hooks/use-projects", () => ({
  useProjects: () => [{ slug: "aurelia", name: "Aurelia Villa" }],
}));

beforeEach(() => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
      unobserve() {}
    },
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe("compact enquiry layout", () => {
  it("keeps all original inputs, validates consent, and sends the same cloud RPC payload", async () => {
    render(<EnquiryForm defaultProject="Aurelia Villa" />);
    const submit = screen.getByRole("button", { name: "Request a Site Visit" });
    fireEvent.click(submit);
    expect(rpc).not.toHaveBeenCalled();
    expect(screen.getByText("Please give permission to be contacted")).toBeVisible();
    expect(screen.getByRole("button", { name: "Preferred date" })).toBeVisible();
    expect(screen.getByRole("combobox", { name: "Preferred time (IST)" })).toBeVisible();
    fireEvent.change(screen.getByLabelText("Full name *"), {
      target: { value: "Example Visitor" },
    });
    fireEvent.change(screen.getByLabelText("Mobile number *"), { target: { value: "9999999999" } });
    fireEvent.change(screen.getByLabelText("Email (optional)"), {
      target: { value: "visitor@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Message (optional)"), {
      target: { value: "Request details." },
    });
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(submit);
    await waitFor(() => expect(rpc).toHaveBeenCalledTimes(1));
    expect(rpc).toHaveBeenCalledWith("aarvana_submit_enquiry", {
      p: expect.objectContaining({
        name: "Example Visitor",
        mobile: "9999999999",
        email: "visitor@example.com",
        project: "Aurelia Villa",
        message: "Request details.",
        consent: true,
      }),
    });
    expect(await screen.findByText("Your enquiry has been saved.")).toBeVisible();
    expect(screen.getByRole("link", { name: "Continue on WhatsApp" })).toHaveAttribute(
      "href",
      expect.stringContaining("https://wa.me/"),
    );
  });
});
