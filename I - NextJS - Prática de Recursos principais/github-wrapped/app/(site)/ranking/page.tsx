import Link from "next/link";
import { Suspense } from "react";
import { MostViewedSection, MostReactedSection } from "./sections";

export default function RankingPage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-6 py-16">
      <p className="text-sm font-semibold uppercase tracking-[0.25em] text-violet-700">Comunidade</p>
      <h1 className="mt-3 text-4xl font-bold tracking-tight">Ranking de Wrappeds</h1>
      <p className="mt-4 max-w-xl text-zinc-600">Wrappeds populares da comunidade.</p>
      <div className="mt-10 grid gap-6 sm:grid-cols-2">
        <Suspense fallback={<RankingSectionFallback title="Mais vistos" />}>
          <MostViewedSection />
        </Suspense>
        <Suspense fallback={<RankingSectionFallback title="Mais reagidos" />}>
          <MostReactedSection />
        </Suspense>
      </div>
      <Link className="mt-8 inline-block font-semibold text-violet-700 hover:text-violet-900" href="/">Voltar ao início →</Link>
    </main>
  );
}

function RankingSectionFallback({ title }: { title: string }) {
  return (
    <section className="min-h-40 animate-pulse rounded-3xl border border-zinc-200 bg-white p-6" aria-busy="true" aria-label={`Carregando ${title}`}>
      <div className="h-5 w-32 rounded bg-zinc-200" />
      <div className="mt-5 h-4 w-48 rounded bg-zinc-100" />
      <div className="mt-3 h-4 w-36 rounded bg-zinc-100" />
    </section>
  );
}
