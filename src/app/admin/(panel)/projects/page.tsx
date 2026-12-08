import { ProjectsListManager } from "@/components/admin/managers/ProjectsListManager";
import { getAdminProjects } from "@/features/admin/queries";
import { requireAdmin } from "@/features/auth/session";
import { listGitHubReposForAdmin } from "@/features/portfolio/github";
import { hasGitHubEnv } from "@/lib/env";

export const dynamic = "force-dynamic";

export default async function AdminProjectsPage() {
  await requireAdmin();

  const githubConfigured = hasGitHubEnv();
  const [projects, githubRepos] = await Promise.all([
    getAdminProjects(),
    githubConfigured ? listGitHubReposForAdmin().catch(() => []) : Promise.resolve([]),
  ]);

  return (
    <ProjectsListManager
      initialProjects={projects}
      githubRepos={githubRepos}
      githubConfigured={githubConfigured}
    />
  );
}
