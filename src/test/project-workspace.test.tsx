import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { initialCms, newProjectExtra, invalidCmsImages } from "@/lib/cms";
import {
  newWorkspace,
  visibleRows,
  workspaceInvalidLinks,
  workspaceMove,
  workspacePercent,
  type WorkspaceRow,
} from "@/lib/project-workspace";
import { ProjectWorkspaceTabs } from "@/components/site/ProjectWorkspaceTabs";
import { ProjectExtras } from "@/components/admin/CmsDashboard";

const { saveCms } = vi.hoisted(() => ({ saveCms: vi.fn().mockResolvedValue(undefined) }));
vi.mock("@/lib/cms-admin", () => ({
  db: {},
  ensure: vi.fn(),
  readAdminCms: vi.fn(),
  saveCms,
  uploadMedia: vi.fn(),
  registerMedia: vi.fn(),
}));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.restoreAllMocks();
});
const row = (id: string, fields: Record<string, string>, visible = true): WorkspaceRow => ({
  id,
  fields,
  visible,
});

describe("villa workspace", () => {
  it("keeps unconfirmed, hidden or incomplete items out and validates links", () => {
    const w = newWorkspace();
    w.rows.floorPlans = [
      row("missing", { title: "Incomplete" }),
      row("hidden", { title: "Hidden", image: "/plan.jpg" }, false),
      row("valid", { title: "Ground floor", image: "/plan.jpg" }),
    ];
    expect(visibleRows(w, "floorPlans").map((r) => r.id)).toEqual(["valid"]);
    expect(workspaceMove(["a", "b"], 0, 1)).toEqual(["b", "a"]);
    expect(workspacePercent("")).toBeNull();
    expect(workspacePercent("105")).toBeNull();
    expect(workspacePercent("0")).toBe(0);
    w.values["tourUrl"] = "javascript:alert(1)";
    expect(workspaceInvalidLinks(w)).toBe(true);
    w.values["tourUrl"] = "https://example.com/tour";
    expect(workspaceInvalidLinks(w)).toBe(false);
    w.values["cover"] = "javascript:alert(1)";
    expect(invalidCmsImages("projects", { villa: { ...newProjectExtra(), workspace: w } })).toBe(
      true,
    );
  });
  it("renders published details in ordered, nonempty tabs only", () => {
    const w = newWorkspace();
    w.values["propertyType"] = "Independent villa";
    w.specs["plotArea"] = "400 sq yd";
    w.rows.floorPlans = [
      row("plan", { title: "Ground floor", image: "/plan.jpg", area: "1200 sq ft" }),
    ];
    w.rows.amenities = [row("pool", { title: "Private pool" })];
    w.hidden = ["amenities"];
    w.rows.faqs = [row("question", { title: "How to visit?", description: "Contact the team." })];
    w.order = workspaceMove(w.order, 1, -1);
    render(
      <ProjectWorkspaceTabs
        slug="villa"
        extra={{ ...newProjectExtra(), workspace: w }}
        gallery={[]}
        brand={initialCms.brand}
      />,
    );
    expect(screen.getAllByRole("tab").map((t) => t.textContent)).toEqual([
      "Specifications",
      "Overview",
      "Floor plans",
      "FAQs",
    ]);
    expect(screen.getByText("400 sq yd")).toBeInTheDocument();
    fireEvent.mouseDown(screen.getByRole("tab", { name: "Floor plans" }), {
      button: 0,
      ctrlKey: false,
    });
    expect(screen.getByText("Ground floor")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "View full plan" })).toHaveAttribute(
      "href",
      "/plan.jpg",
    );
    expect(screen.queryByText("Private pool")).not.toBeInTheDocument();
  });
  it("edits and publishes upcoming project details without replacing other projects", async () => {
    const other = { ...newProjectExtra(), seoTitle: "Other project" };
    const source = {
      ...initialCms,
      projects: { a: { ...newProjectExtra(), video: "https://example.com/video.mp4" }, b: other },
    };
    render(
      <ProjectExtras
        source={source}
        refresh={async () => undefined}
        projects={[
          { slug: "a", name: "Villa A" },
          { slug: "b", name: "Villa B" },
        ]}
        upcomingOnly
      />,
    );
    fireEvent.change(screen.getByLabelText("Property type"), { target: { value: "Villa" } });
    fireEvent.click(screen.getByRole("button", { name: "Specifications" }));
    fireEvent.change(screen.getByLabelText("Plot area"), { target: { value: "400 sq yd" } });
    fireEvent.click(screen.getByRole("button", { name: "Floor plans" }));
    fireEvent.click(screen.getByRole("button", { name: "Add floor plan" }));
    fireEvent.change(screen.getByLabelText("Floor plan name"), {
      target: { value: "Ground floor" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Duplicate Ground floor" }));
    fireEvent.change(screen.getByLabelText("Floor plan name"), {
      target: { value: "First floor" },
    });
    expect(screen.getByLabelText("Visible on website")).not.toBeChecked();
    fireEvent.click(screen.getByRole("button", { name: "Move up First floor" }));
    vi.spyOn(window, "confirm").mockReturnValue(true);
    fireEvent.click(screen.getByRole("button", { name: "Delete Ground floor" }));
    expect(screen.queryByRole("button", { name: "Edit Ground floor" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Save draft" }));
    await waitFor(() => expect(saveCms).toHaveBeenCalled());
    const args = saveCms.mock.calls[0]!;
    expect(args[0]).toBe("projects");
    expect(args[1]).toMatchObject({
      a: {
        video: "https://example.com/video.mp4",
        workspace: {
          values: { propertyType: "Villa" },
          specs: { plotArea: "400 sq yd" },
          rows: { floorPlans: [{ visible: false, fields: { title: "First floor" } }] },
        },
      },
      b: other,
    });
    fireEvent.click(screen.getByRole("button", { name: "Publish changes" }));
    await waitFor(() => expect(saveCms).toHaveBeenCalledTimes(2));
    fireEvent.change(screen.getByLabelText("Select project"), { target: { value: "b" } });
    expect(screen.getByLabelText("Property type")).toHaveValue("");
  });
});
