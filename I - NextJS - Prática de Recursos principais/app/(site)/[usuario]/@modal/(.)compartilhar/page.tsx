import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getReactionCounts, getWrapped } from "@/lib/wrapped";
import { ModalShell } from "../../modal-shell";
import { ShareActions } from "../../share-actions";
import { SummaryCard, SummaryCardSkeleton } from "../../summary-card";

type ShareModalProps = PageProps<"/[usuario]/compartilhar">;

export default function ShareModal({ params }: ShareModalProps) {
  return (
    <ModalShell title="Compartilhar">
      <Suspense fallback={<SummaryCardSkeleton />}>
        <ShareModalDetails params={params} />
      </Suspense>
    </ModalShell>
  );
}

// Lê `params` dentro do <Suspense> para o modal abrir sem esperar os dados da URL.
async function ShareModalDetails({ params }: Pick<ShareModalProps, "params">) {
  const { usuario } = await params;
  const wrapped = await getWrapped(usuario);
  if (!wrapped) redirect(`/${encodeURIComponent(usuario)}`);
  const reactions = await getReactionCounts(wrapped.id);

  return (
    <>
      <SummaryCard wrapped={wrapped} reactions={reactions} />
      <div className="mt-6 space-y-4">
        <ShareActions username={wrapped.data.username} />
        {/* <a> comum: a navegação completa não é interceptada. Um <Link> para esta mesma URL cairia
            de novo no modal. */}
        <a className="inline-block font-semibold text-violet-700 hover:text-violet-900" href={`/${encodeURIComponent(usuario)}/compartilhar`}>Abrir página completa →</a>
      </div>
    </>
  );
}
