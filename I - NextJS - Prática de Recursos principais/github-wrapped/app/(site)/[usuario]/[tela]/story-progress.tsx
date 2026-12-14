"use client";

import { useState } from "react";

type StoryProgressProps = {
  activeIndex: number;
  total: number;
};

export function StoryProgress({ activeIndex, total }: StoryProgressProps) {
  const [progress] = useState(0);

  return (
    <div
      className="sticky top-0 z-20 flex gap-1 bg-white/90 px-3 py-3 backdrop-blur"
      aria-label={`Tela ${activeIndex + 1} de ${total}`}
    >
      {Array.from({ length: total }, (_, index) => (
        <div key={index} className="h-1 flex-1 overflow-hidden rounded-full bg-zinc-200">
          <div
            className={`h-full rounded-full ${index <= activeIndex ? "bg-violet-700" : "bg-transparent"}`}
            style={{ width: index < activeIndex ? "100%" : index === activeIndex ? `${progress}%` : "0%" }}
          />
        </div>
      ))}
      <span className="sr-only" aria-live="polite">Tela {activeIndex + 1} de {total}</span>
    </div>
  );
}
