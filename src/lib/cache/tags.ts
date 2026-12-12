import { revalidatePath, updateTag } from "next/cache";

export const CONTENT_TAGS = {
  settings: "settings",
  content: "content",
  services: "services",
  packages: "packages",
  faqs: "faqs",
  process: "process",
  projects: "projects",
  githubRepos: "github-repos",
} as const;

export type ContentCacheTag = (typeof CONTENT_TAGS)[keyof typeof CONTENT_TAGS];

/**
 * Next.js 16 immediate read-your-own-writes tag invalidation inside Server Actions,
 * plus public home route revalidation for both Arabic (/) and English (/en).
 */
export function invalidateContentTag(tag: ContentCacheTag): void {
  updateTag(tag);
  if (tag !== CONTENT_TAGS.githubRepos) {
    revalidatePath("/");
    revalidatePath("/ar");
    revalidatePath("/en");
  }
}
