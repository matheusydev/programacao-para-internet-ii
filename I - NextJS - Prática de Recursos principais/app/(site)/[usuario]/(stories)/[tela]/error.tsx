"use client";

// retry() busca os dados no servidor de novo e renderiza; reset() só renderizaria outra vez, sem
// buscar, e repetiria o mesmo erro.
export default function StoryError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main className="mx-auto flex min-h-[75vh] w-full max-w-2xl flex-col items-center justify-center gap-5 px-6 py-16 text-center">
      <p className="text-sm font-semibold uppercase tracking-[0.25em] text-rose-700">Não foi possível carregar</p>
      <h1 className="text-4xl font-bold tracking-tight">Algo deu errado</h1>
      <p className="max-w-md text-zinc-600">Tente novamente em instantes. A API do GitHub pode estar indisponível ou ter atingido o limite de requisições.</p>
      <button className="rounded-full bg-violet-700 px-6 py-3 font-semibold text-white hover:bg-violet-800" onClick={() => retry()} type="button">
        Tentar de novo
      </button>
    </main>
  );
}
