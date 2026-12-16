import { Icon } from "./ui-icon";
import { getFirstStoryHref } from "@/lib/stories";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { countWrappeds, getMostViewed, getRecentWrappeds } from "@/lib/wrapped";
import type { RecentWrapped } from "@/lib/types";

// Avatares necessários para cobrir a largura do mural, mesmo com poucos Wrappeds no banco.
const MIN_AVATARS = 14;
const SECONDS_PER_AVATAR = 4;

export async function WrappedCounter() {
  const total = await countWrappeds();
  return (
    <p className="flex items-center justify-center gap-4 md:border-r-2 md:border-white/40 md:pr-10">
      <span className="text-6xl font-black tabular-nums tracking-tight text-accent sm:text-7xl">{total.toLocaleString("pt-BR")}</span>
      <span className="max-w-28 text-lg leading-tight font-bold text-white">Wrappeds gerados</span>
    </p>
  );
}

export function WrappedCounterSkeleton() {
  return (
    <div className="flex items-center gap-4 animate-pulse" aria-busy="true" aria-label="Carregando o contador de Wrappeds">
      <div className="h-15 w-24 rounded-2xl bg-white/10 sm:h-18" />
      <div className="mt-1 h-6 w-28 rounded bg-white/10" />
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
    <section className="min-w-0" aria-label="Wrappeds mais recentes">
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
    </section>
  );
}

// As cópias só preenchem a faixa: ficam fora da navegação por teclado e do pré-carregamento.
function AvatarLink({ item, isCopy = false }: { item: RecentWrapped; isCopy?: boolean }) {
  return (
    <li className="p-2">
      <Link
        className="block rounded-full ring-2 ring-foreground hover:ring-accent focus-visible:outline-accent"
        href={getFirstStoryHref(item.username)}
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
    </div>
  );
}

const featuredColors = ["bg-lilac", "bg-bubblegum", "bg-accent", "bg-tangerine", "bg-lilac", "bg-bubblegum"];

function Metric({ name, value }: { name: "star" | "eye"; value: number }) {
  const label = name === "star"
    ? (value === 1 ? "Estrela" : "Estrelas")
    : (value === 1 ? "Visualização" : "Visualizações");
  const formatted = value.toLocaleString("pt-BR");
  return (
    <span className="flex min-w-0 flex-col items-center justify-center gap-1 px-1 py-3">
      <span className="flex max-w-full flex-wrap items-center justify-center gap-1.5 font-black tracking-tight tabular-nums [overflow-wrap:anywhere]">
        <Icon name={name} />
        <span className={formatted.length > 7 ? "text-lg" : "text-xl min-[360px]:text-2xl"}>{formatted}</span>
      </span>
      <span className="text-xs font-semibold">{label}</span>
    </span>
  );
}

export async function FeaturedWrappeds() {
  const featured = (await getMostViewed()).slice(0, featuredColors.length);
  if (!featured.length) return <p className="font-semibold">Ainda não há Wrappeds. Gere o primeiro!</p>;

  return (
    <ul className="featured-grid">
      {featured.map(({ id, username, views, data }, index) => (
        <li key={id}>
          <Link className={`panel flex h-full flex-col gap-4 border-3 border-black p-5 shadow-[6px_6px_0_black] ${featuredColors[index]}`}
            href={getFirstStoryHref(username)}>
            <span className="flex items-center gap-3">
              <Image className="size-14 shrink-0 rounded-full border-3 border-black bg-paper" src={data.profile.avatarUrl} alt="" width={56} height={56} />
              <span className="text-xl leading-tight font-black tracking-tight [overflow-wrap:anywhere]">@{username}</span>
            </span>
            <span className="mt-auto grid grid-cols-2 divide-x-2 divide-black rounded-xl border-2 border-black bg-paper">
              <Metric name="star" value={data.totals.stars} />
              <Metric name="eye" value={views} />
            </span>
            <span className="flex items-center gap-2 rounded-xl bg-background [overflow-wrap:anywhere] px-4 py-2.5 text-sm font-bold text-foreground">
              <span className={`size-3 shrink-0 rounded-full ${featuredColors[index]}`} />
              {data.languages[0]?.name ?? "Sem linguagem"}
            </span>
            <span className="flex items-center justify-between text-sm font-extrabold">
              GitHub Wrapped <Icon name="diagonal" />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function FeaturedWrappedsSkeleton() {
  return (
    <div className="featured-grid animate-pulse" aria-busy="true" aria-label="Carregando os destaques">
      {featuredColors.map((color, index) => <div key={index} className={`panel h-76 ${color}`} />)}
    </div>
  );
}
