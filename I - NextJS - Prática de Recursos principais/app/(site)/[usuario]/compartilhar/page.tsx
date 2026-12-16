import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { isValidUsername } from "@/lib/validation";
import { getReactionCounts, getWrapped } from "@/lib/wrapped";
import { ShareActions } from "../share-actions";
import { SummaryCard, SummaryCardSkeleton } from "../summary-card";

type SharePageProps = PageProps<"/[usuario]/compartilhar">;

export default function SharePage({ params }: SharePageProps) {
  return (
    <main className="mx-auto w-full max-w-2xl px-6 py-16">
      <p className="text-sm font-semibold uppercase tracking-[0.25em] text-accent">Compartilhar</p>
      <Suspense fallback={<ShareDetailsFallback />}>
        <ShareDetails params={params} />
      </Suspense>
    </main>
  );
}

// Lê `params` dentro do <Suspense> para não bloquear a pré-renderização da página.
async function ShareDetails({ params }: Pick<SharePageProps, "params">) {
  const { usuario } = await params;
  if (!isValidUsername(usuario)) notFound();

  const wrapped = await getWrapped(usuario);
  // A capa decide entre oferecer a geração e mostrar o not-found.
  if (!wrapped) redirect(`/${encodeURIComponent(usuario)}`);
  const reactions = await getReactionCounts(wrapped.id);

  return (
    <>
      <h1 className="mb-8 mt-3 text-4xl font-bold tracking-tight">Wrapped de {wrapped.data.profile.name ?? wrapped.data.username}</h1>
      <SummaryCard wrapped={wrapped} reactions={reactions} />
      <div className="mt-8">
        <ShareActions username={wrapped.data.username} />
      </div>
      <Link className="mt-6 inline-block font-semibold text-accent hover:underline" href={`/${encodeURIComponent(usuario)}`}>Voltar ao Wrapped →</Link>
    </>
  );
}

function ShareDetailsFallback() {
  return (
    <>
      <div className="mb-8 mt-3 h-10 w-3/4 animate-pulse rounded bg-white/15" />
      <SummaryCardSkeleton />
    </>
  );
}
