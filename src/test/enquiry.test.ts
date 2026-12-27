import { describe, expect, it } from "vitest";

import { buildWhatsAppUrl, enquirySchema } from "@/lib/enquiry";

const valid = {
  name: "Divya Aggarwal",
  mobile: "+91 98765 43210",
  project: "Dharkot Ridge",
  date: "Sat, 2 Jan 2027",
  time: "10 AM – 12 PM",
  message: "Would like to see the villa layout",
  consent: true,
};

describe("site visit enquiry", () => {
  it("requires full name and mobile number", () => {
    expect(enquirySchema.safeParse({ ...valid, name: "" }).success).toBe(false);
    expect(enquirySchema.safeParse({ ...valid, mobile: "12345" }).success).toBe(false);
    expect(enquirySchema.safeParse(valid).success).toBe(true);
  });

  it("requires explicit consent to be contacted", () => {
    expect(enquirySchema.safeParse({ ...valid, consent: false }).success).toBe(false);
  });

  it("treats date, time and message as optional", () => {
    const { name, mobile, project, consent } = valid;
    expect(enquirySchema.safeParse({ name, mobile, project, consent }).success).toBe(true);
  });

  it("requires a project and accepts projects added later", () => {
    expect(enquirySchema.safeParse({ ...valid, project: "" }).success).toBe(false);
    const url = buildWhatsAppUrl(enquirySchema.parse({ ...valid, project: "Aurelia Villa – Thanno" }));
    expect(decodeURIComponent(url)).toContain("Project: Aurelia Villa – Thanno");
  });

  it("opens WhatsApp to +91 9758088890 with the entered details", () => {
    const url = buildWhatsAppUrl(enquirySchema.parse(valid));
    expect(url.startsWith("https://wa.me/919758088890?text=")).toBe(true);
    const text = decodeURIComponent(url.split("text=")[1] ?? "");
    expect(text).toContain("Project: Dharkot Ridge");
    expect(text).toContain("Name: Divya Aggarwal");
    expect(text).toContain("Mobile: +91 98765 43210");
    expect(text).toContain("Preferred date: Sat, 2 Jan 2027");
    expect(text).toContain("Preferred time (IST): 10 AM – 12 PM");
  });
});
