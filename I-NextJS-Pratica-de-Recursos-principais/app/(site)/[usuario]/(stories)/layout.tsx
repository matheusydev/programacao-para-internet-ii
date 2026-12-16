import Image from "next/image";
import { Suspense, type ReactNode } from "react";
import { getWrapped } from "@/lib/wrapped";
import { StoryProgress } from "./story-progress";

type Params = Promise<{ usuario: string }>;

async function StoryHeader({ params }: { params: Params }) {
  const { usuario } = await params;
  const wrapped = await getWrapped(usuario);
  if (!wrapped) return null;

  return (
    <div className="flex min-w-0 items-center gap-2 text-sm">
      <Image className="size-8 shrink-0 rounded-full" src={wrapped.data.profile.avatarUrl} width={32} height={32} alt="" />
      <strong className="truncate">@{wrapped.data.username}</strong>
      <span className="shrink-0 text-xs">· Wrapped {wrapped.year}</span>
    </div>
  );
}

// O grupo (stories) persiste quando muda o segmento [tela].
export default function StoriesLayout({ children, params }: { children: ReactNode; params: Params }) {
  const header = <Suspense fallback={null}><StoryHeader params={params} /></Suspense>;
  return <StoryProgress header={header}>{children}</StoryProgress>;
}
