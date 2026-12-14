export default function StoryLoading() {
  return (
    <main className="mx-auto flex min-h-[75vh] w-full max-w-3xl flex-col justify-center px-6 py-16" aria-busy="true" aria-label="Carregando tela da retrospectiva">
      <div className="h-4 w-48 animate-pulse rounded bg-violet-100" />
      <div className="mt-5 h-12 w-3/4 max-w-lg animate-pulse rounded bg-zinc-200" />
      <div className="mt-4 h-5 w-full max-w-xl animate-pulse rounded bg-zinc-100" />
      <div className="mt-10 h-10 w-64 animate-pulse rounded-full bg-zinc-100" />
    </main>
  );
}
