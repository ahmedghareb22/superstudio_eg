import { notFound } from "next/navigation";
import { ProjectEditor } from "@/components/admin/managers/ProjectEditor";
import { getAdminProjectById } from "@/features/admin/queries";
import { requireAdmin } from "@/features/auth/session";
import { getProjectImageCandidates } from "@/features/portfolio/github";
import { hasGitHubEnv } from "@/lib/env";

export const dynamic = "force-dynamic";

export default async function AdminEditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;

  const project = await getAdminProjectById(id);
  if (!project) {
    notFound();
  }

  const githubConfigured = hasGitHubEnv();
  const candidates =
    githubConfigured && project.source === "github" && project.github_repo
      ? await getProjectImageCandidates(project.github_repo).catch(() => [])
      : [];

  return (
    <ProjectEditor
      key={project.updated_at}
      initialProject={project}
      initialCandidates={candidates}
      githubConfigured={githubConfigured}
    />
  );
}
