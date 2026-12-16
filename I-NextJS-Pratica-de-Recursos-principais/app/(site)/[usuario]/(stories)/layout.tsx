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
      <Image className="size-10 shrink-0 rounded-full border-2 border-current" src={wrapped.data.profile.avatarUrl} width={40} height={40} alt="" />
      <div className="min-w-0 leading-tight">
        <strong className="block truncate text-base font-black" title={wrapped.data.username}>@{wrapped.data.username}</strong>
        <span className="text-xs font-semibold">GitHub Wrapped {wrapped.year}</span>
      </div>
    </div>
  );
}

// O grupo (stories) persiste quando muda o segmento [tela].
export default function StoriesLayout({ children, params }: { children: ReactNode; params: Params }) {
  const header = <Suspense fallback={null}><StoryHeader params={params} /></Suspense>;
  return <StoryProgress header={header}>{children}</StoryProgress>;
}
