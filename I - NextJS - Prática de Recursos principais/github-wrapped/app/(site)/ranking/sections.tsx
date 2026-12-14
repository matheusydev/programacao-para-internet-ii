import Link from "next/link";
import { getMostReacted, getMostViewed } from "@/lib/wrapped";

export async function MostViewedSection() {
  const mostViewed = await getMostViewed();
  return (
    <section className="min-h-40 rounded-3xl border border-zinc-200 bg-white p-6">
      <h2 className="text-xl font-semibold">Mais vistos</h2>
      {mostViewed.length ? (
        <ol className="mt-4 space-y-3">
          {mostViewed.map((item, index) => (
            <li key={item.id} className="flex items-center justify-between gap-3 text-sm">
              <Link className="font-medium text-violet-800 hover:underline" href={`/${encodeURIComponent(item.username)}`}>{index + 1}. {item.username}</Link>
              <span className="text-zinc-600">{item.views.toLocaleString("pt-BR")} visualizações</span>
            </li>
          ))}
        </ol>
      ) : <p className="mt-4 text-sm text-zinc-600">Ainda não há Wrappeds no ranking.</p>}
    </section>
  );
}

export async function MostReactedSection() {
  const mostReacted = await getMostReacted();
  return (
    <section className="min-h-40 rounded-3xl border border-zinc-200 bg-white p-6">
      <h2 className="text-xl font-semibold">Mais reagidos</h2>
      {mostReacted.length ? (
        <ol className="mt-4 space-y-3">
          {mostReacted.map((item, index) => (
            <li key={item.id} className="flex items-center justify-between gap-3 text-sm">
              <Link className="font-medium text-violet-800 hover:underline" href={`/${encodeURIComponent(item.username)}`}>{index + 1}. {item.username}</Link>
              <span className="text-zinc-600">{item.reactions.toLocaleString("pt-BR")} reações</span>
            </li>
          ))}
        </ol>
      ) : <p className="mt-4 text-sm text-zinc-600">Ainda não há reações no ranking.</p>}
    </section>
  );
}
