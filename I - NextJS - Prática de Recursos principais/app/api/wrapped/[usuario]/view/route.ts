import { revalidateTag } from "next/cache";
import { getWrapped, recordView } from "@/lib/wrapped";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ usuario: string }> },
) {
  const { usuario } = await params;

  try {
    const wrapped = await getWrapped(usuario);
    if (!wrapped) return Response.json({ error: "Wrapped não encontrado." }, { status: 404 });

    await recordView(wrapped.id);
    // updateTag não existe em Route Handlers. { expire: 0 } descarta o cache na hora, então a
    // próxima leitura já busca a contagem nova, em vez de receber a antiga mais uma vez.
    revalidateTag("wrapped-ranking", { expire: 0 });
    // Nenhuma página do Wrapped mostra as visualizações, mas GET /api/wrapped/[usuario] devolve.
    revalidateTag(`wrapped-${wrapped.username}`, { expire: 0 });
    return Response.json({ ok: true }, { status: 202 });
  } catch {
    return Response.json({ error: "Não foi possível registrar a visualização." }, { status: 500 });
  }
}
