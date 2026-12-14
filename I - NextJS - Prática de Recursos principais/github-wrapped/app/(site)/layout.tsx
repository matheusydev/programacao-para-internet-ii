import Link from "next/link";

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <header className="border-b border-zinc-200">
        <nav className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4" aria-label="Navegação do site">
          <Link className="font-bold tracking-tight" href="/">GitHub Wrapped</Link>
          <Link className="text-sm font-medium text-zinc-600 hover:text-violet-700" href="/ranking">Ranking</Link>
        </nav>
      </header>
      {children}
    </>
  );
}
