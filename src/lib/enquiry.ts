import { z } from "zod";

import { SITE } from "./site";

export const TIME_SLOTS = ["10 AM – 12 PM", "12 – 2 PM", "2 – 4 PM", "4 – 6 PM"] as const;

export const enquirySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your full name")
    .max(80, "Name must be under 80 characters"),
  mobile: z
    .string()
    .trim()
    .max(20, "Please enter a valid mobile number")
    .refine((v) => {
      const digits = v.replace(/\D/g, "");
      return /^\+?[\d\s-]+$/.test(v) && digits.length >= 10 && digits.length <= 15;
    }, "Please enter a valid mobile number"),
  /** The project's name, as shown in the form. */
  project: z.string().trim().min(1, "Please choose a project").max(80, "Please choose a project"),
  date: z.string().max(40).optional(),
  time: z.string().max(40).optional(),
  message: z.string().trim().max(600, "Message must be under 600 characters").optional(),
  consent: z.boolean().refine((v) => v, "Please give permission to be contacted"),
});

export type Enquiry = z.infer<typeof enquirySchema>;

export function buildWhatsAppMessage(e: Enquiry): string {
  const lines = [
    "Site visit / project enquiry — Aarvana Estates",
    `Project: ${e.project.trim()}`,
    `Name: ${e.name.trim()}`,
    `Mobile: ${e.mobile.trim()}`,
  ];
  if (e.date) lines.push(`Preferred date: ${e.date}`);
  if (e.time) lines.push(`Preferred time (IST): ${e.time}`);
  const message = e.message?.trim();
  if (message) lines.push(`Message: ${message}`);
  lines.push("I agree to be contacted about this enquiry.");
  return lines.join("\n");
}

export function buildWhatsAppUrl(e: Enquiry, number: string = SITE.whatsappNumber): string {
  return `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(buildWhatsAppMessage(e))}`;
}
