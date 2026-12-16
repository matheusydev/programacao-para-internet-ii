"use client";

import { useEffect, useEffectEvent, useRef, useState, useSyncExternalStore, type PointerEvent, type MouseEvent, type ReactNode } from "react";
import { useParams, useRouter, useSelectedLayoutSegment } from "next/navigation";
import { getStoryHref, getStoryIndex, stories, STORY_DURATION_MS } from "@/lib/stories";

import Link from "next/link";
import { Icon } from "../../ui-icon";
import { useSoundtrack } from "./use-soundtrack";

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

export function StoryProgress({ header, children }: { header: ReactNode; children: ReactNode }) {
  const router = useRouter();
  const { usuario: username } = useParams<{ usuario: string }>();
  const activeIndex = getStoryIndex(useSelectedLayoutSegment());
  const isStory = activeIndex >= 0;

  const [isPaused, setIsPaused] = useState(false);
  const isTabHidden = useSyncExternalStore(subscribeToVisibility, () => document.hidden, () => false);
  const [holding, setHolding] = useState(false);
  const isRunning = isStory && !isPaused && !isTabHidden && !holding;
  const audio = useRef<HTMLAudioElement>(null);
  const sound = useSoundtrack(audio, isRunning);
  const cover = "/" + encodeURIComponent(username);
  const gesture = useRef({ timer: 0, x: 0, y: 0, ignore: false, top: false });
  useEffect(() => {
    const press = gesture.current;
    return () => window.clearTimeout(press.timer);
  }, []);

  function startPress(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0 || (event.target as Element).closest(INTERACTIVE)) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const press = gesture.current;
    press.x = event.clientX;
    press.y = event.clientY;
    press.ignore = false;
    press.top = event.currentTarget.scrollTop <= 0;
    press.timer = window.setTimeout(() => {
      press.ignore = true;
      setHolding(true);
    }, 200);
  }

  function endPress() {
    window.clearTimeout(gesture.current.timer);
    setHolding(false);
  }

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
    if (!isStory || document.querySelector('[role="dialog"]')?.getClientRects().length) return;

    const target = event.target instanceof Element ? event.target : null;
    // Com o modal aberto, o teclado é dele, e não do player que está atrás.
    if (target?.closest(`${FIELDS}, [role="dialog"]`)) return;

    if (event.key === "Escape") router.push(cover);
    if (event.key.toLowerCase() === "m" && !event.repeat && !event.ctrlKey && !event.metaKey) sound.toggle();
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
    if (gesture.current.ignore) return;
    if (window.getSelection()?.toString()) return; // a pessoa estava selecionando texto

    const stage = event.currentTarget.getBoundingClientRect();
    if (event.clientX - stage.left < stage.width / 3) goBack();
    else goForward();
  }

  if (!isStory) return children;

  const previous = activeIndex ? getStoryHref(username, stories[activeIndex - 1].slug) : cover;
  const next = stories[activeIndex + 1];
  const arrow = "absolute top-1/2 hidden size-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-3xl hover:bg-white/25 sm:flex";
  const control = "grid size-11 place-items-center rounded-full hover:bg-current/10";
  return (
    <div
      className="story-player fixed inset-0 z-40 grid place-items-center overflow-hidden bg-background text-white"
      data-story={activeIndex}
      onClickCapture={(event) => {
        if (sound.blocked && !(event.target as Element).closest("[data-sound]")) sound.unlock();
      }}
    >
      {/* Como o player não remonta, a música continua sem cortes entre as telas. */}
      <audio ref={audio} loop preload="auto">
        <source src="/audio/wrapped.webm" type='audio/webm; codecs="opus"' />
        <source src="/audio/wrapped.mp3" type="audio/mpeg" />
      </audio>
      <div className="relative h-svh w-full sm:aspect-[9/16] sm:h-[min(92svh,860px)] sm:w-auto">
        <div className="absolute inset-0 hidden bg-(--story-bg) opacity-30 blur-3xl transition-colors duration-400 motion-reduce:transition-none sm:block" />
        <Link className={arrow + " right-full mr-4"} href={previous} aria-label="Tela anterior">‹</Link>
        {next && <Link className={arrow + " left-full ml-4"} href={getStoryHref(username, next.slug)} aria-label="Próxima tela">›</Link>}
        <div className="story-stage flex h-full flex-col select-none sm:rounded-[1.75rem] sm:border-[3px] sm:border-black sm:shadow-[10px_10px_0_black]">
          <header className={`relative z-10 shrink-0 px-4 pt-1 ${sound.blocked ? "pb-8" : "pb-2"}`}>
            <div className="flex gap-1" role="group" aria-label={`Tela ${activeIndex + 1} de ${total}`}>
              {stories.map((story, index) => (
                <button
                  key={story.slug}
                  type="button"
                  className="flex h-6 flex-1 items-center"
                  aria-label={`Ir para a tela ${index + 1}`}
                  aria-current={index === activeIndex ? "step" : undefined}
                  onClick={() => goToStory(index)}
                >
                  <span className="h-[3px] w-full overflow-hidden rounded-full bg-current/25">
                    <span
                      className="block h-full rounded-full bg-current"
                      style={{ width: index < activeIndex ? "100%" : index === activeIndex ? `${progress}%` : "0%" }}
                    />
                  </span>
                </button>
              ))}
              <span className="sr-only" aria-live="polite">Tela {activeIndex + 1} de {total}</span>
            </div>

            <div className="flex items-center justify-between gap-1">
              {header}
              <div className="ml-auto flex shrink-0 items-center">
                <button className={control} aria-label={isPaused ? "Continuar" : "Pausar"} onClick={() => setIsPaused(!isPaused)}>
                  <Icon name={isPaused ? "play" : "pause"} />
                </button>
                {!sound.failed && (
                  <button data-sound className={control + (sound.blocked ? " bg-paper text-black ring-2 ring-black" : "")}
                    aria-label={sound.blocked ? "Toque para ativar o som" : sound.enabled ? "Desligar som" : "Ligar som"} onClick={sound.toggle}>
                    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <path d="M3 9h4l5-4v14l-5-4H3z" />
                      <path d={sound.enabled && !sound.blocked ? "M16 8q4 4 0 8M19 5q7 7 0 14" : "M16 9l6 6m0-6-6 6"} />
                    </svg>
                    {sound.blocked && <span className="absolute right-4 top-18 rounded-full border-2 border-black bg-paper px-3 py-1 text-xs font-bold text-black">Toque para ativar o som</span>}
                  </button>
                )}
                <Link className={control} href={cover} aria-label="Fechar"><Icon name="close" /></Link>
              </div>
            </div>
          </header>
          <div key={activeIndex} className="flex min-h-0 flex-1 cursor-pointer flex-col overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            onPointerDown={startPress} onPointerUp={endPress} onPointerCancel={endPress} onLostPointerCapture={endPress}
            onPointerMove={(event) => {
              const press = gesture.current;
              if (event.buttons && Math.hypot(event.clientX - press.x, event.clientY - press.y) > 10) {
                press.ignore = true;
                endPress();
              }
            }}
            onTouchEnd={(event) => {
              const press = gesture.current;
              const touch = event.changedTouches[0];
              const dy = touch.clientY - press.y;
              if (press.top && dy > 80 && dy > Math.abs(touch.clientX - press.x) &&
                window.innerWidth < 640 && !(event.target as Element).closest(INTERACTIVE)) {
                press.ignore = true;
                router.push(cover);
              }
            }}
            onClick={handleStageClick}
          >
            {children}
          </div>
          <footer aria-hidden="true" className="mx-5 flex shrink-0 items-center gap-3 border-t-2 border-current py-3 font-mono text-sm font-bold">
            <Icon name="code" />
            <span>{"{ }"}</span>
            <span className="flex flex-1 gap-1">
              {stories.map(({ slug }, i) => (
                <span key={slug} className={`size-2.5 border-2 border-current ${i <= activeIndex ? "bg-current" : ""}`} />
              ))}
            </span>
            <span>{String(activeIndex + 1).padStart(2, "0")}/{String(total).padStart(2, "0")}</span>
          </footer>
        </div>
      </div>
    </div>
  );
}
