import "server-only";
import type { WrappedMetrics } from "./types";
import { fetchGithubSource, GithubApiError } from "./github";

export const weekdays = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];
const timeSlots = ["madrugada (00h–05h)", "manhã (06h–11h)", "tarde (12h–17h)", "noite (18h–23h)"];

// A API devolve as datas em UTC. O GitHub não informa o fuso da pessoa, então o app usa o
// horário de Brasília. O formatador é caro de criar, por isso existe um só para o módulo.
const weekdayKeys = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const brasiliaFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Sao_Paulo",
  weekday: "short",
  hour: "numeric",
  hourCycle: "h23",
});

function toBrasiliaTime(isoDate: string) {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return null;

  const parts = brasiliaFormatter.formatToParts(date);
  const getPart = (type: "weekday" | "hour") => parts.find((part) => part.type === type)?.value ?? "";
  return { weekday: weekdayKeys.indexOf(getPart("weekday")), hour: Number(getPart("hour")) };
}

function indexOfMax(counts: number[]) {
  return counts.indexOf(Math.max(...counts));
}

export async function generateWrappedMetrics(username: string, year: number): Promise<WrappedMetrics> {
  const result = await fetchGithubSource(username);
  // Lançado fora da função cacheada, o erro mantém a classe e o status até as Server Actions.
  if (!result.ok) throw new GithubApiError("GitHub API request failed", result.status);
  const { profile, repositories, events } = result.data;

  // Forks são código de outras pessoas: não contam como linguagem nem como destaque.
  const ownRepositories = repositories.filter((repository) => !repository.fork);

  const languageCounts = new Map<string, number>();
  for (const repository of ownRepositories) {
    if (repository.language) {
      languageCounts.set(repository.language, (languageCounts.get(repository.language) ?? 0) + 1);
    }
  }

  const languages = [...languageCounts.entries()]
    .map(([name, repositories]) => ({ name, repositories }))
    .sort((a, b) => b.repositories - a.repositories || a.name.localeCompare(b.name))
    .slice(0, 5);

  const featured = [...ownRepositories].sort(
    (a, b) => b.stargazers_count - a.stargazers_count || a.name.localeCompare(b.name),
  )[0];
  const weekdayCounts = Array.from({ length: 7 }, () => 0);
  const timeSlotCounts = Array.from({ length: 4 }, () => 0);
  const hourCounts = Array.from({ length: 24 }, () => 0);
  let eventsAnalyzed = 0;

  for (const event of events) {
    const time = toBrasiliaTime(event.created_at);
    if (!time) continue;
    weekdayCounts[time.weekday] += 1;
    timeSlotCounts[Math.floor(time.hour / 6)] += 1;
    hourCounts[time.hour] += 1;
    eventsAnalyzed += 1;
  }

  const hasEvents = eventsAnalyzed > 0;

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
          language: featured.language,
        }
      : null,
    rhythm: {
      busiestDay: hasEvents ? weekdays[indexOfMax(weekdayCounts)] : "sem atividade recente",
      busiestTime: hasEvents ? timeSlots[indexOfMax(timeSlotCounts)] : "sem eventos nos últimos 30 dias",
      eventsAnalyzed,
      period: "A API de eventos do GitHub só devolve os últimos 30 dias, com no máximo 300 eventos.",
      timezone: "horário de Brasília",
      weekdayCounts,
      timeSlotCounts,
      peakHour: hasEvents ? indexOfMax(hourCounts) : null,
    },
    generatedAt: new Date().toISOString(),
  };
}
