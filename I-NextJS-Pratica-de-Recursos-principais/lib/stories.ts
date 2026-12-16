// Fonte única das telas do Wrapped, usada pelo player e pela página de cada tela.
export const stories = [
  { slug: "numeros", title: "Números do ano" },
  { slug: "linguagens", title: "Linguagens" },
  { slug: "destaque", title: "Repositório destaque" },
  { slug: "ritmo", title: "Ritmo" },
  { slug: "resumo", title: "Resumo" },
] as const;

export const STORY_DURATION_MS = 6000;

/** Posição da tela na sequência, ou -1 se o slug não for uma tela conhecida. */
export function getStoryIndex(slug: string | null) {
  return stories.findIndex((story) => story.slug === slug);
}

export function getStoryHref(username: string, slug: string) {
  return `/${encodeURIComponent(username)}/${slug}`;
}

export function getFirstStoryHref(username: string) {
  return getStoryHref(username, stories[0].slug);
}
