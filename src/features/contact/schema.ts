import { z } from "zod";

// Shared client/server Zod schema for contact lead submissions.
export const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9\s-]{8,20}$/),
  email: z.email().optional().or(z.literal("")),
  businessName: z.string().trim().max(150).optional(),
  packageSlug: z.string().trim().max(100).optional(),
  message: z.string().trim().min(5).max(2000),
  website: z.string().max(0).optional(), // Honeypot field must remain empty
});

export type ContactFormInput = z.infer<typeof contactSchema>;
