"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { useParams, useRouter, useSelectedLayoutSegment } from "next/navigation";
import { getStoryHref, getStoryIndex, stories, STORY_DURATION_MS } from "@/lib/stories";

const total = stories.length;

// Marca a visualização na sessão da aba e diz se ela ainda não tinha sido registrada.
function markViewed(username: string) {
  const key = `wrapped:view:${username.toLowerCase()}`;
  try {
    if (sessionStorage.getItem(key)) return false;
    sessionStorage.setItem(key, "1");
  } catch {
    // Sem sessionStorage (bloqueado pelo navegador), conta uma vez por montagem do player.
  }
  return true;
}

export function StoryProgress() {
  const router = useRouter();
  const { usuario: username } = useParams<{ usuario: string }>();
  const activeIndex = getStoryIndex(useSelectedLayoutSegment());
  const isStory = activeIndex >= 0;
  const [progressState, setProgressState] = useState({ activeIndex, value: 0 });
  const progress = progressState.activeIndex === activeIndex ? progressState.value : 0;

  useEffect(() => {
    if (!isStory || !markViewed(username)) return;
    void fetch(`/api/wrapped/${encodeURIComponent(username)}/view`, {
      method: "POST",
      keepalive: true,
    }).catch(() => undefined);
  }, [isStory, username]);

  useEffect(() => {
    if (activeIndex < 0) return;

    const startedAt = performance.now();
    let hasNavigated = false;
    const timer = window.setInterval(() => {
      const elapsed = performance.now() - startedAt;
      const nextProgress = Math.min((elapsed / STORY_DURATION_MS) * 100, 100);
      setProgressState({ activeIndex, value: nextProgress });

      if (nextProgress >= 100 && activeIndex < total - 1 && !hasNavigated) {
        hasNavigated = true;
        window.clearInterval(timer);
        router.push(getStoryHref(username, stories[activeIndex + 1].slug));
      }
    }, 50);

    return () => window.clearInterval(timer);
  }, [activeIndex, router, username]);

  // useEffectEvent sempre lê a tela atual, então o listener pode ser registrado uma vez só.
  const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (!isStory) return;

    const target = event.target;
    if (
      target instanceof HTMLElement &&
      (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
    ) return;

    if (event.key === "ArrowRight" && activeIndex < total - 1) {
      router.push(getStoryHref(username, stories[activeIndex + 1].slug));
    }

    if (event.key === "ArrowLeft") {
      router.push(
        activeIndex > 0
          ? getStoryHref(username, stories[activeIndex - 1].slug)
          : `/${encodeURIComponent(username)}`,
      );
    }
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => handleKeyDown(event);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);

  function goToStory(index: number) {
    if (index === activeIndex) return;
    router.push(getStoryHref(username, stories[index].slug));
  }

  if (!isStory) return null;

  return (
    <div
      className="sticky top-0 z-20 flex gap-1 bg-white/90 px-3 py-3 backdrop-blur"
      role="group"
      aria-label={`Tela ${activeIndex + 1} de ${total}`}
    >
      {stories.map((story, index) => (
        <button
          key={story.slug}
          type="button"
          className="flex h-6 flex-1 items-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-700"
          aria-label={`Ir para a tela ${index + 1}`}
          aria-current={index === activeIndex ? "step" : undefined}
          onClick={() => goToStory(index)}
        >
          <span className="h-1 w-full overflow-hidden rounded-full bg-zinc-200">
            <span
              className="block h-full rounded-full bg-violet-700"
              style={{ width: index < activeIndex ? "100%" : index === activeIndex ? `${progress}%` : "0%" }}
            />
          </span>
        </button>
      ))}
      <span className="sr-only" aria-live="polite">Tela {activeIndex + 1} de {total}</span>
    </div>
  );
}
