// Com Cache Components, `params` só é conhecido na requisição, e lê-lo fora de um
// <Suspense> quebra a pré-renderização. Este arquivo cria o limite de Suspense da capa
// e de tudo abaixo de [usuario], inclusive o player do grupo (stories), que lê
// a tela e o usuário da URL e fica acima do loading.tsx de [tela].
export default function WrappedCoverLoading() {
  return (
    <main className="mx-auto flex min-h-[75vh] w-full max-w-3xl flex-col items-center justify-center gap-6 px-6 py-16" aria-busy="true" aria-label="Carregando retrospectiva">
      <div className="size-28 animate-pulse rounded-full bg-zinc-200" />
      <div className="h-5 w-64 max-w-full animate-pulse rounded bg-violet-100" />
      <div className="h-12 w-full max-w-lg animate-pulse rounded bg-zinc-200" />
      <div className="h-12 w-36 animate-pulse rounded-full bg-zinc-100" />
    </main>
  );
}
