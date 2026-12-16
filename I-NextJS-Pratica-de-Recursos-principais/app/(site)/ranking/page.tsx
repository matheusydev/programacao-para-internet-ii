import Link from "next/link";
import { Suspense } from "react";
import { MostViewedSection, MostReactedSection } from "./sections";

export default function RankingPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-6 py-16">
      <p className="text-sm font-semibold uppercase tracking-[0.25em] text-accent">Comunidade</p>
      <h1 className="mt-3 text-4xl font-bold tracking-tight">Ranking de Wrappeds</h1>
      <p className="mt-4 max-w-xl text-zinc-400">Wrappeds populares da comunidade.</p>
      <div className="mt-10 grid items-start gap-6 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <Suspense fallback={<RankingSectionFallback title="Top 5 mais vistos" />}>
          <MostViewedSection />
        </Suspense>
        <Suspense fallback={<RankingSectionFallback title="Mais reagidos" />}>
          <MostReactedSection />
        </Suspense>
      </div>
      <Link className="mt-8 inline-block font-semibold text-accent hover:underline" href="/">Voltar ao início →</Link>
    </main>
  );
}

function RankingSectionFallback({ title }: { title: string }) {
  return (
    <section className="min-h-40 animate-pulse rounded-3xl border border-white/10 bg-white/5 p-6 first:min-h-110" aria-busy="true" aria-label={`Carregando ${title}`}>
      <div className="h-5 w-32 rounded bg-white/15" />
      <div className="mt-5 h-4 w-48 rounded bg-white/10" />
      <div className="mt-3 h-4 w-36 rounded bg-white/10" />
    </section>
  );
}
