"use client";

import { useEffect, useEffectEvent, useRef, useState, useSyncExternalStore, type MouseEvent, type ReactNode } from "react";
import { useParams, useRouter, useSelectedLayoutSegment } from "next/navigation";
import { getStoryHref, getStoryIndex, stories, STORY_DURATION_MS } from "@/lib/stories";

const total = stories.length;
const FIELDS = "input, textarea, select, [contenteditable]";
const INTERACTIVE = "a, button, input, textarea, select, label, form, [data-story-ignore]";

function subscribeToVisibility(onChange: () => void) {
  document.addEventListener("visibilitychange", onChange);
  return () => document.removeEventListener("visibilitychange", onChange);
}

// O sessionStorage pode estar bloqueado pelo navegador; nesse caso, vale só o useRef do player.
function wasViewed(key: string) {
  try {
    return sessionStorage.getItem(key) !== null;
  } catch {
    return false;
  }
}

function markViewed(key: string) {
  try {
    sessionStorage.setItem(key, "1");
  } catch {}
}

export function StoryProgress({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { usuario: username } = useParams<{ usuario: string }>();
  const activeIndex = getStoryIndex(useSelectedLayoutSegment());
  const isStory = activeIndex >= 0;

  const [isPaused, setIsPaused] = useState(false);
  const isTabHidden = useSyncExternalStore(subscribeToVisibility, () => document.hidden, () => false);
  const isRunning = isStory && !isPaused && !isTabHidden;

  const [progressState, setProgressState] = useState({ activeIndex, value: 0 });
  const progress = progressState.activeIndex === activeIndex ? progressState.value : 0;
  // Tempo já exibido da tela atual, para a barra retomar de onde parou depois de uma pausa.
  const elapsed = useRef({ activeIndex, ms: 0 });
  const viewRequested = useRef(false);

  useEffect(() => {
    const key = `wrapped:view:${username.toLowerCase()}`;
    if (!isStory || viewRequested.current || wasViewed(key)) return;

    // O ref evita um segundo envio enquanto o primeiro está em andamento. A marca na sessão só é
    // gravada com a confirmação: sem Wrapped (404) ou em caso de falha, nada fica registrado.
    viewRequested.current = true;
    fetch(`/api/wrapped/${encodeURIComponent(username)}/view`, { method: "POST", keepalive: true })
      .then((response) => {
        if (response.ok) markViewed(key);
        else viewRequested.current = false;
      })
      .catch(() => {
        viewRequested.current = false;
      });
  }, [isStory, username]);

  // Ao sair do player (por exemplo, para a capa), a tela recomeça do zero na próxima visita.
  useEffect(() => {
    return () => {
      elapsed.current = { activeIndex: -1, ms: 0 };
    };
  }, []);

  useEffect(() => {
    if (!isRunning) return;
    if (elapsed.current.activeIndex !== activeIndex) elapsed.current = { activeIndex, ms: 0 };

    let lastTick = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      elapsed.current.ms += now - lastTick;
      lastTick = now;
      const nextProgress = Math.min((elapsed.current.ms / STORY_DURATION_MS) * 100, 100);
      setProgressState({ activeIndex, value: nextProgress });

      if (nextProgress >= 100) {
        window.clearInterval(timer);
        if (activeIndex < total - 1) router.push(getStoryHref(username, stories[activeIndex + 1].slug));
      }
    }, 50);

    return () => window.clearInterval(timer);
  }, [activeIndex, isRunning, router, username]);

  function goForward() {
    if (activeIndex < total - 1) router.push(getStoryHref(username, stories[activeIndex + 1].slug));
  }

  function goBack() {
    router.push(
      activeIndex > 0
        ? getStoryHref(username, stories[activeIndex - 1].slug)
        : `/${encodeURIComponent(username)}`,
    );
  }

  function goToStory(index: number) {
    if (index !== activeIndex) router.push(getStoryHref(username, stories[index].slug));
  }

  // useEffectEvent sempre lê a tela atual, então o listener pode ser registrado uma vez só.
  const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (!isStory) return;

    const target = event.target instanceof Element ? event.target : null;
    // Com o modal aberto, o teclado é dele, e não do player que está atrás.
    if (target?.closest(`${FIELDS}, [role="dialog"]`)) return;

    if (event.key === "ArrowRight") goForward();
    if (event.key === "ArrowLeft") goBack();
    if (event.key === " " && !event.repeat && !target?.closest("button")) {
      event.preventDefault(); // sem isso, o espaço também rolaria a página
      setIsPaused((paused) => !paused);
    }
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => handleKeyDown(event);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);

  function handleStageClick(event: MouseEvent<HTMLDivElement>) {
    if (event.target instanceof Element && event.target.closest(INTERACTIVE)) return;
    if (window.getSelection()?.toString()) return; // a pessoa estava selecionando texto

    const stage = event.currentTarget.getBoundingClientRect();
    if (event.clientX - stage.left < stage.width / 3) goBack();
    else goForward();
  }

  if (!isStory) return children;

  return (
    <>
      <div className="sticky top-0 z-20 bg-background/90 px-3 pb-1 pt-3 backdrop-blur">
        <div className="flex items-center justify-between gap-3 px-1">
          <p className="min-w-0 truncate text-sm font-semibold tabular-nums">@{username} · {activeIndex + 1}/{total}</p>
          <button
            type="button"
            aria-pressed={isPaused}
            className="w-32 shrink-0 rounded-full border border-white/20 py-1 text-sm font-medium hover:bg-white/10"
            onClick={() => setIsPaused((paused) => !paused)}
          >
            {/* \uFE0E pede o símbolo como texto, para o celular não trocar o ▶ por um emoji. */}
            <span aria-hidden="true">{isPaused ? "▶\uFE0E" : "❚❚"}</span> {isPaused ? "Continuar" : "Pausar"}
          </button>
        </div>
        <div className="mt-1 flex gap-1" role="group" aria-label={`Tela ${activeIndex + 1} de ${total}`}>
          {stories.map((story, index) => (
            <button
              key={story.slug}
              type="button"
              className="flex h-6 flex-1 items-center"
              aria-label={`Ir para a tela ${index + 1}`}
              aria-current={index === activeIndex ? "step" : undefined}
              onClick={() => goToStory(index)}
            >
              <span className="h-1 w-full overflow-hidden rounded-full bg-white/20">
                <span
                  className="block h-full rounded-full bg-white"
                  style={{ width: index < activeIndex ? "100%" : index === activeIndex ? `${progress}%` : "0%" }}
                />
              </span>
            </button>
          ))}
          <span className="sr-only" aria-live="polite">Tela {activeIndex + 1} de {total}</span>
        </div>
      </div>
      <div
        className="story-stage mx-3 flex min-h-[72svh] cursor-pointer flex-col rounded-[2rem]"
        data-story={activeIndex}
        onClick={handleStageClick}
      >
        {children}
      </div>
      <p className="px-6 py-5 text-center text-sm text-zinc-400">
        Toque à direita para avançar e à esquerda para voltar · ← → no teclado · espaço pausa
      </p>
    </>
  );
}
