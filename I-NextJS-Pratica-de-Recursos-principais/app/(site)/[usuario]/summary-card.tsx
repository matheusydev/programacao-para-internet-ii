import Image from "next/image";
import type { ReactionCounts, WrappedRow } from "@/lib/types";

// Destaques do Wrapped, usados na tela Resumo, na página /compartilhar e no modal.
// Sem reactions, a linha de reações não aparece: no Resumo, o formulário já mostra as contagens.
export function SummaryCard({ wrapped, reactions }: { wrapped: WrappedRow; reactions?: ReactionCounts }) {
  const { username, profile, totals, languages, featuredRepository, rhythm } = wrapped.data;
  const highlights = [
    ["Linguagem nº 1", languages[0]?.name ?? "sem dados"],
    ["Repositório destaque", featuredRepository?.name ?? "sem dados"],
    ["Dia mais ativo", rhythm.busiestDay],
  ];

  return (
    <article className="panel @container border-3 border-black bg-paper p-4 text-ink [overflow-wrap:anywhere]">
      <header className="flex items-center gap-3">
        <Image className="size-12 shrink-0 rounded-full border-2 border-black" src={profile.avatarUrl} alt={`Avatar de ${username}`} width={48} height={48} />
        <div className="min-w-0">
          <h2 className="text-xl leading-tight font-black tracking-tight">{profile.name ?? username}</h2>
          <p className="text-xs font-bold">GitHub Wrapped {wrapped.year}</p>
        </div>
      </header>
      <dl className="my-3 grid grid-cols-3 gap-1.5 text-center">
        {([
          ["Repositórios", totals.publicRepositories, "bg-accent"],
          ["Estrelas", totals.stars, "bg-bubblegum"],
          ["Seguidores", totals.followers, "bg-lilac"],
        ] as const).map(([label, value, color]) => {
          const number = value.toLocaleString("pt-BR");
          return (
            <div key={label} className={`flex flex-col-reverse justify-center rounded-xl border-2 border-black py-2 ${color}`}>
              <dt className="text-[min(4cqi,.8rem)] font-bold">{label}</dt>
              <dd className="font-black tracking-tight tabular-nums" style={{ fontSize: `min(7cqi, ${44 / number.length}cqi)` }}>{number}</dd>
            </div>
          );
        })}
      </dl>
      <dl className="divide-y divide-black/20 text-sm">
        {highlights.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-3 py-1.5">
            <dt className="max-w-[52%] shrink-0 font-medium">{label}</dt>
            <dd className="text-right font-extrabold">{value}</dd>
          </div>
        ))}
      </dl>
      {reactions && <p className="mt-3 text-sm font-bold">🔥 {reactions.fogo} · 👏 {reactions.palmas} · 🤯 {reactions.uau}</p>}
    </article>
  );
}

export function SummaryCardSkeleton() {
  return (
    <div className="animate-pulse rounded-3xl border border-white/10 bg-zinc-950 p-5 sm:p-6" aria-busy="true" aria-label="Carregando resumo do Wrapped">
      <div className="flex items-center gap-4">
        <div className="size-16 rounded-full bg-white/15" />
        <div className="space-y-2">
          <div className="h-7 w-40 rounded bg-white/15" />
          <div className="h-4 w-32 rounded bg-white/10" />
        </div>
      </div>
      <div className="mt-6 grid grid-cols-3 gap-2 sm:gap-3">
        <div className="h-17 rounded-2xl bg-white/5" />
        <div className="h-17 rounded-2xl bg-white/5" />
        <div className="h-17 rounded-2xl bg-white/5" />
      </div>
      <div className="mt-5 h-19 rounded bg-white/10" />
      <div className="mt-5 h-5 w-32 rounded bg-white/10" />
    </div>
  );
}
