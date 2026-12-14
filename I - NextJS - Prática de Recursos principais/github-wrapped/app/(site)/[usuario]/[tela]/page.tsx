import Link from "next/link";
import { notFound } from "next/navigation";

const telas = [
  ["numeros", "Números do ano"],
  ["linguagens", "Linguagens"],
  ["destaque", "Repositório destaque"],
  ["ritmo", "Ritmo"],
  ["resumo", "Resumo"],
] as const;

export default async function StoryPage({
  params,
}: PageProps<"/[usuario]/[tela]">) {
  const { usuario, tela } = await params;
  const titulo = telas.find(([slug]) => slug === tela)?.[1];

  if (!titulo) notFound();

  return (
    <main className="mx-auto flex min-h-[75vh] w-full max-w-3xl flex-col justify-center px-6 py-16">
      <p className="text-sm font-semibold uppercase tracking-[0.25em] text-violet-700">{usuario} · GitHub Wrapped</p>
      <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">{titulo}</h1>
      <p className="mt-4 text-zinc-600">Tela de exemplo. As métricas serão carregadas do banco nas etapas seguintes.</p>
      <nav aria-label="Telas da retrospectiva" className="mt-10 flex flex-wrap gap-3">
        {telas.map(([slug, label]) => (
          <Link key={slug} href={`/${encodeURIComponent(usuario)}/${slug}`} aria-current={slug === tela ? "page" : undefined} className={`rounded-full px-4 py-2 text-sm font-medium ${slug === tela ? "bg-violet-700 text-white" : "border border-zinc-300 hover:bg-zinc-100"}`}>
            {label}
          </Link>
        ))}
      </nav>
      <Link className="mt-8 font-semibold text-violet-700 hover:text-violet-900" href={`/${encodeURIComponent(usuario)}`}>Voltar à capa →</Link>
    </main>
  );
}
