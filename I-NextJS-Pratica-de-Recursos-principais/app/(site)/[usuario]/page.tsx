import { getFirstStoryHref } from "@/lib/stories";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { fetchGithubProfile } from "@/lib/github";
import { isValidUsername } from "@/lib/validation";
import { getWrapped } from "@/lib/wrapped";
import { HomeForm } from "../home-form";
import { RefreshButton } from "./refresh-button";

export default async function WrappedCoverPage({
  params,
}: PageProps<"/[usuario]">) {
  const { usuario } = await params;
  if (!isValidUsername(usuario)) notFound();

  const wrapped = await getWrapped(usuario);
  if (!wrapped) return <MissingWrapped username={usuario} />;
  const metrics = wrapped.data;

  return (
    <main className="mx-auto flex min-h-[75vh] w-full max-w-3xl flex-col items-center justify-center gap-6 px-6 py-16 text-center">
      <Image className="rounded-full" src={metrics.profile.avatarUrl} alt={`Avatar de ${metrics.username}`} width={112} height={112} priority />
      <p className="text-sm font-semibold uppercase tracking-[0.25em] text-accent">Sua retrospectiva de {wrapped.year}</p>
      <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">O ano de {metrics.profile.name ?? metrics.username}</h1>
      <p className="max-w-lg text-zinc-400">{metrics.totals.publicRepositories} repositórios públicos · {metrics.totals.stars} estrelas recebidas</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link className="rounded-full bg-accent px-6 py-3 font-semibold text-black hover:bg-accent/85" href={getFirstStoryHref(usuario)}>
          Começar
        </Link>
        <Link className="rounded-full border border-white/20 px-6 py-3 font-semibold hover:bg-white/10" href={`/${encodeURIComponent(usuario)}/compartilhar`}>
          Compartilhar
        </Link>
      </div>
      <RefreshButton username={metrics.username} />
    </main>
  );
}

// Capa de quem ainda não tem Wrapped salvo: confere no GitHub se o usuário existe.
async function MissingWrapped({ username }: { username: string }) {
  const result = await fetchGithubProfile(username);

  if (!result.ok) {
    // Usuário inexistente: aparece o not-found.tsx deste segmento.
    if (result.status === 404) notFound();
    // Limite (403/429) ou falha da API: o erro sobe até o error.tsx deste segmento.
    throw new Error(`GitHub API request failed with status ${result.status}`);
  }

  const profile = result.data;
  return (
    <main className="mx-auto flex min-h-[75vh] w-full max-w-3xl flex-col items-center justify-center gap-6 px-6 py-16 text-center">
      <Image className="rounded-full" src={profile.avatar_url} alt={`Avatar de ${profile.login}`} width={112} height={112} priority />
      <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">{profile.name ?? profile.login} ainda não tem um Wrapped</h1>
      <HomeForm username={profile.login} />
    </main>
  );
}
