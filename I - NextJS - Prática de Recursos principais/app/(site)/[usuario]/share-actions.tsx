"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const noSubscription = () => () => {};

export function ShareActions({ username }: { username: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");
  const timer = useRef<number | undefined>(undefined);
  // No servidor não existe navigator: o botão só aparece no navegador que tem navigator.share.
  const canShare = useSyncExternalStore(
    noSubscription,
    () => typeof navigator.share === "function",
    () => false,
  );

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function getCoverUrl() {
    return `${window.location.origin}/${encodeURIComponent(username)}`;
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(getCoverUrl());
      setStatus("copied");
    } catch {
      setStatus("error");
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus("idle"), 3000);
  }

  function share() {
    // A promessa é rejeitada quando a pessoa fecha a janela de compartilhar: não é um erro.
    void navigator
      .share({ title: `GitHub Wrapped de ${username}`, url: getCoverUrl() })
      .catch(() => undefined);
  }

  return (
    <div className="flex flex-wrap gap-3">
      <button className="rounded-full bg-accent px-5 py-3 font-semibold text-black hover:bg-accent/85" onClick={copyLink} type="button">
        <span aria-live="polite">
          {status === "copied" ? "Link copiado ✓" : status === "error" ? "Não foi possível copiar" : "Copiar link"}
        </span>
      </button>
      {canShare && (
        <button className="rounded-full border border-white/20 px-5 py-3 font-semibold hover:bg-white/10" onClick={share} type="button">
          Compartilhar…
        </button>
      )}
    </div>
  );
}
