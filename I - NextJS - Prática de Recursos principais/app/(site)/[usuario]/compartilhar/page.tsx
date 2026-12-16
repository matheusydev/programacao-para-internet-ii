import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getReactionCounts, getWrapped } from "@/lib/wrapped";

type SharePageProps = PageProps<"/[usuario]/compartilhar">;

export default function SharePage({ params }: SharePageProps) {
  return (
    <main className="mx-auto w-full max-w-2xl px-6 py-16">
      <p className="text-sm font-semibold uppercase tracking-[0.25em] text-violet-700">Compartilhar</p>
      <Suspense fallback={<ShareDetailsFallback />}>
        <ShareDetails params={params} />
      </Suspense>
    </main>
  );
}

// Lê `params` dentro do <Suspense> para não bloquear a pré-renderização da página.
async function ShareDetails({ params }: Pick<SharePageProps, "params">) {
  const { usuario } = await params;
  const year = new Date().getFullYear();
  const wrapped = await getWrapped(usuario, year);
  if (!wrapped) notFound();
  const metrics = wrapped.data;
  const reactions = await getReactionCounts(wrapped.id);

  return (
    <>
      <h1 className="mt-3 text-4xl font-bold tracking-tight">Wrapped de {metrics.profile.name ?? metrics.username}</h1>
      <p className="mt-4 text-zinc-600">GitHub Wrapped {year}: {metrics.totals.publicRepositories} repositórios públicos, {metrics.totals.followers} seguidores e {metrics.totals.stars} estrelas.</p>
      <p className="mt-2 text-zinc-600">Linguagem em destaque: {metrics.languages[0]?.name ?? "sem dados"}. Repositório em destaque: {metrics.featuredRepository?.name ?? "sem dados"}.</p>
      <p className="mt-3 text-sm text-zinc-600">🔥 {reactions.fogo} · 👏 {reactions.palmas} · 🤯 {reactions.uau}</p>
      <Link className="mt-8 inline-block rounded-full bg-violet-700 px-6 py-3 font-semibold text-white hover:bg-violet-800" href={`/${encodeURIComponent(usuario)}`}>Voltar ao Wrapped</Link>
    </>
  );
}

function ShareDetailsFallback() {
  return (
    <div className="animate-pulse" aria-busy="true" aria-label="Carregando dados do Wrapped">
      <div className="mt-3 h-10 w-3/4 rounded bg-zinc-200" />
      <div className="mt-4 h-5 w-full rounded bg-zinc-100" />
      <div className="mt-2 h-5 w-5/6 rounded bg-zinc-100" />
      <div className="mt-3 h-5 w-40 rounded bg-zinc-100" />
      <div className="mt-8 h-12 w-48 rounded-full bg-zinc-200" />
    </div>
  );
}
