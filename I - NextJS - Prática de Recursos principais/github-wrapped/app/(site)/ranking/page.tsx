import Link from "next/link";

export default function RankingPage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-6 py-16">
      <p className="text-sm font-semibold uppercase tracking-[0.25em] text-violet-700">Comunidade</p>
      <h1 className="mt-3 text-4xl font-bold tracking-tight">Ranking de Wrappeds</h1>
      <p className="mt-4 max-w-xl text-zinc-600">Os mais vistos e reagidos aparecerão aqui quando a persistência for implementada.</p>
      <Link className="mt-8 inline-block font-semibold text-violet-700 hover:text-violet-900" href="/">Voltar ao início →</Link>
    </main>
  );
}
