import { weekdays } from "@/lib/metrics";

// Barras com os eventos de domingo a sábado, com o dia mais ativo destacado.
export function RhythmChart({ counts }: { counts: number[] }) {
  const max = Math.max(...counts);
  const busiestIndex = max > 0 ? counts.indexOf(max) : -1;
  const description = weekdays.map((day, index) => `${day} ${counts[index]}`).join(", ");

  return (
    <div className="mt-6 flex h-40 gap-2" role="img" aria-label={`Eventos por dia da semana: ${description}`}>
      {weekdays.map((day, index) => (
        <div key={day} className="flex h-full flex-1 flex-col items-center gap-1 text-xs text-zinc-600">
          <span>{counts[index]}</span>
          {/* A altura em % da barra só funciona porque este wrapper ocupa uma altura definida. */}
          <div className="flex min-h-0 w-full flex-1 items-end">
            <div
              className={`w-full rounded-t-lg ${index === busiestIndex ? "bg-violet-700" : "bg-violet-200"}`}
              style={{ height: max > 0 ? `${(counts[index] / max) * 100}%` : "0%" }}
            />
          </div>
          <span className={index === busiestIndex ? "font-bold text-violet-700" : undefined}>{day[0].toUpperCase()}</span>
        </div>
      ))}
    </div>
  );
}
