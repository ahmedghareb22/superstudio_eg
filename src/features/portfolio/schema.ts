import { z } from "zod";

// Zod schema for validating GitHub repository payloads and project records.
export const githubRepoSchema = z.object({
  id: z.number(),
  name: z.string(),
  full_name: z.string(),
  description: z.string().nullable(),
  html_url: z.url(),
  homepage: z.string().nullable().optional(),
  topics: z.array(z.string()).optional(),
  private: z.boolean(),
});

export type GitHubRepoPayload = z.infer<typeof githubRepoSchema>;
