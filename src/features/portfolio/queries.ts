import "server-only";
import { getPublishedProjects as getCachedPublishedProjects } from "@/features/content/queries";
import type { ProjectRecord } from "@/features/portfolio/types";

export async function getPublishedProjects(): Promise<ProjectRecord[]> {
  return getCachedPublishedProjects();
}

export async function getPublishedProjectBySlug(
  slug: string
): Promise<ProjectRecord | null> {
  const projects = await getCachedPublishedProjects();
  return projects.find((project) => project.slug === slug) ?? null;
}
