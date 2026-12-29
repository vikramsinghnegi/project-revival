import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  defaultHomeFaq,
  getHomeFaq,
  regularHomeBlocks,
  replaceHomeFaq,
  validateHomeFaq,
  visibleFaqItems,
  withHomeFaqOrder,
} from "@/lib/home-faq";
import { initialCms, mergeCms, type Block } from "@/lib/cms";
import { HomeFaq } from "@/components/site/HomeFaq";

vi.mock("@/hooks/use-cms", () => ({
  useCms: () => initialCms,
  useCopy: () => (_key: string, original: string) => original,
  usePhoto: () => (photo: unknown) => photo,
}));

const original: Block = {
  id: "existing",
  title: "Existing extra content",
  text: "Keep this",
  image: "",
  link: "",
  button: "",
  visible: true,
};

afterEach(cleanup);

describe("homepage FAQ with existing CMS data", () => {
  it("preserves existing blocks and any previously saved layout order", () => {
    const initial = mergeCms([{ key: "homeBlocks", data: [original] }]);
    const faq = getHomeFaq(initial.homeBlocks);
    expect(faq.faqItems.length).toBeGreaterThan(0);
    expect(regularHomeBlocks(replaceHomeFaq(initial.homeBlocks, faq))).toEqual([original]);
    expect(withHomeFaqOrder(["projects", "hero", "enquire", "about"])).toEqual([
      "projects",
      "hero",
      "faq",
      "enquire",
      "about",
    ]);
    expect(withHomeFaqOrder(["faq", "hero"])).toEqual(["faq", "hero"]);
  });

  it("round trips edited FAQ data through the existing homeBlocks key", () => {
    const faq = {
      ...defaultHomeFaq(),
      title: "Updated FAQ",
      faqItems: [{ id: "custom", question: "New question?", answer: "New answer.", visible: true }],
    };
    const saved = replaceHomeFaq([original, defaultHomeFaq()], faq);
    const live = mergeCms([{ key: "homeBlocks", data: JSON.parse(JSON.stringify(saved)) }]);
    expect(getHomeFaq(live.homeBlocks)).toEqual(faq);
    expect(regularHomeBlocks(live.homeBlocks)).toEqual([original]);
    expect(getHomeFaq(replaceHomeFaq(saved, { ...faq, faqItems: [] })).faqItems).toEqual([]);
  });

  it("requires complete visible questions and filters hidden entries", () => {
    const faq = defaultHomeFaq();
    faq.faqItems = [{ id: "empty", question: "", answer: "", visible: true }];
    expect(validateHomeFaq(faq)).toMatch(/question and answer/);
    expect(visibleFaqItems(faq)).toEqual([]);
    faq.faqItems = [{ id: "hidden", question: "Hidden", answer: "Hidden answer", visible: false }];
    expect(visibleFaqItems(faq)).toEqual([]);
    expect(validateHomeFaq(faq)).toBe("");
  });

  it("renders a keyboard-accessible accordion using published questions only", () => {
    const faq = defaultHomeFaq();
    faq.faqItems = [
      { id: "visible", question: "Can I visit?", answer: "Request a visit.", visible: true },
      { id: "hidden", question: "Hidden question", answer: "Hidden.", visible: false },
    ];
    const { rerender } = render(<HomeFaq faq={faq} />);
    expect(screen.queryByText("Hidden question")).not.toBeInTheDocument();
    const button = screen.getByRole("button", { name: "Can I visit?" });
    expect(button).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(button);
    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Request a visit.")).toBeVisible();
    fireEvent.click(button);
    expect(button).toHaveAttribute("aria-expanded", "false");
    rerender(<HomeFaq faq={{ ...faq, visible: false }} />);
    expect(screen.queryByText("Can I visit?")).not.toBeInTheDocument();
  });
});
