import Link from "next/link";

export default function WrappedNotFound() {
  return (
    <main className="mx-auto flex min-h-[75vh] w-full max-w-2xl flex-col items-center justify-center gap-5 px-6 py-16 text-center">
      <p className="text-sm font-semibold uppercase tracking-[0.25em] text-violet-700">GitHub Wrapped</p>
      <h1 className="text-4xl font-bold tracking-tight">Wrapped não encontrado</h1>
      <p className="max-w-md text-zinc-600">Esse usuário não existe no GitHub ou essa tela da retrospectiva não está disponível.</p>
      <Link className="rounded-full bg-violet-700 px-6 py-3 font-semibold text-white hover:bg-violet-800" href="/">Voltar ao início</Link>
    </main>
  );
}
