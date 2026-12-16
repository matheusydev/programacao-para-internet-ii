"use client";

// retry() busca os dados no servidor de novo e renderiza; reset() só renderizaria outra vez, sem
// buscar, e repetiria o mesmo erro.
export default function StoryError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center gap-5 px-6 py-16 text-center">
      <p className="text-sm font-semibold uppercase tracking-[0.25em]">Não foi possível carregar</p>
      <h1 className="text-4xl font-black tracking-tight">Algo deu errado</h1>
      <p className="max-w-md opacity-80">Não conseguimos carregar os dados agora. Tente novamente em instantes.</p>
      <button className="rounded-full bg-(--story-fg) px-6 py-3 font-semibold text-(--story-bg) hover:opacity-90" onClick={() => retry()} type="button">
        Tentar de novo
      </button>
    </main>
  );
}
