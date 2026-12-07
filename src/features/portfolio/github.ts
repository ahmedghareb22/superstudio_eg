import "server-only";
import { githubRepoSchema, type GitHubRepoPayload } from "@/features/portfolio/schema";

// Maps validated public GitHub repository payloads into portfolio project inputs.
// TODO: Implement GitHub-to-Project mapping and ensure private repositories are never imported.
export function mapGitHubRepoToProject(raw: unknown): GitHubRepoPayload {
  const parsed = githubRepoSchema.parse(raw);
  if (parsed.private) {
    throw new Error("Private repositories cannot be imported into the public portfolio.");
  }
  return parsed;
}
