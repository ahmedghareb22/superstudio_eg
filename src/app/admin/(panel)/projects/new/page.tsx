import { ProjectEditor } from "@/components/admin/managers/ProjectEditor";
import { requireAdmin } from "@/features/auth/session";
import { hasGitHubEnv } from "@/lib/env";

export const dynamic = "force-dynamic";

export default async function AdminNewProjectPage() {
  await requireAdmin();

  return (
    <ProjectEditor
      initialProject={null}
      initialCandidates={[]}
      githubConfigured={hasGitHubEnv()}
    />
  );
}
