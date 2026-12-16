import "server-only";
import type { WrappedMetrics } from "./types";
import { fetchGithubSource, GithubApiError } from "./github";

const weekdays = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];
const timeSlots = ["madrugada (00h–05h)", "manhã (06h–11h)", "tarde (12h–17h)", "noite (18h–23h)"];

export async function generateWrappedMetrics(username: string, year: number): Promise<WrappedMetrics> {
  const result = await fetchGithubSource(username);
  // Lançado fora da função cacheada, o erro mantém a classe e o status até as Server Actions.
  if (!result.ok) throw new GithubApiError("GitHub API request failed", result.status);
  const { profile, repositories, events } = result.data;

  const languageCounts = new Map<string, number>();
  for (const repository of repositories) {
    if (repository.language) {
      languageCounts.set(repository.language, (languageCounts.get(repository.language) ?? 0) + 1);
    }
  }

  const languages = [...languageCounts.entries()]
    .map(([name, repositories]) => ({ name, repositories }))
    .sort((a, b) => b.repositories - a.repositories || a.name.localeCompare(b.name))
    .slice(0, 5);

  const featured = [...repositories].sort((a, b) => b.stargazers_count - a.stargazers_count)[0];
  const weekdayCounts = Array.from({ length: 7 }, () => 0);
  const timeCounts = Array.from({ length: 4 }, () => 0);

  for (const event of events) {
    const date = new Date(event.created_at);
    if (Number.isNaN(date.getTime())) continue;
    weekdayCounts[date.getUTCDay()] += 1;
    timeCounts[Math.floor(date.getUTCHours() / 6)] += 1;
  }

  const busiestDayIndex = weekdayCounts.indexOf(Math.max(...weekdayCounts));
  const busiestTimeIndex = timeCounts.indexOf(Math.max(...timeCounts));
  const hasEvents = events.length > 0;

  return {
    username: profile.login,
    year,
    profile: { name: profile.name, avatarUrl: profile.avatar_url },
    totals: {
      publicRepositories: profile.public_repos,
      followers: profile.followers,
      stars: repositories.reduce((sum, repository) => sum + repository.stargazers_count, 0),
    },
    languages,
    featuredRepository: featured
      ? {
          name: featured.name,
          description: featured.description,
          url: featured.html_url,
          stars: featured.stargazers_count,
        }
      : null,
    rhythm: {
      busiestDay: hasEvents ? weekdays[busiestDayIndex] : "sem atividade recente",
      busiestTime: hasEvents ? timeSlots[busiestTimeIndex] : "sem eventos nos últimos 30 dias",
      eventsAnalyzed: events.length,
      period: "Eventos públicos recentes: até 30 dias e no máximo 300 registros.",
      timezone: "UTC",
    },
    generatedAt: new Date().toISOString(),
  };
}
