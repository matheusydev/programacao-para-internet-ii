"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

const STORY_DURATION_MS = 6000;

type StoryProgressProps = {
  activeIndex: number;
  total: number;
  username: string;
  slugs: readonly string[];
};

export function StoryProgress({ activeIndex, total, username, slugs }: StoryProgressProps) {
  const router = useRouter();
  const [progressState, setProgressState] = useState({ activeIndex, value: 0 });
  const progress = progressState.activeIndex === activeIndex ? progressState.value : 0;
  const viewedUser = useRef<string | null>(null);

  useEffect(() => {
    if (viewedUser.current === username) return;
    viewedUser.current = username;
    void fetch(`/api/wrapped/${encodeURIComponent(username)}/view`, {
      method: "POST",
      keepalive: true,
    }).catch(() => undefined);
  }, [username]);

  useEffect(() => {
    if (activeIndex < 0 || activeIndex >= total) return;

    const startedAt = performance.now();
    let hasNavigated = false;
    const timer = window.setInterval(() => {
      const elapsed = performance.now() - startedAt;
      const nextProgress = Math.min((elapsed / STORY_DURATION_MS) * 100, 100);
      setProgressState({ activeIndex, value: nextProgress });

      if (nextProgress >= 100 && activeIndex < total - 1 && !hasNavigated) {
        hasNavigated = true;
        window.clearInterval(timer);
        router.push(`/${encodeURIComponent(username)}/${slugs[activeIndex + 1]}`);
      }
    }, 50);

    return () => window.clearInterval(timer);
  }, [activeIndex, router, slugs, total, username]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
      ) return;

      if (event.key === "ArrowRight" && activeIndex < total - 1) {
        router.push(`/${encodeURIComponent(username)}/${slugs[activeIndex + 1]}`);
      }

      if (event.key === "ArrowLeft") {
        const previous = activeIndex > 0
          ? `/${encodeURIComponent(username)}/${slugs[activeIndex - 1]}`
          : `/${encodeURIComponent(username)}`;
        router.push(previous);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeIndex, router, slugs, total, username]);

  function goToStory(index: number) {
    if (index === activeIndex) return;
    router.push(`/${encodeURIComponent(username)}/${slugs[index]}`);
  }

  return (
    <div
      className="sticky top-0 z-20 flex gap-1 bg-white/90 px-3 py-3 backdrop-blur"
      role="group"
      aria-label={`Tela ${activeIndex + 1} de ${total}`}
    >
      {Array.from({ length: total }, (_, index) => (
        <button
          key={index}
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
