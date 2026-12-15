import { StoryProgress } from "./story-progress";

const storySlugs = ["numeros", "linguagens", "destaque", "ritmo", "resumo"];

export default async function StoryLayout({
  children,
  params,
}: LayoutProps<"/[usuario]/[tela]">) {
  const { tela, usuario } = await params;
  const activeIndex = storySlugs.indexOf(tela);

  return (
    <>
      <StoryProgress
        activeIndex={activeIndex}
        total={storySlugs.length}
        username={usuario}
        slugs={storySlugs}
      />
      {children}
    </>
  );
}
