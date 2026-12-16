export default function StoryLoading() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-6 py-10 sm:py-14" aria-busy="true" aria-label="Carregando tela da retrospectiva">
      <div className="h-4 w-48 animate-pulse rounded bg-current/15" />
      <div className="mt-5 h-12 w-3/4 max-w-lg animate-pulse rounded bg-current/20" />
      <div className="mt-4 h-5 w-full max-w-xl animate-pulse rounded bg-current/15" />
      <div className="mt-10 h-10 w-64 max-w-full animate-pulse rounded-full bg-current/15" />
    </main>
  );
}
