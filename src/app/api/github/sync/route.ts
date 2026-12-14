import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { getOptionalAdminSession } from "@/features/auth/session";
import {
  buildRepoTags,
  fetchGitHubRepoByFullName,
  prettifyRepoName,
  sanitizeRepoHomepage,
} from "@/features/portfolio/github";
import { REPO_FULL_NAME_REGEX } from "@/features/portfolio/schema";
import { CONTENT_TAGS } from "@/lib/cache/tags";
import { getCronSecretEnv, hasGitHubEnv, hasSupabaseAdminEnv } from "@/lib/env";
import { verifySameOrigin } from "@/lib/security/request";
import { constantTimeEqual } from "@/lib/security/sanitize";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

function hasValidCronBearer(request: NextRequest): boolean {
  const authHeader = request.headers.get("authorization") ?? "";
  if (!authHeader.startsWith("Bearer ")) {
    return false;
  }
  const token = authHeader.slice("Bearer ".length).trim();
  if (!token) return false;

  try {
    const { CRON_SECRET } = getCronSecretEnv();
    return constantTimeEqual(token, CRON_SECRET);
  } catch {
    return false;
  }
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  const cronAuthorized = hasValidCronBearer(request);
  if (!cronAuthorized) {
    const adminSession = await getOptionalAdminSession();
    if (!adminSession) {
      return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
    }
    if (!(await verifySameOrigin())) {
      return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
    }
  }

  if (!hasGitHubEnv() || !hasSupabaseAdminEnv()) {
    return NextResponse.json(
      { ok: false, error: "GitHub or Supabase server configuration is incomplete" },
      { status: 503 }
    );
  }

  const supabase = createSupabaseAdminClient();
  const { data: projects, error } = await supabase
    .from("projects")
    .select("*")
    .eq("source", "github")
    .not("github_repo", "is", null);

  if (error || !projects) {
    return NextResponse.json({ ok: false, error: "Database error" }, { status: 500 });
  }

  let syncedCount = 0;
  for (const existing of projects) {
    if (!existing.github_repo || !REPO_FULL_NAME_REGEX.test(existing.github_repo)) {
      continue;
    }

    try {
      const repo = await fetchGitHubRepoByFullName(existing.github_repo);
      const prettyTitle = prettifyRepoName(repo.name);

      await supabase
        .from("projects")
        .update({
          title_en: existing.title_en.trim().length > 0 ? existing.title_en : prettyTitle,
          title_ar: existing.title_ar.trim().length > 0 ? existing.title_ar : prettyTitle,
          description_en:
            existing.description_en.trim().length > 0
              ? existing.description_en
              : (repo.description ?? "").trim(),
          tags: existing.tags.length > 0 ? existing.tags : buildRepoTags(repo),
          live_url: existing.live_url || sanitizeRepoHomepage(repo.homepage),
          github_url: existing.github_url || repo.html_url,
          github_synced_at: new Date().toISOString(),
        })
        .eq("id", existing.id);

      syncedCount += 1;
    } catch {
      // Best-effort per project; continue remaining syncs
    }
  }

  revalidateTag(CONTENT_TAGS.githubRepos, "max");
  revalidateTag(CONTENT_TAGS.projects, { expire: 0 });
  revalidatePath("/");
  revalidatePath("/ar");
  revalidatePath("/en");

  return NextResponse.json({ ok: true, syncedCount });
}
