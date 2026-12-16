import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { countWrappeds, getMostViewed, getRecentWrappeds } from "@/lib/wrapped";
import type { RecentWrapped } from "@/lib/types";

// Avatares necessários para cobrir a largura do mural, mesmo com poucos Wrappeds no banco.
const MIN_AVATARS = 14;
const SECONDS_PER_AVATAR = 4;

// O ano vem do Wrapped mais recente, e não de new Date(), porque a Home é pré-renderizada.
export async function LatestYear() {
  const [latest] = await getRecentWrappeds();
  return latest ? ` ${latest.year}` : null;
}

export async function WrappedCounter() {
  const total = await countWrappeds();
  return (
    <p className="flex flex-col gap-1">
      <span className="text-6xl font-black tabular-nums tracking-tight text-accent sm:text-7xl">{total.toLocaleString("pt-BR")}</span>
      <span className="text-zinc-400">Wrappeds gerados até agora</span>
    </p>
  );
}

export function WrappedCounterSkeleton() {
  return (
    <div className="animate-pulse" aria-busy="true" aria-label="Carregando o contador de Wrappeds">
      <div className="h-15 w-24 rounded-2xl bg-white/10 sm:h-18" />
      <div className="mt-1 h-6 w-56 rounded bg-white/10" />
    </div>
  );
}

export async function AvatarWall() {
  const recent = await getRecentWrappeds();
  if (!recent.length) return null;

  // A faixa tem duas metades iguais e anda 50%: quando a animação recomeça, a emenda não aparece.
  const itemsPerHalf = recent.length * Math.ceil(MIN_AVATARS / recent.length);
  const copies = Array.from({ length: itemsPerHalf * 2 - recent.length }, (_, index) => recent[index % recent.length]);

  return (
    <section aria-label="Wrappeds mais recentes">
      <div className="avatar-wall overflow-hidden">
        <div className="avatar-track flex w-max" style={{ "--wall-duration": `${itemsPerHalf * SECONDS_PER_AVATAR}s` } as CSSProperties}>
          <ul className="avatar-list flex">
            {recent.map((item) => <AvatarLink key={item.id} item={item} />)}
          </ul>
          <ul aria-hidden="true" className="avatar-copies flex">
            {copies.map((item, index) => <AvatarLink key={index} item={item} isCopy />)}
          </ul>
        </div>
      </div>
      <p className="mt-3 text-sm text-zinc-400">Os 20 mais recentes · toque num avatar para abrir o Wrapped</p>
    </section>
  );
}

// As cópias só preenchem a faixa: ficam fora da navegação por teclado e do pré-carregamento.
function AvatarLink({ item, isCopy = false }: { item: RecentWrapped; isCopy?: boolean }) {
  return (
    <li className="p-2">
      <Link
        className="block rounded-full ring-2 ring-white/15 hover:ring-accent"
        href={`/${encodeURIComponent(item.username)}`}
        prefetch={isCopy ? false : undefined}
        tabIndex={isCopy ? -1 : undefined}
        title={`@${item.username}`}
      >
        <Image className="size-16 rounded-full" src={item.avatarUrl} alt={`Wrapped de @${item.username}`} width={64} height={64} />
      </Link>
    </li>
  );
}

export function AvatarWallSkeleton() {
  return (
    <div className="animate-pulse" aria-busy="true" aria-label="Carregando os Wrappeds mais recentes">
      <div className="flex overflow-hidden">
        {Array.from({ length: MIN_AVATARS }, (_, index) => (
          <div key={index} className="p-2"><div className="size-16 rounded-full bg-white/10" /></div>
        ))}
      </div>
      <div className="mt-3 h-5 w-72 max-w-full rounded bg-white/10" />
    </div>
  );
}

export async function FeaturedWrappeds() {
  const featured = (await getMostViewed()).slice(0, 6);
  if (!featured.length) return <p className="text-zinc-400">Ainda não há Wrappeds. Gere o primeiro!</p>;

  return (
    <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
      {featured.map(({ id, username, views, data }) => (
        <li key={id}>
          <Link className="flex h-full flex-col gap-4 rounded-3xl border border-white/10 bg-white/5 p-4 hover:border-accent/60 hover:bg-white/10 sm:p-5" href={`/${encodeURIComponent(username)}`}>
            <span className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Image className="size-12 rounded-full" src={data.profile.avatarUrl} alt="" width={48} height={48} />
              <span className="min-w-0">
                <span className="block truncate font-bold">@{username}</span>
                <span className="block truncate text-sm text-accent">{data.languages[0]?.name ?? "Sem linguagem"}</span>
              </span>
            </span>
            <span className="mt-auto flex flex-wrap gap-x-4 gap-y-1 text-sm tabular-nums text-zinc-400">
              <span>{data.totals.stars.toLocaleString("pt-BR")} {data.totals.stars === 1 ? "estrela" : "estrelas"}</span>
              <span>{views.toLocaleString("pt-BR")} {views === 1 ? "visualização" : "visualizações"}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function FeaturedWrappedsSkeleton() {
  return (
    <div className="grid animate-pulse grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3" aria-busy="true" aria-label="Carregando os destaques">
      {Array.from({ length: 6 }, (_, index) => <div key={index} className="h-44 rounded-3xl bg-white/5 sm:h-31" />)}
    </div>
  );
}
