import type { Block, FaqItem } from "./cms";
import { isReservedHomeBlock } from "./home-growth";

export type HomeFaq = Block & { kind: "home-faq"; faqItems: FaqItem[] };

const defaults = [
  [
    "Where are your projects located?",
    "Aarvana Estates presents projects in the Dehradun region of Uttarakhand. Explore our project pages or contact our team for the exact locations.",
  ],
  [
    "How can I arrange a site visit?",
    "Complete the site visit request form and share your preferred date and time. The team will contact you to confirm the arrangements.",
  ],
  [
    "How can I check pricing and availability?",
    "Please contact the project team for the latest confirmed pricing, availability and project details.",
  ],
  [
    "Are the project images photographs of completed properties?",
    "The website includes artist impressions of proposed developments. Layouts, views, landscaping and specifications are indicative and should be confirmed with the project team.",
  ],
  [
    "Do I need to pay to request a site visit?",
    "No payment is required to request a site visit through this website. A visit is confirmed only when the project team responds.",
  ],
];

export function defaultHomeFaq(): HomeFaq {
  return {
    id: "aarvana-home-faq",
    kind: "home-faq",
    title: "Your questions, answered.",
    text: "Find helpful information about our projects and arranging your visit.",
    image: "",
    link: "",
    button: "",
    visible: true,
    faqItems: defaults.map(([question, answer], i) => ({
      id: "aarvana-faq-" + i,
      question: question!,
      answer: answer!,
      visible: true,
    })),
  };
}

export function getHomeFaq(blocks: Block[]): HomeFaq {
  const saved = blocks.find((b) => b.kind === "home-faq");
  if (!saved) return defaultHomeFaq();
  return {
    ...saved,
    kind: "home-faq",
    faqItems: Array.isArray(saved.faqItems) ? saved.faqItems : [],
  };
}

export function regularHomeBlocks(blocks: Block[]) {
  return blocks.filter((b) => !isReservedHomeBlock(b));
}

/** Update the reserved record without altering any of the existing content blocks. */
export function replaceHomeFaq(blocks: Block[], faq: HomeFaq): Block[] {
  if (!blocks.some((b) => b.kind === "home-faq")) return [...blocks, faq];
  return blocks.map((b) => (b.kind === "home-faq" ? faq : b));
}

/** Older saved layouts have no FAQ key. Insert before enquiry, preserving all other order. */
export function withHomeFaqOrder(order: string[]) {
  if (order.includes("faq")) return order;
  const result = [...order];
  const at = result.indexOf("enquire");
  result.splice(at === -1 ? result.length : at, 0, "faq");
  return result;
}

export function visibleFaqItems(faq: HomeFaq) {
  if (!faq.visible) return [];
  return faq.faqItems.filter(
    (item) =>
      item &&
      item.visible === true &&
      typeof item.id === "string" &&
      item.id &&
      typeof item.question === "string" &&
      item.question.trim() &&
      typeof item.answer === "string" &&
      item.answer.trim(),
  );
}

export function validateHomeFaq(faq: HomeFaq) {
  if (faq.visible && !faq.title.trim()) return "Enter a heading for the visible FAQ section.";
  if (faq.faqItems.length > 60) return "Use no more than 60 FAQ entries.";
  if (new Set(faq.faqItems.map((item) => item.id)).size !== faq.faqItems.length)
    return "FAQ entries must have unique IDs.";
  if (faq.faqItems.some((item) => item.visible && (!item.question.trim() || !item.answer.trim())))
    return "Enter both a question and answer for each visible FAQ.";
  if (faq.faqItems.some((item) => item.question.length > 180 || item.answer.length > 1800))
    return "Questions may contain 180 characters and answers 1,800 characters.";
  return "";
}
