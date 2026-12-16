"use client";

import Link from "next/link";

// Recebe as falhas da capa, como o limite da API do GitHub. retry() busca os dados de novo.
export default function WrappedCoverError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main className="mx-auto flex min-h-[75vh] w-full max-w-2xl flex-col items-center justify-center gap-5 px-6 py-16 text-center">
      <p className="text-sm font-semibold uppercase tracking-[0.25em] text-rose-700">Não foi possível carregar</p>
      <h1 className="text-4xl font-bold tracking-tight">Algo deu errado</h1>
      <p className="max-w-md text-zinc-600">A API do GitHub pode ter atingido o limite de requisições ou estar fora do ar. Tente novamente em instantes.</p>
      <div className="flex flex-wrap justify-center gap-3">
        <button className="rounded-full bg-violet-700 px-6 py-3 font-semibold text-white hover:bg-violet-800" onClick={() => retry()} type="button">
          Tentar de novo
        </button>
        <Link className="rounded-full border border-zinc-300 px-6 py-3 font-semibold hover:bg-zinc-100" href="/">Voltar ao início</Link>
      </div>
    </main>
  );
}
