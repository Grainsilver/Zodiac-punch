import { z } from "zod";
import { SIGN_SLUGS } from "./zodiac";
import { US_STATES } from "./us-states";

// One schema shared by the server action (source of truth) and the form UI.
export const LEAD_CATEGORIES = ["waitlist", "wholesale", "event"] as const;
export type LeadCategory = (typeof LEAD_CATEGORIES)[number];

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v ? v : undefined));

export const leadSchema = z
  .object({
    category: z.enum(LEAD_CATEGORIES),
    fullName: z.string().trim().min(2, "Please enter your name").max(120),
    email: z.email("Please enter a valid email").trim().toLowerCase().max(254),
    state: z.enum(US_STATES, { error: "Please choose your state" }),
    sign: z.enum(SIGN_SLUGS).optional(),
    company: optionalText(160),
    message: optionalText(2000),
    isAdult: z.literal("on", { error: "You must confirm you are 21 or older" }),
    marketingConsent: z
      .literal("on")
      .optional()
      .transform((v) => v === "on"),
  })
  .refine((d) => d.category === "waitlist" || !!d.company, {
    path: ["company"],
    message: "Please enter your business or event name",
  });

export type LeadInput = z.infer<typeof leadSchema>;

export type FormState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Partial<Record<string, string[]>>;
  values?: Record<string, string>; // echoed back so a failed submit keeps what was typed
};
