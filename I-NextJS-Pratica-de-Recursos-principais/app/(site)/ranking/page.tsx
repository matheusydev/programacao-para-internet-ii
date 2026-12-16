import Link from "next/link";
import { Suspense } from "react";
import { MostViewedSection, MostReactedSection } from "./sections";

export default function RankingPage() {
  return (
    <main className="paper flex-1 px-5 py-12 sm:px-8 sm:py-16">
      <div className="mx-auto max-w-6xl">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-cobalt">Comunidade</p>
        <h1 className="mt-3 text-5xl font-black tracking-tight sm:text-7xl">Ranking de Wrappeds</h1>
        <p className="mt-4 max-w-xl text-lg">Wrappeds populares da comunidade.</p>
        <div className="mt-10 grid items-start gap-6 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <Suspense fallback={<RankingSectionFallback title="Top 5 mais vistos" />}>
            <MostViewedSection />
          </Suspense>
          <Suspense fallback={<RankingSectionFallback title="Mais reagidos" />}>
            <MostReactedSection />
          </Suspense>
        </div>
        <Link className="text-link mt-8" href="/">Voltar ao início</Link>
      </div>
    </main>
  );
}

function RankingSectionFallback({ title }: { title: string }) {
  return (
    <section className="panel min-h-40 animate-pulse bg-lilac p-6 first:min-h-110" aria-busy="true" aria-label={`Carregando ${title}`}>
      <div className="h-5 w-32 rounded bg-ink/15" />
      <div className="mt-5 h-4 w-48 rounded bg-ink/10" />
      <div className="mt-3 h-4 w-36 rounded bg-ink/10" />
    </section>
  );
}
