import Link from "next/link";
import { Suspense } from "react";
import { HomeForm } from "./home-form";
import {
  AvatarWall,
  AvatarWallSkeleton,
  FeaturedWrappeds,
  FeaturedWrappedsSkeleton,
  LatestYear,
  WrappedCounter,
  WrappedCounterSkeleton,
} from "./home-sections";

const REPOSITORY_URL = "https://github.com/matheusydev/programacao-para-internet-ii";

const steps = [
  { title: "Digite o @", description: "Qualquer usuário público do GitHub." },
  { title: "Assista aos 5 stories", description: "Números, linguagens, destaque, ritmo e resumo." },
  { title: "Compartilhe o card", description: "Copie o link e mande para quem quiser." },
];

// O conteúdo estático aparece na hora; cada bloco com dados do banco chega no próprio <Suspense>.
export default function HomePage() {
  return (
    <>
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-20 px-6 py-16 sm:gap-24 sm:py-24">
        <section className="flex flex-col items-start gap-6">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-accent">
            GitHub Wrapped<Suspense fallback={null}><LatestYear /></Suspense>
          </p>
          <h1 className="text-5xl font-black tracking-tight sm:text-7xl">Seu ano no código.</h1>
          <p className="max-w-2xl text-lg text-zinc-400">
            Digite um usuário do GitHub. A gente conta o ano dele em stories (números, linguagens, o repositório destaque e o ritmo de código) e no fim entrega um card para compartilhar.
          </p>
          <HomeForm />
          <Link className="font-semibold text-accent hover:underline" href="/octocat">Ver uma demonstração →</Link>
        </section>

        <div className="space-y-8">
          <Suspense fallback={<WrappedCounterSkeleton />}>
            <WrappedCounter />
          </Suspense>
          <Suspense fallback={<AvatarWallSkeleton />}>
            <AvatarWall />
          </Suspense>
        </div>

        <section aria-labelledby="featured-title">
          <h2 id="featured-title" className="mb-6 text-3xl font-black tracking-tight">Em destaque</h2>
          <Suspense fallback={<FeaturedWrappedsSkeleton />}>
            <FeaturedWrappeds />
          </Suspense>
          <Link className="mt-6 inline-block font-semibold text-accent hover:underline" href="/ranking">Ver o ranking completo →</Link>
        </section>

        <section aria-labelledby="steps-title">
          <h2 id="steps-title" className="mb-6 text-3xl font-black tracking-tight">Como funciona</h2>
          <ol className="grid gap-6 sm:grid-cols-3">
            {steps.map(({ title, description }, index) => (
              <li key={title} className="border-t border-white/15 pt-4">
                <span aria-hidden="true" className="font-mono text-sm text-accent">{index + 1}</span>
                <h3 className="mt-2 text-xl font-bold">{title}</h3>
                <p className="mt-1 text-zinc-400">{description}</p>
              </li>
            ))}
          </ol>
        </section>
      </main>
      <footer className="border-t border-white/10">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-6 py-6 text-sm text-zinc-400">
          <p>GitHub Wrapped · Programação para Internet II · IFPI</p>
          <a className="font-medium hover:text-accent" href={REPOSITORY_URL} target="_blank" rel="noreferrer">Repositório no GitHub ↗</a>
        </div>
      </footer>
    </>
  );
}
