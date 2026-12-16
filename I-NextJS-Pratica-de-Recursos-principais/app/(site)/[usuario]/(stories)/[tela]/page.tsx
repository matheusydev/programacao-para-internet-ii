import Link from "next/link";
import type { ReactNode } from "react";
import { notFound, redirect } from "next/navigation";
import { getFirstStoryHref, getStoryIndex, stories } from "@/lib/stories";
import { isValidUsername } from "@/lib/validation";
import { getReactionCounts, getWrapped } from "@/lib/wrapped";
import { SummaryCard } from "../../summary-card";
import { ReactionForm } from "./reaction-form";
import { RhythmChart } from "./rhythm-chart";
import { Icon } from "../../../ui-icon";

const barColors = ["bg-cobalt", "bg-bubblegum", "bg-tangerine", "bg-lilac", "bg-accent"];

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

  let storyContent: ReactNode;
  if (tela === "numeros") {
    const stats = [
      ["repo", "Repositórios públicos", metrics.totals.publicRepositories, "bg-accent"],
      ["star", "Estrelas recebidas", metrics.totals.stars, "bg-bubblegum"],
      ["users", "Seguidores", metrics.totals.followers, "bg-lilac"],
    ] as const;

    storyContent = (
      <>
        <h1 className="story-title">Seus<br /> números</h1>
        <dl className="grid gap-4">
          {stats.map(([icon, label, value, color]) => {
            const number = value.toLocaleString("pt-BR");
            return (
              <div key={label} className={`story-block grid grid-cols-[auto_1fr] items-center gap-x-4 ${color}`}>
                <dt className="contents">
                  <span className="row-span-2 grid size-[14cqi] place-items-center rounded-2xl border-[2.5px] border-black bg-paper [&>svg]:size-[8cqi]">
                    <Icon name={icon} />
                  </span>
                  <span className="self-start text-[4cqi] font-bold">{label}</span>
                </dt>
                <dd className="col-start-2 row-start-1 self-end font-black leading-none tracking-tight"
                  style={{ fontSize: `min(14cqi, ${92 / number.length}cqi)` }}>{number}</dd>
              </div>
            );
          })}
        </dl>
      </>
    );
  } else if (tela === "linguagens") {
    const [favorite] = metrics.languages;
    storyContent = (
      <>
        <h1 className="story-title text-[14.5cqi]">Suas<br /> linguagens</h1>
        {favorite ? (
          <ol className="grid gap-3">
            {metrics.languages.map(({ name, repositories }, index) => (
              <li key={name} className={`story-block ${index === 0 ? "bg-lilac" : "bg-paper py-2.5"}`}>
                <div className="flex flex-wrap items-center justify-between gap-x-2">
                  <strong className={`font-black tracking-tight ${index === 0 ? "text-[7cqi]" : "text-[4.8cqi]"}`}>{name}</strong>
                  <span className="text-sm font-bold">{repositories.toLocaleString("pt-BR")} {repositories === 1 ? "repo" : "repos"}</span>
                </div>
                <div aria-hidden="true" className="mt-1.5 h-3.5 overflow-hidden rounded-full border-2 border-black bg-white">
                  <div className={`h-full ${barColors[index % barColors.length]}`}
                    style={{ width: `${100 * repositories / Math.max(1, favorite.repositories)}%` }} />
                </div>
              </li>
            ))}
          </ol>
        ) : <p className="story-block bg-paper">Nenhuma linguagem principal disponível nos repositórios públicos.</p>}
      </>
    );
  } else if (tela === "destaque") {
    const featured = metrics.featuredRepository;
    storyContent = featured ? (
      <>
        <p className="story-kicker flex items-center gap-2"><Icon name="repo" /> Seu repositório mais estrelado</p>
        <h1 className="story-title" style={{ fontSize: featured.name.length > 24 ? "9cqi" : "13cqi" }}>{featured.name}</h1>
        <div className="story-block grid grid-cols-2 items-center divide-x-2 divide-black bg-paper">
          <div className="pr-2">
            <span className="flex items-center gap-1.5 text-sm font-bold"><Icon name="star" /> Estrelas</span>
            <strong className="font-black tracking-tight" style={{ fontSize: featured.stars >= 1_000_000 ? "5cqi" : "7cqi" }}>
              {featured.stars.toLocaleString("pt-BR")}
            </strong>
          </div>
          <div className="pl-3">
            <span className="flex items-center gap-1.5 text-sm font-bold"><Icon name="code" /> Linguagem</span>
            <strong className="text-[5cqi] font-black tracking-tight">{featured.language ?? "Sem dados"}</strong>
          </div>
        </div>
        <p className="whitespace-pre-line text-lg leading-snug font-medium">{featured.description || "Sem descrição."}</p>
        <a className="action self-start" href={featured.url} target="_blank" rel="noreferrer">Abrir no GitHub <Icon name="diagonal" /></a>
      </>
    ) : (
      <>
        <h1 className="story-title text-[13cqi]">{story.title}</h1>
        <p className="story-block bg-paper">Ainda não há repositórios públicos para destacar.</p>
      </>
    );
  } else if (tela === "ritmo") {
    const { busiestDay, busiestTime, eventsAnalyzed, peakHour, period, timezone, weekdayCounts } = metrics.rhythm;
    storyContent = (
      <>
        <p className="story-kicker flex items-center gap-2"><Icon name="code" /> Seu ritmo</p>
        {eventsAnalyzed === 0 ? (
          <h1 className="story-title text-[12cqi]">Sem atividade pública nos últimos 30 dias</h1>
        ) : (
          <div>
            <p className="mb-2 text-lg font-semibold">Seu dia mais ativo</p>
            <h1 className="story-title text-[13cqi] first-letter:uppercase">{busiestDay}</h1>
            <dl className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
              {peakHour != null && (
                <div>
                  <dt className="text-sm font-semibold">Hora de pico</dt>
                  <dd className="text-[7cqi] font-black tracking-tight text-accent">{peakHour}h</dd>
                </div>
              )}
              <div>
                <dt className="text-sm font-semibold">Período mais ativo</dt>
                <dd className="text-[7cqi] font-black tracking-tight text-accent first-letter:uppercase">{busiestTime}</dd>
              </div>
            </dl>
          </div>
        )}
        {weekdayCounts && <RhythmChart counts={weekdayCounts} />}
        <aside className="story-block bg-lilac text-sm leading-snug">
          <strong className="mb-1 block font-black">{eventsAnalyzed.toLocaleString("pt-BR")} {eventsAnalyzed === 1 ? "evento analisado" : "eventos analisados"} · {timezone === "UTC" ? "fuso UTC" : timezone}</strong>
          {period}
        </aside>
      </>
    );
  } else {
    storyContent = (
      <>
        <h1 className="story-title text-[12cqi]">Esse foi o seu ano</h1>
        <SummaryCard wrapped={wrapped} />
        {reactionCounts && <ReactionForm username={metrics.username} counts={reactionCounts} />}
        <div className="flex flex-wrap gap-3">
          <Link className="action grow px-2 text-sm" href={`${coverHref}/compartilhar`}><Icon name="share" /> Compartilhar</Link>
          <Link className="action grow bg-paper px-2 text-sm" href={getFirstStoryHref(usuario)}><Icon name="replay" /> Ver de novo</Link>
        </div>
      </>
    );
  }

  return <main key={storyIndex} className="story-content story-enter">{storyContent}</main>;
}
