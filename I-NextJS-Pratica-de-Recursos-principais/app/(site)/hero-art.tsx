import { getRecentWrappeds } from "@/lib/wrapped";

// Padrão decorativo, sem associação com eventos ou métricas de um perfil.
const pattern = [
  "0120321003121000321",
  "2201033000022130203",
  "0313012203200033221",
  "1002320031033101200",
  "3200102332010230023",
];

function Spark({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <path transform={`translate(${x} ${y}) scale(${size / 40})`} stroke="none"
      d="M0-20Q2-2 20 0Q2 2 0 20Q-2 2-20 0Q-2-2 0-20" />
  );
}

export async function HeroArt() {
  const [latest] = await getRecentWrappeds();
  return (
    <svg aria-hidden="true" viewBox="0 0 520 420" className="mx-auto w-full max-w-lg"
      stroke="black" fill="black" strokeWidth="4" strokeLinejoin="round">
      <Spark x={38} y={51} size={54} />
      <Spark x={74} y={25} size={24} />
      <Spark x={495} y={318} size={43} />
      <Spark x={486} y={352} size={24} />
      <g transform="rotate(-6 250 210)">
        <rect x="54" y="67" width="414" height="316" rx="21" />
        <rect x="44" y="55" width="414" height="316" rx="21" fill="var(--accent)" />
        <path d="M44 103H458" />
        <g strokeWidth="3">
          <circle cx="72" cy="79" r="9" fill="var(--bubblegum)" />
          <circle cx="100" cy="79" r="9" fill="var(--tangerine)" />
          <circle cx="128" cy="79" r="9" fill="var(--paper)" />
        </g>
        <text x="246" y="236" textAnchor="middle" className="font-sans font-black tabular-nums"
          fontSize="148" letterSpacing="-6" stroke="none">{latest?.year ?? "</>"}</text>
        {pattern.map((row, y) => (
          <g key={row} transform={`translate(69 ${255 + y * 19})`} stroke="none">
            {Array.from(row, (cell, x) => (
              <rect key={x} x={x * 19.3} width="15" height="15" rx="3" opacity={[0.12, 0.32, 0.62, 1][Number(cell)]} />
            ))}
          </g>
        ))}
      </g>
      <g transform="translate(451 60) rotate(12) scale(.78)">
        <path fill="var(--bubblegum)" d="M0-73 15-51 38-63 39-38 64-37 52-15 74 0 52 15 64 37 39 38 38 63 15 51 0 73-15 51-38 63-39 38-64 37-52 15-74 0-52-15-64-37-39-38-38-63-15-51Z" />
        <path d="m-23-14-16 14 16 14m46-28 16 14-16 14M8-22-8 22" strokeWidth="7" fill="none" strokeLinecap="round" />
      </g>
    </svg>
  );
}
