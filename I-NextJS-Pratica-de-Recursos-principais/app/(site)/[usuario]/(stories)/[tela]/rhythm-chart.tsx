import { weekdays } from "@/lib/metrics";

// Barras com os eventos de domingo a sábado, com o dia mais ativo destacado.
export function RhythmChart({ counts }: { counts: number[] }) {
  const max = Math.max(...counts);
  const busiestIndex = max > 0 ? counts.indexOf(max) : -1;
  const description = weekdays.map((day, index) => `${day} ${counts[index]}`).join(", ");

  return (
    <div className={`flex gap-2 ${max ? "h-[clamp(8rem,40cqi,12rem)]" : "h-14"}`} role="img" aria-label={`Eventos por dia da semana: ${description}`}>
      {weekdays.map((day, index) => (
        <div key={day} className="flex h-full flex-1 flex-col items-center gap-1 text-xs font-bold tabular-nums">
          <span>{counts[index]}</span>
          {/* A altura em % da barra só funciona porque este wrapper ocupa uma altura definida. */}
          <div className="flex min-h-0 w-full flex-1 items-end border-b-2 border-white/60">
            <div
              className={`w-full rounded-t-lg ${index === busiestIndex ? "bg-accent" : "bg-lilac"}`}
              style={{ height: max > 0 ? `${(counts[index] / max) * 100}%` : "0%" }}
            />
          </div>
          <span className={index === busiestIndex ? "font-black text-accent" : "text-white"}>{day.slice(0, 3).toUpperCase()}</span>
        </div>
      ))}
    </div>
  );
}
