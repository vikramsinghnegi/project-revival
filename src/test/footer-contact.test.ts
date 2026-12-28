import { describe, expect, it } from "vitest";
import {
  contactEmail,
  phoneDigits,
  publishedSocial,
  socialUrl,
  telUrl,
} from "@/lib/footer-contact";

describe("footer contact details", () => {
  it("supports links entered without protocol and blocks unsafe or malformed links", () => {
    expect(socialUrl(" www.instagram.com/aarvana ")).toBe("https://www.instagram.com/aarvana");
    expect(socialUrl("javascript:alert(1)")).toBe("");
    expect(socialUrl("https://user:secret@example.com")).toBe("");
    expect(socialUrl("not a url")).toBe("");
    expect(socialUrl("")).toBe("");
  });
  it("renders only enabled valid social profiles and identifies platforms", () => {
    expect(
      publishedSocial([
        { label: "Instagram", url: "instagram.com/aarvana", enabled: true },
        { label: "Facebook", url: "facebook.com/aarvana", enabled: false },
        { label: "YouTube", url: "", enabled: true },
        { label: "", url: "https://linkedin.com/company/aarvana", enabled: true },
      ]),
    ).toEqual([
      { label: "Instagram", url: "https://instagram.com/aarvana", platform: "Instagram" },
      { label: "LinkedIn", url: "https://linkedin.com/company/aarvana", platform: "LinkedIn" },
    ]);
  });
  it("preserves international number formatting for calls and strips WA punctuation", () => {
    expect(telUrl("+91 97580 88890")).toBe("tel:+919758088890");
    expect(phoneDigits("+91 97580 88890")).toBe("919758088890");
    expect(phoneDigits("")).toBe("");
    expect(telUrl("invalid")).toBe("");
  });
  it("normalizes email addresses without allowing mailto query injection", () => {
    expect(contactEmail(" mailto:info@aarvanaestates.com ")).toBe("info@aarvanaestates.com");
    expect(contactEmail("info@example.com?bcc=another@example.com")).toBe("");
  });
});
