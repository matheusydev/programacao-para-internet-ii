import type { ReactNode } from "react";
import { StoryProgress } from "./story-progress";

// Este layout fica no grupo (stories), e não dentro de [tela], para o player não remontar.
// O Next usa o valor do segmento dinâmico como key, então um layout em [tela] é recriado a cada
// troca de tela. Já o segmento "(stories)" é o mesmo em todas elas, e a barra continua montada.
// Ele também não lê params: o player descobre a tela e o usuário pela URL, no cliente.
export default function StoriesLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <StoryProgress />
      {children}
    </>
  );
}
