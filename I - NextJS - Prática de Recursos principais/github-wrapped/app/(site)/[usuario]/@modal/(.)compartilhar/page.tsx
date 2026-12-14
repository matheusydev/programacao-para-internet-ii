import Link from "next/link";

export default async function ShareModal({
  params,
}: PageProps<"/[usuario]/compartilhar">) {
  const { usuario } = await params;

  return (
    <div className="fixed inset-0 z-10 grid place-items-center bg-black/50 p-6" role="presentation">
      <section aria-labelledby="share-title" aria-modal="true" role="dialog" className="w-full max-w-lg rounded-3xl bg-white p-8 shadow-2xl">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-violet-700">Compartilhar</p>
        <h1 id="share-title" className="mt-3 text-3xl font-bold">Wrapped de {usuario}</h1>
        <p className="mt-3 text-zinc-600">Esta tela abre como modal durante a navegação e possui um endereço próprio.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link className="rounded-full bg-violet-700 px-5 py-3 font-semibold text-white hover:bg-violet-800" href={`/${encodeURIComponent(usuario)}`}>Fechar</Link>
          <Link className="rounded-full border border-zinc-300 px-5 py-3 font-semibold hover:bg-zinc-100" href={`/${encodeURIComponent(usuario)}/compartilhar`}>Abrir página completa</Link>
        </div>
      </section>
    </div>
  );
}
