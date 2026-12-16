import { getFirstStoryHref } from "@/lib/stories";
import Image from "next/image";
import Link from "next/link";
import { getMostReacted, getMostViewed } from "@/lib/wrapped";

export async function MostViewedSection() {
  const mostViewed = (await getMostViewed()).slice(0, 5);
  return (
    <section className="panel min-h-40 bg-lilac p-3 sm:p-6">
      <h2 className="text-2xl font-black tracking-tight"><span className="rounded-xl bg-ink px-2 py-1 text-accent">Top 5</span> mais vistos</h2>
      {mostViewed.length ? (
        <ol className="mt-6 space-y-1">
          {mostViewed.map((item, index) => (
            <li key={item.id} className="rounded-2xl first:bg-accent">
              <Link
                className="flex items-center gap-2 rounded-2xl px-2 py-3 hover:bg-paper sm:gap-3 sm:px-3"
                href={getFirstStoryHref(item.username)}
              >
                <span className="w-5 shrink-0 text-center text-lg font-black tabular-nums">{index + 1}</span>
                <Image className="size-10 shrink-0 rounded-full sm:size-12" src={item.data.profile.avatarUrl} width={48} height={48} alt="" />
                <span className="min-w-0 flex-1 truncate font-semibold">@{item.username}</span>
                <span className="shrink-0 text-right">
                  <strong className="block text-lg tabular-nums">{item.views.toLocaleString("pt-BR")}</strong>
                  <span className="block text-xs font-medium">{item.views === 1 ? "visualização" : "visualizações"}</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      ) : <p className="mt-4 text-sm">Ainda não há Wrappeds no ranking.</p>}
    </section>
  );
}

export async function MostReactedSection() {
  const mostReacted = await getMostReacted();
  return (
    <section className="panel min-h-40 bg-bubblegum p-5 sm:p-6">
      <h2 className="text-2xl font-black tracking-tight">Mais reagidos</h2>
      {mostReacted.length ? (
        <ol className="mt-4 divide-y-2 divide-ink">
          {mostReacted.map((item, index) => (
            <li key={item.id} className="flex items-center justify-between gap-3 py-3">
              <Link className="truncate font-bold hover:underline" href={getFirstStoryHref(item.username)}>{index + 1}. {item.username}</Link>
              <span className="shrink-0 text-sm font-medium tabular-nums">{item.reactions.toLocaleString("pt-BR")} reações</span>
            </li>
          ))}
        </ol>
      ) : <p className="mt-4 text-sm">Ainda não há reações no ranking.</p>}
    </section>
  );
}
