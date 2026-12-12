import "server-only";
import { unstable_cache } from "next/cache";
import { CONTENT_TAGS } from "@/lib/cache/tags";
import { getGitHubEnv, hasGitHubEnv } from "@/lib/env";
import { createGitHubClient } from "@/lib/github/client";
import { sanitizeHttpUrl } from "@/lib/security/sanitize";
import { isAllowedGitHubImageUrl } from "@/features/portfolio/image-security";
import {
  githubRepoSchema,
  REPO_FULL_NAME_REGEX,
  type GitHubRepoPayload,
  type ProjectImageCandidate,
} from "@/features/portfolio/schema";

const MAX_IMAGE_CANDIDATES = 6;
const TARGET_ASSET_DIRS = ["", "docs", "public", "assets", "screenshots"] as const;
const CANDIDATE_NAME_KEYWORDS = [
  "preview",
  "screenshot",
  "screenshots",
  "cover",
  "banner",
  "thumbnail",
  "demo",
];
const RASTER_EXTENSIONS = [".png", ".jpg", ".jpeg", ".webp"];
const BADGE_OR_ICON_PATTERNS = [
  "shields.io",
  "badgen.net",
  "badge.fury.io",
  "codecov.io",
  "coveralls.io",
  "travis-ci",
  "circleci.com",
  "david-dm.org",
  "workflows/",
  "/badge",
  "badge.",
  "favicon",
];

export function prettifyRepoName(rawName: string): string {
  return rawName
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export function slugifyProjectText(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70);
}

export function buildRepoTags(repo: GitHubRepoPayload): string[] {
  const seen = new Set<string>();
  const tags: string[] = [];

  for (const raw of [...repo.topics, ...(repo.language ? [repo.language] : [])]) {
    const clean = raw.trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    tags.push(clean);
  }
  return tags.slice(0, 15);
}

export function sanitizeRepoHomepage(homepage: string | null | undefined): string | null {
  if (!homepage) return null;
  return sanitizeHttpUrl(homepage);
}

const fetchCachedGitHubRepos = unstable_cache(
  async (username: string): Promise<GitHubRepoPayload[]> => {
    const octokit = createGitHubClient();
    const targetOwner = username.trim().toLowerCase();

    let rawList: unknown[] = [];
    try {
      const authRes = await octokit.rest.repos.listForAuthenticatedUser({
        visibility: "all",
        affiliation: "owner",
        sort: "updated",
        per_page: 100,
      });
      const ownedByTarget = authRes.data.filter(
        (repo) => repo.owner?.login?.toLowerCase() === targetOwner
      );
      if (ownedByTarget.length > 0) {
        rawList = ownedByTarget;
      }
    } catch {
      // Fall back to public user listing when token doesn't belong to target username
    }

    if (rawList.length === 0) {
      const publicRes = await octokit.rest.repos.listForUser({
        username,
        type: "owner",
        sort: "updated",
        per_page: 100,
      });
      rawList = publicRes.data;
    }

    const parsedRepos: GitHubRepoPayload[] = [];
    for (const item of rawList) {
      const parsed = githubRepoSchema.safeParse(item);
      if (parsed.success) {
        parsedRepos.push(parsed.data);
      }
    }
    return parsedRepos;
  },
  ["github-owner-repos"],
  {
    tags: [CONTENT_TAGS.githubRepos],
    revalidate: 300,
  }
);

export async function listGitHubReposForAdmin(): Promise<GitHubRepoPayload[]> {
  if (!hasGitHubEnv()) {
    return [];
  }
  const { GITHUB_USERNAME } = getGitHubEnv();
  return fetchCachedGitHubRepos(GITHUB_USERNAME);
}

export async function fetchGitHubRepoByFullName(
  fullName: string
): Promise<GitHubRepoPayload> {
  if (!REPO_FULL_NAME_REGEX.test(fullName)) {
    throw new Error("اسم المستودع غير صالح.");
  }

  const [owner, repo] = fullName.split("/");
  if (!owner || !repo) {
    throw new Error("اسم المستودع غير صالح.");
  }

  const octokit = createGitHubClient();
  const { data } = await octokit.rest.repos.get({ owner, repo });
  return githubRepoSchema.parse(data);
}

function isBadgeOrSvg(rawRef: string): boolean {
  const lower = rawRef.toLowerCase();
  if (lower.includes(".svg")) return true;
  return BADGE_OR_ICON_PATTERNS.some((pattern) => lower.includes(pattern));
}

function normalizeRepoRelativePath(rawPath: string): string | null {
  const cleaned = rawPath
    .split(/[?#]/)[0]
    ?.trim()
    .replace(/^\.\/+/, "")
    .replace(/^\/+/, "");
  if (!cleaned || cleaned.includes("..")) return null;
  return cleaned;
}

function extractReadmeImageRefs(markdown: string): string[] {
  const refs: string[] = [];

  // Markdown syntax: ![alt](target "optional title")
  const mdRegex = /!\[[^\]]*\]\(\s*<?([^\s)>]+)>?(?:\s+["'][^"']*["'])?\s*\)/g;
  let match: RegExpExecArray | null;
  while ((match = mdRegex.exec(markdown)) !== null) {
    if (match[1]) refs.push(match[1]);
  }

  // HTML syntax: <img ... src="...">
  const imgRegex = /<img[^>]+src=["']([^"']+)["'][^>]*>/gi;
  while ((match = imgRegex.exec(markdown)) !== null) {
    if (match[1]) refs.push(match[1]);
  }

  return refs;
}

function matchesCandidateFilename(filename: string): boolean {
  const lower = filename.toLowerCase();
  const hasValidExt = RASTER_EXTENSIONS.some((ext) => lower.endsWith(ext));
  if (!hasValidExt) return false;
  return CANDIDATE_NAME_KEYWORDS.some((kw) => lower.includes(kw));
}

export async function getProjectImageCandidates(
  repoFullName: string
): Promise<ProjectImageCandidate[]> {
  if (!hasGitHubEnv() || !REPO_FULL_NAME_REGEX.test(repoFullName)) {
    return [];
  }

  const [owner, repo] = repoFullName.split("/");
  if (!owner || !repo) return [];

  const octokit = createGitHubClient();
  const candidates: ProjectImageCandidate[] = [];
  const seen = new Set<string>();

  const pushCandidate = (candidate: ProjectImageCandidate) => {
    if (candidates.length >= MAX_IMAGE_CANDIDATES) return;
    const dedupKey = candidate.repoPath
      ? `path:${candidate.repoPath.toLowerCase()}`
      : `url:${candidate.url ?? ""}`;
    if (seen.has(dedupKey)) return;
    seen.add(dedupKey);
    candidates.push(candidate);
  };

  let isPrivateRepo = false;
  let defaultBranch = "main";

  try {
    const repoMeta = await octokit.rest.repos.get({ owner, repo });
    isPrivateRepo = Boolean(repoMeta.data.private);
    defaultBranch = repoMeta.data.default_branch || "main";
  } catch {
    return [];
  }

  // 1. Custom GraphQL openGraphImageUrl ONLY when usesCustomOpenGraphImage === true
  try {
    const gqlRes = await octokit.graphql<{
      repository: {
        usesCustomOpenGraphImage: boolean;
        openGraphImageUrl: string;
      } | null;
    }>(
      `
      query($owner: String!, $name: String!) {
        repository(owner: $owner, name: $name) {
          usesCustomOpenGraphImage
          openGraphImageUrl
        }
      }
      `,
      { owner, name: repo }
    );

    const repoNode = gqlRes.repository;
    if (repoNode?.usesCustomOpenGraphImage && repoNode.openGraphImageUrl) {
      const validUrl = isAllowedGitHubImageUrl(repoNode.openGraphImageUrl);
      if (validUrl) {
        pushCandidate({
          id: "og-custom",
          source: "opengraph",
          label: "صورة OpenGraph المخصصة",
          url: validUrl.toString(),
          repoPath: null,
          isPrivateRepo,
        });
      }
    }
  } catch {
    // Best effort: ignore GraphQL errors
  }

  // 2. README images (markdown & HTML <img>), skipping badges & .svg
  if (candidates.length < MAX_IMAGE_CANDIDATES) {
    try {
      const readmeRes = await octokit.rest.repos.getReadme({ owner, repo });
      const content =
        "content" in readmeRes.data && typeof readmeRes.data.content === "string"
          ? Buffer.from(readmeRes.data.content, "base64").toString("utf8")
          : "";

      for (const rawRef of extractReadmeImageRefs(content)) {
        if (candidates.length >= MAX_IMAGE_CANDIDATES) break;
        if (isBadgeOrSvg(rawRef)) continue;

        if (/^https?:\/\//i.test(rawRef)) {
          const normalizedBlob = rawRef.replace(
            /^https:\/\/github\.com\/([^/]+\/[^/]+)\/blob\/([^?#]+)(?:\?.*)?$/i,
            "https://raw.githubusercontent.com/$1/$2"
          );
          const valid = isAllowedGitHubImageUrl(normalizedBlob);
          if (valid) {
            pushCandidate({
              id: `readme-${candidates.length + 1}`,
              source: "readme",
              label: "صورة من ملف README",
              url: valid.toString(),
              repoPath: null,
              isPrivateRepo,
            });
          }
          continue;
        }

        const repoPath = normalizeRepoRelativePath(rawRef);
        if (!repoPath) continue;
        const rawUrl = `https://raw.githubusercontent.com/${owner}/${repo}/${encodeURIComponent(defaultBranch)}/${repoPath}`;
        pushCandidate({
          id: `readme-file-${candidates.length + 1}`,
          source: "readme",
          label: repoPath,
          url: isPrivateRepo ? null : rawUrl,
          repoPath,
          isPrivateRepo,
        });
      }
    } catch {
      // No README or unreadable
    }
  }

  // 3. Files at root or existing /docs, /public, /assets, /screenshots dirs named preview/cover/etc.
  if (candidates.length < MAX_IMAGE_CANDIDATES) {
    try {
      const rootRes = await octokit.rest.repos.getContent({ owner, repo, path: "" });
      if (Array.isArray(rootRes.data)) {
        const collectDirEntries = (entries: typeof rootRes.data) => {
          for (const entry of entries) {
            if (candidates.length >= MAX_IMAGE_CANDIDATES) break;
            if (entry.type !== "file") continue;
            if (!matchesCandidateFilename(entry.name)) continue;

            const repoPath = entry.path;
            const rawUrl = `https://raw.githubusercontent.com/${owner}/${repo}/${encodeURIComponent(defaultBranch)}/${repoPath}`;
            pushCandidate({
              id: `repo-file-${candidates.length + 1}`,
              source: "repo_file",
              label: repoPath,
              url: isPrivateRepo ? null : rawUrl,
              repoPath,
              isPrivateRepo,
            });
          }
        };

        collectDirEntries(rootRes.data);

        if (candidates.length < MAX_IMAGE_CANDIDATES) {
          const targetSubdirs = new Set<string>(
            TARGET_ASSET_DIRS.filter((dir) => dir.length > 0)
          );
          const existingSubdirs = rootRes.data
            .filter(
              (entry) =>
                entry.type === "dir" && targetSubdirs.has(entry.name.toLowerCase())
            )
            .map((entry) => entry.path);

          if (existingSubdirs.length > 0) {
            const subDirResults = await Promise.allSettled(
              existingSubdirs.map((dirPath) =>
                octokit.rest.repos.getContent({ owner, repo, path: dirPath })
              )
            );

            for (const res of subDirResults) {
              if (candidates.length >= MAX_IMAGE_CANDIDATES) break;
              if (res.status !== "fulfilled" || !Array.isArray(res.value.data)) continue;
              collectDirEntries(res.value.data);
            }
          }
        }
      }
    } catch {
      // Empty repository or inaccessible root contents
    }
  }

  return candidates.slice(0, MAX_IMAGE_CANDIDATES);
}
