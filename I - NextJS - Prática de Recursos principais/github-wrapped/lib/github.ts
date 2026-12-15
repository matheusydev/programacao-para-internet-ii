import "server-only";
import { cacheLife, cacheTag } from "next/cache";

type GithubProfile = {
  login: string;
  name: string | null;
  avatar_url: string;
  followers: number;
  public_repos: number;
};

type GithubRepository = {
  name: string;
  description: string | null;
  html_url: string;
  stargazers_count: number;
  language: string | null;
};

type GithubEvent = {
  created_at: string;
};

export class GithubApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
    this.name = "GithubApiError";
  }
}

async function githubGet<T>(path: string): Promise<T> {
  const headers = new Headers({
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  });
  const token = process.env.GITHUB_TOKEN;
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(`https://api.github.com${path}`, { headers });
  if (!response.ok) {
    throw new GithubApiError(
      response.status === 404 ? "GitHub user not found" : "GitHub API request failed",
      response.status,
    );
  }
  return response.json() as Promise<T>;
}

async function fetchRepositories(username: string): Promise<GithubRepository[]> {
  const repositories: GithubRepository[] = [];
  for (let page = 1; ; page += 1) {
    const batch = await githubGet<GithubRepository[]>(
      `/users/${encodeURIComponent(username)}/repos?per_page=100&page=${page}&type=owner&sort=updated`,
    );
    repositories.push(...batch);
    if (batch.length < 100) return repositories;
  }
}

async function fetchRecentEvents(username: string): Promise<GithubEvent[]> {
  const batches = await Promise.all(
    [1, 2, 3].map((page) =>
      githubGet<GithubEvent[]>(
        `/users/${encodeURIComponent(username)}/events/public?per_page=100&page=${page}`,
      ),
    ),
  );
  return batches.flat().slice(0, 300);
}

export async function fetchGithubSource(username: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(`github-${username.toLowerCase()}`);

  const profile = await githubGet<GithubProfile>(`/users/${encodeURIComponent(username)}`);
  const [repositories, events] = await Promise.all([
    fetchRepositories(profile.login),
    fetchRecentEvents(profile.login),
  ]);
  return { profile, repositories, events };
}
