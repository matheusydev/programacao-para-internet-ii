import Link from "next/link";
import { Suspense } from "react";
import { HomeForm } from "./home-form";
import { MostViewedSection } from "./ranking/sections";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-4xl flex-col justify-center gap-8 px-6 py-16">
      <p className="text-sm font-semibold uppercase tracking-[0.25em] text-accent">
        GitHub Wrapped
      </p>
      <div className="space-y-4">
        <h1 className="max-w-2xl text-5xl font-bold tracking-tight sm:text-6xl">
          Um ano de código, em histórias.
        </h1>
        <p className="max-w-xl text-lg text-zinc-400">
          Digite seu usuário e transforme sua atividade pública em uma retrospectiva para compartilhar.
        </p>
      </div>
      <HomeForm />
      <section className="w-full max-w-xl" aria-label="Wrappeds mais vistos">
        <Suspense fallback={<div className="h-40 animate-pulse rounded-3xl bg-white/10" aria-busy="true" />}>
          <MostViewedSection />
        </Suspense>
      </section>
      <nav aria-label="Navegação principal" className="flex flex-wrap gap-4">
        <Link className="rounded-full bg-accent px-6 py-3 font-semibold text-black hover:bg-accent/85" href="/octocat">
          Ver exemplo
        </Link>
        <Link className="rounded-full border border-white/20 px-6 py-3 font-semibold hover:bg-white/10" href="/ranking">
          Ranking
        </Link>
      </nav>
    </main>
  );
}
