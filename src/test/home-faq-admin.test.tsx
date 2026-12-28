import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { initialCms, type Block } from "@/lib/cms";
import { getHomeFaq, regularHomeBlocks } from "@/lib/home-faq";
import { HomeBlocks } from "@/components/admin/CmsDashboard";

const { saveCms } = vi.hoisted(() => ({ saveCms: vi.fn().mockResolvedValue(undefined) }));
vi.mock("@/lib/cms-admin", () => ({
  db: {},
  ensure: vi.fn(),
  readAdminCms: vi.fn(),
  saveCms,
  uploadMedia: vi.fn(),
}));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const extra: Block = {
  id: "original-extra",
  title: "Existing section",
  text: "Retain every word.",
  image: "",
  link: "",
  button: "",
  visible: true,
};

describe("homepage FAQ admin editor", () => {
  it("edits, saves a draft and publishes using the existing CMS key and preserves old extra blocks", async () => {
    const refresh = vi.fn().mockResolvedValue(undefined);
    render(<HomeBlocks source={{ ...initialCms, homeBlocks: [extra] }} refresh={refresh} />);
    const faq = within(screen.getByRole("heading", { name: "Homepage FAQs" }).closest("section")!);
    fireEvent.change(faq.getByLabelText("Question 1"), {
      target: { value: "Can I visit the site?" },
    });
    fireEvent.change(faq.getByLabelText("Answer 1"), {
      target: { value: "Request a visit from the team." },
    });
    fireEvent.click(faq.getByRole("button", { name: "Save draft" }));
    await waitFor(() => expect(saveCms).toHaveBeenCalledTimes(1));
    const [key, draft, published] = saveCms.mock.calls[0]!;
    expect(key).toBe("homeBlocks");
    expect(published).toBe(false);
    expect(getHomeFaq(draft).faqItems[0]!.question).toBe("Can I visit the site?");
    expect(regularHomeBlocks(draft)).toEqual([extra]);
    await waitFor(() => expect(faq.getByRole("button", { name: "Publish changes" })).toBeEnabled());
    fireEvent.click(faq.getByRole("button", { name: "Publish changes" }));
    await waitFor(() => expect(saveCms).toHaveBeenCalledTimes(2));
    expect(saveCms.mock.calls[1]![2]).toBe(true);
    expect(regularHomeBlocks(saveCms.mock.calls[1]![1])).toEqual([extra]);
  });

  it("adds, reorders, duplicates, hides and deletes questions, blocking incomplete published ones", async () => {
    const refresh = vi.fn().mockResolvedValue(undefined);
    const confirm = vi.spyOn(window, "confirm").mockReturnValue(true);
    render(<HomeBlocks source={initialCms} refresh={refresh} />);
    const faq = within(screen.getByRole("heading", { name: "Homepage FAQs" }).closest("section")!);
    fireEvent.click(faq.getByRole("button", { name: "Add FAQ" }));
    expect(faq.getByLabelText("Question 6")).toHaveValue("");
    fireEvent.click(faq.getByRole("button", { name: "Publish changes" }));
    expect(saveCms).not.toHaveBeenCalled();
    fireEvent.change(faq.getByLabelText("Question 6"), { target: { value: "New question?" } });
    fireEvent.change(faq.getByLabelText("Answer 6"), { target: { value: "New answer." } });
    const sixth = within(faq.getByLabelText("Question 6").closest(".aa-card") as HTMLElement);
    fireEvent.click(sixth.getByRole("button", { name: "Move up" }));
    expect(faq.getByLabelText("Question 5")).toHaveValue("New question?");
    const fifth = within(faq.getByLabelText("Question 5").closest(".aa-card") as HTMLElement);
    fireEvent.click(fifth.getByRole("button", { name: "Duplicate" }));
    expect(faq.getByLabelText("Question 7")).toHaveValue("New question?");
    const duplicate = within(faq.getByLabelText("Question 7").closest(".aa-card") as HTMLElement);
    fireEvent.click(duplicate.getByRole("button", { name: "Delete" }));
    expect(faq.queryByLabelText("Question 7")).not.toBeInTheDocument();
    fireEvent.click(fifth.getByLabelText("Visible"));
    fireEvent.click(faq.getByRole("button", { name: "Publish changes" }));
    await waitFor(() => expect(saveCms).toHaveBeenCalledTimes(1));
    const saved = getHomeFaq(saveCms.mock.calls[0]![1]);
    expect(saved.faqItems[4]).toMatchObject({ question: "New question?", visible: false });
    expect(saved.faqItems).toHaveLength(6);
    confirm.mockRestore();
  });
});
