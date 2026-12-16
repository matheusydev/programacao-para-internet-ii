import "server-only";
import { cacheLife, cacheTag } from "next/cache";

export type GithubProfile = {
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
  fork: boolean;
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

// Um erro lançado dentro de "use cache" chega a quem chamou sem a classe e sem o status. Por isso
// as falhas esperadas (usuário inexistente, limite da API) voltam como valor, que é serializável.
export type GithubResult<T> = { ok: true; data: T } | { ok: false; status: number };

type GithubSource = {
  profile: GithubProfile;
  repositories: GithubRepository[];
  events: GithubEvent[];
};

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

export async function fetchGithubProfile(username: string): Promise<GithubResult<GithubProfile>> {
  "use cache";
  cacheTag(`github-${username.toLowerCase()}`);

  try {
    const profile = await githubGet<GithubProfile>(`/users/${encodeURIComponent(username)}`);
    cacheLife("hours");
    return { ok: true, data: profile };
  } catch (error) {
    if (!(error instanceof GithubApiError)) throw error;
    // Validade curta para não prender uma falha ou um limite da API no cache por horas.
    cacheLife("seconds");
    return { ok: false, status: error.status };
  }
}

export async function fetchGithubSource(username: string): Promise<GithubResult<GithubSource>> {
  "use cache";
  cacheTag(`github-${username.toLowerCase()}`);

  try {
    const profile = await githubGet<GithubProfile>(`/users/${encodeURIComponent(username)}`);
    const [repositories, events] = await Promise.all([
      fetchRepositories(profile.login),
      fetchRecentEvents(profile.login),
    ]);
    cacheLife("hours");
    return { ok: true, data: { profile, repositories, events } };
  } catch (error) {
    if (!(error instanceof GithubApiError)) throw error;
    // Validade curta para não prender uma falha ou um limite da API no cache por horas.
    cacheLife("seconds");
    return { ok: false, status: error.status };
  }
}
