import { NextResponse, type NextRequest } from "next/server";
import { getOptionalAdminSession } from "@/features/auth/session";
import {
  downloadAllowedGitHubImage,
  downloadPrivateGitHubRepoImage,
} from "@/features/portfolio/image-security";
import { REPO_FULL_NAME_REGEX } from "@/features/portfolio/schema";

export async function GET(request: NextRequest): Promise<NextResponse> {
  const session = await getOptionalAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const repo = request.nextUrl.searchParams.get("repo")?.trim() ?? "";
  const repoPath = request.nextUrl.searchParams.get("path")?.trim() ?? "";
  const rawUrl = request.nextUrl.searchParams.get("url")?.trim() ?? "";

  try {
    const image =
      repoPath && REPO_FULL_NAME_REGEX.test(repo)
        ? await downloadPrivateGitHubRepoImage(repo, repoPath)
        : rawUrl
          ? await downloadAllowedGitHubImage(rawUrl)
          : null;

    if (!image) {
      return NextResponse.json({ error: "Missing image source" }, { status: 400 });
    }

    const body = Buffer.from(image.bytes);
    return new NextResponse(body, {
      status: 200,
      headers: {
        "Content-Type": image.format.mime,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, max-age=300",
      },
    });
  } catch {
    return NextResponse.json({ error: "Unable to load preview" }, { status: 400 });
  }
}
