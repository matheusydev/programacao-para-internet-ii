import Link from "next/link";
import type { ReactNode } from "react";
import { notFound, redirect } from "next/navigation";
import { getStoryHref, getStoryIndex, stories } from "@/lib/stories";
import { isValidUsername } from "@/lib/validation";
import { getReactionCounts, getWrapped } from "@/lib/wrapped";
import { SummaryCard } from "../../summary-card";
import { ReactionForm } from "./reaction-form";
import { RhythmChart } from "./rhythm-chart";

const titleClass = "break-words text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl";
const pillClass = "rounded-full bg-(--story-fg) px-5 py-3 font-semibold text-(--story-bg) hover:opacity-90";

export default async function StoryPage({
  params,
}: PageProps<"/[usuario]/[tela]">) {
  const { usuario, tela } = await params;
  const storyIndex = getStoryIndex(tela);
  const story = stories[storyIndex];

  if (!story || !isValidUsername(usuario)) notFound();

  const wrapped = await getWrapped(usuario);
  // A capa decide entre oferecer a geração e mostrar o not-found.
  if (!wrapped) redirect(`/${encodeURIComponent(usuario)}`);
  const metrics = wrapped.data;
  const reactionCounts = tela === "resumo" ? await getReactionCounts(wrapped.id) : null;

  const coverHref = `/${encodeURIComponent(usuario)}`;
  const previous = stories[storyIndex - 1];
  const next = stories[storyIndex + 1];

  let storyContent: ReactNode;
  if (tela === "numeros") {
    storyContent = (
      <>
        <h1 className={titleClass}>{metrics.profile.name ?? metrics.username}, seus números</h1>
        <dl className="mt-8 space-y-6">
          {[
            ["Repositórios públicos", metrics.totals.publicRepositories],
            ["Seguidores", metrics.totals.followers],
            ["Estrelas recebidas", metrics.totals.stars],
          ].map(([label, value]) => (
            <div key={label} className="flex flex-col-reverse">
              <dt className="mt-1 text-lg font-semibold opacity-80">{label}</dt>
              <dd className="text-6xl font-black tabular-nums tracking-tight">{Number(value).toLocaleString("pt-BR")}</dd>
            </div>
          ))}
        </dl>
      </>
    );
  } else if (tela === "linguagens") {
    const [favorite] = metrics.languages;
    storyContent = favorite ? (
      <>
        <h1 className={titleClass}>Seu idioma favorito foi {favorite.name}</h1>
        <p className="mt-3 opacity-75">As linguagens principais dos seus repositórios públicos.</p>
        <ol className="mt-8 space-y-5">
          {metrics.languages.map((language, index) => (
            <li key={language.name}>
              <div className="flex items-baseline gap-3">
                <span aria-hidden="true" className="font-mono text-xs">{String(index + 1).padStart(2, "0")}</span>
                <span className="min-w-0 break-words text-xl font-black">{language.name}</span>
                <span className="ml-auto shrink-0 text-sm font-medium tabular-nums">{language.repositories} {language.repositories === 1 ? "repo" : "repos"}</span>
              </div>
              {/* A lista vem ordenada: a largura é proporcional à linguagem nº 1, com mínimo de 6%. */}
              <div aria-hidden="true" className="mt-2 h-3 overflow-hidden rounded-full bg-black/10">
                <div
                  className="h-full rounded-full bg-(--story-fg)"
                  style={{ width: `${Math.max((language.repositories / favorite.repositories) * 100, 6)}%` }}
                />
              </div>
            </li>
          ))}
        </ol>
      </>
    ) : (
      <>
        <h1 className={titleClass}>{story.title}</h1>
        <p className="mt-8 text-lg">Nenhuma linguagem principal disponível nos repositórios públicos.</p>
      </>
    );
  } else if (tela === "destaque") {
    const featured = metrics.featuredRepository;
    storyContent = featured ? (
      <>
        <p className="text-lg opacity-80">Seu repositório mais estrelado</p>
        <h1 className="mt-2 break-words text-5xl font-black leading-none tracking-tight sm:text-6xl">{featured.name}</h1>
        <p className="mt-8 text-7xl font-black tabular-nums tracking-tight"><span aria-hidden="true">★ </span>{featured.stars.toLocaleString("pt-BR")}</p>
        <p className="mt-2 font-semibold">{featured.stars === 1 ? "estrela" : "estrelas"}{featured.language && ` · ${featured.language}`}</p>
        <p className="mb-8 mt-5 max-w-xl break-words text-lg">{featured.description ?? "Sem descrição."}</p>
        <a className={`mt-auto self-start ${pillClass}`} href={featured.url} target="_blank" rel="noreferrer">Abrir no GitHub ↗</a>
      </>
    ) : (
      <>
        <h1 className={titleClass}>{story.title}</h1>
        <p className="mt-8 text-lg">Ainda não há repositórios públicos para destacar.</p>
      </>
    );
  } else if (tela === "ritmo") {
    const { busiestDay, busiestTime, eventsAnalyzed, peakHour, period, timezone, weekdayCounts } = metrics.rhythm;
    storyContent = (
      <>
        {eventsAnalyzed === 0 ? (
          <h1 className={titleClass}>Sem atividade pública nos últimos 30 dias</h1>
        ) : (
          <>
            <p className="text-lg opacity-80">Seu dia mais ativo</p>
            <h1 className={`mt-1 ${titleClass}`}>{busiestDay}</h1>
            <p className="mt-3 text-lg">
              principalmente de <strong className="font-bold text-accent">{busiestTime}</strong>
              {/* 0 é um horário válido (meia-noite), por isso a comparação com null e undefined. */}
              {peakHour != null && ` · hora com mais eventos: ${peakHour}h`}
            </p>
            {weekdayCounts && <RhythmChart counts={weekdayCounts} />}
          </>
        )}
        <div className="mt-auto pt-8">
          <p className="rounded-2xl bg-white/10 p-4 text-sm">
            <strong className="font-bold">Atenção:</strong> {period} {eventsAnalyzed.toLocaleString("pt-BR")} {eventsAnalyzed === 1 ? "evento analisado" : "eventos analisados"}, {timezone === "UTC" ? "fuso UTC" : timezone}.
          </p>
        </div>
      </>
    );
  } else {
    storyContent = (
      <>
        <h1 className={`mb-8 ${titleClass}`}>Esse foi o seu ano</h1>
        <SummaryCard wrapped={wrapped} />
        {reactionCounts && <ReactionForm username={metrics.username} counts={reactionCounts} />}
        <div className="mt-6 flex flex-wrap gap-3">
          <Link className={pillClass} href={`${coverHref}/compartilhar`}>Compartilhar</Link>
          <Link className="rounded-full px-5 py-3 font-semibold ring-2 ring-inset ring-(--story-fg)/30 hover:bg-current/10" href={getStoryHref(usuario, stories[0].slug)}>↺ Ver de novo</Link>
        </div>
      </>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-6 py-10 sm:py-14">
      <article key={storyIndex} className="story-enter flex flex-1 flex-col">
        {/* 90%, e não 75%: abaixo disso o contraste sobre o círculo azul e o fundo laranja fica menor que 4,5:1. */}
        <p className="mb-6 text-xs font-semibold uppercase tracking-[0.3em] opacity-90">GitHub Wrapped {wrapped.year} · {story.title}</p>
        <div className="flex flex-1 flex-col">{storyContent}</div>
        <nav aria-label="Telas da retrospectiva" className="mt-8 flex flex-wrap items-center gap-3 text-sm sm:text-base">
          <Link className="py-3 font-semibold hover:underline" href={previous ? getStoryHref(usuario, previous.slug) : coverHref}>← {previous?.title ?? "Capa"}</Link>
          {next && <Link className={`ml-auto ${pillClass}`} href={getStoryHref(usuario, next.slug)}>{next.title} →</Link>}
        </nav>
      </article>
    </main>
  );
}
