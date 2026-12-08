import { z } from "zod";

export const REPO_FULL_NAME_REGEX = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;
export const PROJECT_SLUG_REGEX = /^[a-z0-9-]+$/;

export const githubRepoSchema = z.object({
  id: z.number(),
  name: z.string().min(1),
  full_name: z.string().regex(REPO_FULL_NAME_REGEX),
  description: z.string().nullable().default(null),
  html_url: z.url(),
  homepage: z.string().nullable().optional().default(null),
  topics: z.array(z.string()).optional().default([]),
  language: z.string().nullable().optional().default(null),
  private: z.boolean().default(false),
  fork: z.boolean().default(false),
  archived: z.boolean().default(false),
  default_branch: z.string().min(1).default("main"),
  updated_at: z.string().nullable().optional().default(null),
});

export type GitHubRepoPayload = z.infer<typeof githubRepoSchema>;

export interface ProjectImageCandidate {
  id: string;
  source: "opengraph" | "readme" | "repo_file";
  label: string;
  url: string | null;
  repoPath: string | null;
  isPrivateRepo: boolean;
}
