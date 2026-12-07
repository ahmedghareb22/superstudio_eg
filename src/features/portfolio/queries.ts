import "server-only";
import type { ProjectRecord } from "@/features/portfolio/types";

// TODO: Implement server-side Supabase queries for published projects and project-by-slug.
export async function getPublishedProjects(): Promise<ProjectRecord[]> {
  return [];
}

export async function getPublishedProjectBySlug(
  _slug: string
): Promise<ProjectRecord | null> {
  void _slug;
  return null;
}
