import Link from "next/link";

export default async function SharePage({
  params,
}: PageProps<"/[usuario]/compartilhar">) {
  const { usuario } = await params;

  return (
    <main className="mx-auto w-full max-w-2xl px-6 py-16">
      <p className="text-sm font-semibold uppercase tracking-[0.25em] text-violet-700">Compartilhar</p>
      <h1 className="mt-3 text-4xl font-bold tracking-tight">Wrapped de {usuario}</h1>
      <p className="mt-4 text-zinc-600">Esta página também pode ser aberta diretamente pelo endereço.</p>
      <Link className="mt-8 inline-block rounded-full bg-violet-700 px-6 py-3 font-semibold text-white hover:bg-violet-800" href={`/${encodeURIComponent(usuario)}`}>Voltar ao Wrapped</Link>
    </main>
  );
}
