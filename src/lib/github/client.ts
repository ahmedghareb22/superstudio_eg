import "server-only";
import { Octokit } from "@octokit/rest";
import { getServerEnv } from "@/lib/env";

// Server-only Octokit client; GITHUB_TOKEN must remain fine-grained and read-only.
export function createGitHubClient(): Octokit {
  const { GITHUB_TOKEN } = getServerEnv();
  return new Octokit({ auth: GITHUB_TOKEN });
}
