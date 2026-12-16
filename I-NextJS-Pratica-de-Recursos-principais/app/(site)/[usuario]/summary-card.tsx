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
    <article className="relative isolate overflow-hidden rounded-3xl border border-white/10 bg-zinc-950 p-5 sm:p-6 text-white">
      <div aria-hidden="true" className="absolute -right-10 -top-10 -z-10 size-40 rounded-full bg-accent/20 blur-2xl" />
      <header className="flex items-center gap-4">
        <Image className="rounded-full ring-2 ring-accent ring-offset-2 ring-offset-zinc-950" src={profile.avatarUrl} alt={`Avatar de ${username}`} width={64} height={64} />
        <div className="min-w-0">
          <h2 className="truncate text-2xl font-bold">{profile.name ?? username}</h2>
          <p className="text-sm font-semibold text-accent">GitHub Wrapped {wrapped.year}</p>
        </div>
      </header>
      <dl className="mt-6 grid grid-cols-3 gap-2 sm:gap-3 text-center">
        {[
          ["Repositórios", totals.publicRepositories],
          ["Estrelas", totals.stars],
          ["Seguidores", totals.followers],
        ].map(([label, value]) => (
          <div key={label} className="flex flex-col-reverse rounded-2xl bg-white/5 px-1 py-3 sm:px-2">
            <dt className="text-xs text-zinc-400">{label}</dt>
            <dd className="text-lg font-bold tabular-nums text-accent sm:text-xl">{Number(value).toLocaleString("pt-BR")}</dd>
          </div>
        ))}
      </dl>
      <dl className="mt-5 space-y-2 text-sm">
        {highlights.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4">
            <dt className="shrink-0 text-zinc-400">{label}</dt>
            <dd className="min-w-0 break-words text-right font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
      {reactions && <p className="mt-5 text-sm text-zinc-300">🔥 {reactions.fogo} · 👏 {reactions.palmas} · 🤯 {reactions.uau}</p>}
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
