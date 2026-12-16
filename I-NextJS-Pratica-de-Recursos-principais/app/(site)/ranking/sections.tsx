import Image from "next/image";
import Link from "next/link";
import { getMostReacted, getMostViewed } from "@/lib/wrapped";

export async function MostViewedSection() {
  const mostViewed = (await getMostViewed()).slice(0, 5);
  return (
    <section className="min-h-40 rounded-3xl border border-white/10 bg-white/5 p-4 sm:p-7">
      <h2 className="text-2xl font-bold tracking-tight"><span className="text-accent">Top 5</span> mais vistos</h2>
      {mostViewed.length ? (
        <ol className="mt-6 space-y-1">
          {mostViewed.map((item, index) => (
            <li key={item.id} className="rounded-2xl first:bg-accent/10 first:text-accent">
              <Link
                className="flex items-center gap-2 rounded-2xl px-2 py-3 hover:bg-white/5 sm:gap-3 sm:px-3"
                href={`/${encodeURIComponent(item.username)}`}
              >
                <span className="w-5 shrink-0 text-center text-lg font-black tabular-nums">{index + 1}</span>
                <Image className="size-10 shrink-0 rounded-full sm:size-12" src={item.data.profile.avatarUrl} width={48} height={48} alt="" />
                <span className="min-w-0 flex-1 truncate font-semibold">@{item.username}</span>
                <span className="shrink-0 text-right">
                  <strong className="block text-lg tabular-nums">{item.views.toLocaleString("pt-BR")}</strong>
                  <span className="block text-xs text-zinc-300">{item.views === 1 ? "visualização" : "visualizações"}</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      ) : <p className="mt-4 text-sm text-zinc-400">Ainda não há Wrappeds no ranking.</p>}
    </section>
  );
}

export async function MostReactedSection() {
  const mostReacted = await getMostReacted();
  return (
    <section className="min-h-40 rounded-3xl border border-white/10 bg-white/5 p-6">
      <h2 className="text-xl font-semibold">Mais reagidos</h2>
      {mostReacted.length ? (
        <ol className="mt-4 space-y-3">
          {mostReacted.map((item, index) => (
            <li key={item.id} className="flex items-center justify-between gap-3 text-sm">
              <Link className="font-medium text-accent hover:underline" href={`/${encodeURIComponent(item.username)}`}>{index + 1}. {item.username}</Link>
              <span className="text-zinc-400">{item.reactions.toLocaleString("pt-BR")} reações</span>
            </li>
          ))}
        </ol>
      ) : <p className="mt-4 text-sm text-zinc-400">Ainda não há reações no ranking.</p>}
    </section>
  );
}
