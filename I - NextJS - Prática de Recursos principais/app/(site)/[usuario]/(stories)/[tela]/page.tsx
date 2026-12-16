import Link from "next/link";
import type { ReactNode } from "react";
import { notFound, redirect } from "next/navigation";
import { getStoryHref, getStoryIndex, stories } from "@/lib/stories";
import { isValidUsername } from "@/lib/validation";
import { getReactionCounts, getWrapped } from "@/lib/wrapped";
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
      <dl className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          ["Repositórios públicos", metrics.totals.publicRepositories],
          ["Seguidores", metrics.totals.followers],
          ["Estrelas recebidas", metrics.totals.stars],
        ].map(([label, value]) => (
          <div key={label} className="rounded-3xl border border-zinc-200 bg-white p-6">
            <dd className="text-4xl font-bold text-violet-800">{Number(value).toLocaleString("pt-BR")}</dd>
            <dt className="mt-2 text-sm text-zinc-600">{label}</dt>
          </div>
        ))}
      </dl>
    );
  } else if (tela === "linguagens") {
    storyContent = metrics.languages.length ? (
      <ol className="mt-8 space-y-3">
        {metrics.languages.map((language, index) => (
          <li key={language.name} className="flex items-center justify-between rounded-2xl border border-zinc-200 bg-white px-5 py-4">
            <span className="font-semibold"><span className="mr-3 text-violet-700">0{index + 1}</span>{language.name}</span>
            <span className="text-sm text-zinc-600">{language.repositories} {language.repositories === 1 ? "repositório" : "repositórios"}</span>
          </li>
        ))}
      </ol>
    ) : <p className="mt-8 text-zinc-600">Nenhuma linguagem principal disponível nos repositórios públicos.</p>;
  } else if (tela === "destaque") {
    const featured = metrics.featuredRepository;
    storyContent = featured ? (
      <article className="mt-8 rounded-3xl border border-zinc-200 bg-white p-7">
        <p className="text-sm font-semibold text-violet-700">{featured.stars.toLocaleString("pt-BR")} estrelas{featured.language && ` · ${featured.language}`}</p>
        <h2 className="mt-2 text-2xl font-bold">{featured.name}</h2>
        <p className="mt-3 text-zinc-600">{featured.description ?? "Sem descrição."}</p>
        <a className="mt-6 inline-block font-semibold text-violet-700 hover:text-violet-900" href={featured.url} target="_blank" rel="noreferrer">Abrir no GitHub ↗</a>
      </article>
    ) : <p className="mt-8 text-zinc-600">Ainda não há repositórios públicos para destacar.</p>;
  } else if (tela === "ritmo") {
    const { busiestDay, busiestTime, eventsAnalyzed, peakHour, period, timezone, weekdayCounts } = metrics.rhythm;
    storyContent = (
      <article className="mt-8 rounded-3xl border border-zinc-200 bg-white p-7">
        <p className="text-2xl font-bold text-violet-800">{busiestDay}</p>
        <p className="mt-2 text-lg">
          Seu horário mais ativo: {busiestTime}
          {/* 0 é um horário válido (meia-noite), por isso a comparação com null e undefined. */}
          {peakHour != null && ` · pico às ${peakHour}h`}
        </p>
        {weekdayCounts && <RhythmChart counts={weekdayCounts} />}
        <p className="mt-4 text-sm text-zinc-600">
          {period} {eventsAnalyzed.toLocaleString("pt-BR")} {eventsAnalyzed === 1 ? "evento analisado" : "eventos analisados"}, {timezone === "UTC" ? "fuso UTC" : timezone}.
        </p>
      </article>
    );
  } else {
    storyContent = (
      <article className="mt-8 rounded-3xl border border-violet-200 bg-violet-50 p-7">
        <h2 className="text-2xl font-bold">{metrics.profile.name ?? metrics.username} em {wrapped.year}</h2>
        <p className="mt-3 text-zinc-700">{metrics.totals.publicRepositories} repositórios públicos, {metrics.totals.followers} seguidores e {metrics.totals.stars} estrelas.</p>
        <p className="mt-2 text-zinc-700">Linguagem mais usada: {metrics.languages[0]?.name ?? "sem dados"}.</p>
        <Link className="mt-6 inline-block rounded-full bg-violet-700 px-5 py-3 font-semibold text-white hover:bg-violet-800" href={`/${encodeURIComponent(usuario)}/compartilhar`}>Compartilhar resumo</Link>
        {reactionCounts && <ReactionForm username={metrics.username} counts={reactionCounts} />}
      </article>
    );
  }

  return (
    <main className="mx-auto flex min-h-[75vh] w-full max-w-3xl flex-col justify-center px-6 py-16">
      <p className="text-sm font-semibold uppercase tracking-[0.25em] text-violet-700">{metrics.username} · GitHub Wrapped {wrapped.year}</p>
      <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">{story.title}</h1>
      {storyContent}
      <nav aria-label="Telas da retrospectiva" className="mt-10 flex flex-wrap gap-3">
        {stories.map(({ slug, title }) => (
          <Link key={slug} href={getStoryHref(usuario, slug)} aria-current={slug === tela ? "page" : undefined} className={`rounded-full px-4 py-2 text-sm font-medium ${slug === tela ? "bg-violet-700 text-white" : "border border-zinc-300 hover:bg-zinc-100"}`}>
            {title}
          </Link>
        ))}
      </nav>
      <Link className="mt-8 font-semibold text-violet-700 hover:text-violet-900" href={`/${encodeURIComponent(usuario)}`}>Voltar à capa →</Link>
    </main>
  );
}
