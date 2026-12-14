import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getWrapped } from "@/lib/wrapped";
import { RefreshButton } from "./refresh-button";

export default async function WrappedCoverPage({
  params,
}: PageProps<"/[usuario]">) {
  const { usuario } = await params;
  const year = new Date().getFullYear();
  const wrapped = await getWrapped(usuario, year);
  if (!wrapped) notFound();
  const metrics = wrapped.data;

  return (
    <main className="mx-auto flex min-h-[75vh] w-full max-w-3xl flex-col items-center justify-center gap-6 px-6 py-16 text-center">
      <Image className="rounded-full" src={metrics.profile.avatarUrl} alt={`Avatar de ${metrics.username}`} width={112} height={112} priority />
      <p className="text-sm font-semibold uppercase tracking-[0.25em] text-violet-700">Sua retrospectiva de {year}</p>
      <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">O ano de {metrics.profile.name ?? metrics.username}</h1>
      <p className="max-w-lg text-zinc-600">{metrics.totals.publicRepositories} repositórios públicos · {metrics.totals.stars} estrelas recebidas</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link className="rounded-full bg-violet-700 px-6 py-3 font-semibold text-white hover:bg-violet-800" href={`/${encodeURIComponent(usuario)}/numeros`}>
          Começar
        </Link>
        <Link className="rounded-full border border-zinc-300 px-6 py-3 font-semibold hover:bg-zinc-100" href={`/${encodeURIComponent(usuario)}/compartilhar`}>
          Compartilhar
        </Link>
      </div>
      <RefreshButton username={metrics.username} />
    </main>
  );
}
