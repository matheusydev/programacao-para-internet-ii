import { useEffect, type RefObject, useState } from "react";

function silence(track: HTMLAudioElement) {
  track.volume = 0;
}

const key = "wrapped:som";

export function useSoundtrack(audio: RefObject<HTMLAudioElement | null>, running: boolean) {
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [blocked, setBlocked] = useState(false);
  const [failed, setFailed] = useState(false);

  function toggle() {
    if (failed) return;
    if (blocked && enabled) {
      setBlocked(false);
      return;
    }
    setEnabled(!enabled);
    try {
      localStorage.setItem(key, String(!enabled));
    } catch {}
  }

  useEffect(() => {
    const track = audio.current;
    if (!track) return;
    silence(track);
    queueMicrotask(() => {
      try {
        setEnabled(localStorage.getItem(key) !== "false");
      } catch {
        setEnabled(true);
      }
    });
    const last = track.querySelector("source:last-child");
    const fail = () => setFailed(true);
    last?.addEventListener("error", fail);
    if (track.networkState === track.NETWORK_NO_SOURCE) fail();
    return () => {
      last?.removeEventListener("error", fail);
      track.pause();
    };
  }, [audio]);

  useEffect(() => {
    const track = audio.current;
    if (!track || failed) return;
    if (enabled === null) return;

    let cancelled = false;
    let frame = 0;
    function fade(element: HTMLAudioElement, target: number, duration: number) {
      const start = performance.now();
      const from = element.volume;
      function tick(now: number) {
        const fraction = Math.min(1, Math.max(0, (now - start) / duration));
        element.volume = from + (target - from) * fraction;
        if (fraction < 1) frame = requestAnimationFrame(tick);
        else if (!target) element.pause();
      }
      frame = requestAnimationFrame(tick);
    }

    if (!running || !enabled) {
      if (document.hidden || !track.volume) {
        track.pause();
        silence(track);
      } else fade(track, 0, 240);
    } else if (!blocked) {
      track.play().then(() => {
        if (!cancelled) fade(track, 0.35, 1000);
      }).catch((error) => {
        if (cancelled || error.name === "AbortError") return;
        if (error.name === "NotAllowedError") setBlocked(true);
        else setFailed(true);
      });
    }
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, [audio, running, enabled, blocked, failed]);

  return { enabled: enabled ?? true, blocked, failed, toggle, unlock: () => setBlocked(false) };
}
