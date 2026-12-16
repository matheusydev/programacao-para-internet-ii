"use client";

import { useEffect, useEffectEvent, useRef, type ReactNode } from "react";
import { useRouter } from "next/navigation";

export function ModalShell({ title, children }: { title: string; children: ReactNode }) {
  const router = useRouter();
  const dialogRef = useRef<HTMLElement>(null);
  const isClosing = useRef(false);

  // router.back() desfaz a interceptação e volta para a tela de onde o modal abriu (capa ou
  // resumo). Um <Link> empilharia uma nova entrada no histórico e levaria sempre à mesma tela.
  function close() {
    if (isClosing.current) return; // evita voltar duas vezes com cliques repetidos
    isClosing.current = true;
    router.back();
  }

  const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.key === "Escape") close();
    // As setas não podem trocar a tela do player que continua atrás do modal.
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") event.stopPropagation();
  });

  useEffect(() => {
    isClosing.current = false;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    const listener = (event: KeyboardEvent) => handleKeyDown(event);

    dialogRef.current?.focus();
    document.body.style.overflow = "hidden";
    // Fase de captura, para receber a tecla antes do listener do player.
    window.addEventListener("keydown", listener, true);

    return () => {
      window.removeEventListener("keydown", listener, true);
      document.body.style.overflow = previousOverflow;
      if (previousFocus instanceof HTMLElement) previousFocus.focus({ preventScroll: true });
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/70 p-4 sm:p-6"
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
      role="presentation"
    >
      <section
        aria-labelledby="modal-title"
        aria-modal="true"
        className="w-full max-w-lg rounded-3xl border border-white/10 bg-zinc-900 p-6 text-foreground shadow-2xl sm:p-8 outline-none"
        ref={dialogRef}
        role="dialog"
        tabIndex={-1}
      >
        <div className="mb-5 flex items-center justify-between gap-4">
          <h1 id="modal-title" className="text-sm font-semibold uppercase tracking-[0.25em] text-accent">{title}</h1>
          <button aria-label="Fechar" className="grid size-10 place-items-center rounded-full border border-white/20 text-xl hover:bg-white/10" onClick={close} type="button">×</button>
        </div>
        {children}
      </section>
    </div>
  );
}
