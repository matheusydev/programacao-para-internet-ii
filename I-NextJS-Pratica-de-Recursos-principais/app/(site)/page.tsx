import Link from "next/link";
import { Suspense } from "react";
import { getFirstStoryHref } from "@/lib/stories";
import { HeroArt } from "./hero-art";
import { Icon } from "./ui-icon";
import { HomeForm } from "./home-form";
import {
  AvatarWall,
  AvatarWallSkeleton,
  FeaturedWrappeds,
  FeaturedWrappedsSkeleton,
  WrappedCounter,
  WrappedCounterSkeleton,
} from "./home-sections";

const REPOSITORY_URL = "https://github.com/matheusydev/programacao-para-internet-ii";

export default function HomePage() {
  return (
    <div className="paper flex-1">
      <main>
        <section className="home-width grid items-center gap-7 py-10 sm:py-14 lg:grid-cols-[1.1fr_1fr] lg:gap-10 lg:py-16">
          <div className="flex min-w-0 flex-col items-start gap-6">
            <h1 className="hero-heading font-black">
              Seu ano no<br />
              <span className="hero-highlight">código.</span>
            </h1>
            <p className="text-lg font-medium tracking-tight text-balance sm:text-xl">Veja sua atividade no GitHub em cinco stories.</p>
            <HomeForm />
            <Link className="text-link" href={getFirstStoryHref("octocat")}>Ver demonstração</Link>
          </div>
          <Suspense fallback={<div className="aspect-[520/420] w-full max-w-lg" />}>
            <HeroArt />
          </Suspense>
        </section>

        <div className="bg-background text-foreground">
          <div className="home-width grid items-center gap-5 py-7 md:grid-cols-[auto_minmax(0,1fr)] md:gap-10 md:py-9">
            <Suspense fallback={<WrappedCounterSkeleton />}>
              <WrappedCounter />
            </Suspense>
            <Suspense fallback={<AvatarWallSkeleton />}>
              <AvatarWall />
            </Suspense>
          </div>
        </div>

        <section className="home-width py-12 sm:py-18" aria-labelledby="featured-title">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 id="featured-title" className="text-[clamp(2.75rem,5vw,4rem)] leading-none font-black tracking-tight">Em destaque</h2>
              <p className="mt-3 font-medium sm:text-lg">Toque em um perfil para abrir a retrospectiva completa.</p>
            </div>
            <Link className="text-link" href="/ranking">Ver ranking <Icon name="diagonal" /></Link>
          </div>
          <Suspense fallback={<FeaturedWrappedsSkeleton />}>
            <FeaturedWrappeds />
          </Suspense>
        </section>
      </main>
      <footer className="bg-background text-foreground">
        <div className="home-width flex flex-wrap items-center justify-between gap-4 py-8 text-sm">
          <p><strong>GitHub Wrapped</strong> · Programação para Internet II · IFPI</p>
          <a className="inline-flex items-center gap-1 font-bold hover:text-accent hover:underline focus-visible:outline-accent" href={REPOSITORY_URL} target="_blank" rel="noreferrer">
            Repositório no GitHub <Icon name="diagonal" />
          </a>
        </div>
      </footer>
    </div>
  );
}
