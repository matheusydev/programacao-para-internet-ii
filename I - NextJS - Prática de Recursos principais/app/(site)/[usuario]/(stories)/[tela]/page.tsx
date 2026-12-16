import Link from "next/link";
import type { ReactNode } from "react";
import { notFound, redirect } from "next/navigation";
import { getStoryHref, getStoryIndex, stories } from "@/lib/stories";
import { isValidUsername } from "@/lib/validation";
import { getReactionCounts, getWrapped } from "@/lib/wrapped";
import { SummaryCard } from "../../summary-card";
import { ReactionForm } from "./reaction-form";
import { RhythmChart } from "./rhythm-chart";

export default async function StoryPage({
  params,
}: PageProps<"/[usuario]/[tela]">) {
  const { usuario, tela } = await params;
  const story = stories[getStoryIndex(tela)];

  if (!story || !isValidUsername(usuario)) notFound();

  const wrapped = await getWrapped(usuario);
  // A capa decide entre oferecer a geração e mostrar o not-found.
  if (!wrapped) redirect(`/${encodeURIComponent(usuario)}`);
  const metrics = wrapped.data;
  const reactionCounts = tela === "resumo" ? await getReactionCounts(wrapped.id) : null;

  let storyContent: ReactNode;
  if (tela === "numeros") {
    storyContent = (
      <dl className="mt-8 space-y-6">
        {[
          ["Repositórios públicos", metrics.totals.publicRepositories],
          ["Seguidores", metrics.totals.followers],
          ["Estrelas recebidas", metrics.totals.stars],
        ].map(([label, value]) => (
          <div key={label} className="flex flex-col-reverse">
            <dt className="mt-1 font-medium opacity-80">{label}</dt>
            <dd className="text-6xl font-black tabular-nums tracking-tight">{Number(value).toLocaleString("pt-BR")}</dd>
          </div>
        ))}
      </dl>
    );
  } else if (tela === "linguagens") {
    storyContent = metrics.languages.length ? (
      <ol className="mt-8 divide-y divide-current/20">
        {metrics.languages.map((language, index) => (
          <li key={language.name} className="flex items-baseline justify-between gap-4 py-4">
            <span className="text-2xl font-black tracking-tight sm:text-3xl"><span className="mr-4 tabular-nums">{index + 1}</span>{language.name}</span>
            <span className="shrink-0 text-sm font-medium opacity-80">{language.repositories} {language.repositories === 1 ? "repositório" : "repositórios"}</span>
          </li>
        ))}
      </ol>
    ) : <p className="mt-8 text-lg">Nenhuma linguagem principal disponível nos repositórios públicos.</p>;
  } else if (tela === "destaque") {
    const featured = metrics.featuredRepository;
    storyContent = featured ? (
      <article className="mt-8">
        <h2 className="break-words text-3xl font-black tracking-tight">{featured.name}</h2>
        <p className="mt-4 text-6xl font-black tabular-nums tracking-tight">{featured.stars.toLocaleString("pt-BR")}</p>
        <p className="mt-1 font-medium opacity-80">{featured.stars === 1 ? "estrela" : "estrelas"}{featured.language && ` · ${featured.language}`}</p>
        <p className="mt-5 max-w-xl text-lg">{featured.description ?? "Sem descrição."}</p>
        <a className="mt-6 inline-block rounded-full bg-(--story-fg) px-5 py-3 font-semibold text-(--story-bg) hover:opacity-90" href={featured.url} target="_blank" rel="noreferrer">Abrir no GitHub ↗</a>
      </article>
    ) : <p className="mt-8 text-lg">Ainda não há repositórios públicos para destacar.</p>;
  } else if (tela === "ritmo") {
    const { busiestDay, busiestTime, eventsAnalyzed, peakHour, period, timezone, weekdayCounts } = metrics.rhythm;
    storyContent = (
      <article className="mt-8">
        {eventsAnalyzed === 0 ? (
          <p className="text-3xl font-black tracking-tight">Sem atividade pública nos últimos 30 dias</p>
        ) : (
          <>
            <p className="text-4xl font-black tracking-tight text-accent sm:text-5xl">{busiestDay}</p>
            <p className="mt-3 text-lg">
              Seu horário mais ativo: {busiestTime}
              {/* 0 é um horário válido (meia-noite), por isso a comparação com null e undefined. */}
              {peakHour != null && ` · hora com mais eventos: ${peakHour}h`}
            </p>
            {weekdayCounts && <RhythmChart counts={weekdayCounts} />}
          </>
        )}
        <p className="mt-6 text-sm opacity-80">
          {period} {eventsAnalyzed.toLocaleString("pt-BR")} {eventsAnalyzed === 1 ? "evento analisado" : "eventos analisados"}, {timezone === "UTC" ? "fuso UTC" : timezone}.
        </p>
      </article>
    );
  } else {
    storyContent = (
      <div className="mt-8">
        <SummaryCard wrapped={wrapped} />
        <Link className="mt-6 inline-block rounded-full bg-(--story-fg) px-5 py-3 font-semibold text-(--story-bg) hover:opacity-90" href={`/${encodeURIComponent(usuario)}/compartilhar`}>Compartilhar resumo</Link>
        {reactionCounts && <ReactionForm username={metrics.username} counts={reactionCounts} />}
      </div>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-6 py-10 sm:py-14">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] opacity-80">{metrics.username} · GitHub Wrapped {wrapped.year}</p>
      <h1 className="mt-4 text-4xl font-black tracking-tight sm:text-5xl">{story.title}</h1>
      {storyContent}
      <nav aria-label="Telas da retrospectiva" className="mt-10 flex flex-wrap gap-2">
        {stories.map(({ slug, title }) => (
          <Link key={slug} href={getStoryHref(usuario, slug)} aria-current={slug === tela ? "page" : undefined} className={`rounded-full border px-4 py-2 text-sm font-medium ${slug === tela ? "border-transparent bg-(--story-fg) text-(--story-bg)" : "border-current/40 hover:bg-current/10"}`}>
            {title}
          </Link>
        ))}
      </nav>
      <Link className="mt-6 self-start font-semibold underline underline-offset-4" href={`/${encodeURIComponent(usuario)}`}>Voltar à capa →</Link>
    </main>
  );
}
