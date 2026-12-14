import Link from "next/link";

export default async function WrappedCoverPage({
  params,
}: PageProps<"/[usuario]">) {
  const { usuario } = await params;

  return (
    <main className="mx-auto flex min-h-[75vh] w-full max-w-3xl flex-col items-center justify-center gap-6 px-6 py-16 text-center">
      <div className="grid size-24 place-items-center rounded-full bg-violet-100 text-3xl font-bold text-violet-800" aria-hidden="true">
        {usuario.slice(0, 1).toUpperCase()}
      </div>
      <p className="text-sm font-semibold uppercase tracking-[0.25em] text-violet-700">Retrospectiva de exemplo</p>
      <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">O ano de {usuario}</h1>
      <p className="max-w-lg text-zinc-600">Esta capa demonstra a rota dinâmica. Os dados reais do perfil serão conectados nas próximas etapas.</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link className="rounded-full bg-violet-700 px-6 py-3 font-semibold text-white hover:bg-violet-800" href={`/${encodeURIComponent(usuario)}/numeros`}>
          Começar
        </Link>
        <Link className="rounded-full border border-zinc-300 px-6 py-3 font-semibold hover:bg-zinc-100" href={`/${encodeURIComponent(usuario)}/compartilhar`}>
          Compartilhar
        </Link>
      </div>
    </main>
  );
}
