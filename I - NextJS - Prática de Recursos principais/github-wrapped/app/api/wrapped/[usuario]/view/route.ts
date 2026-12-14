import { revalidateTag } from "next/cache";
import { getWrapped, recordView } from "@/lib/wrapped";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ usuario: string }> },
) {
  const { usuario } = await params;

  try {
    const wrapped = await getWrapped(usuario, new Date().getFullYear());
    if (!wrapped) return Response.json({ error: "Wrapped não encontrado." }, { status: 404 });

    await recordView(wrapped.id);
    revalidateTag("wrapped-ranking", "max");
    revalidateTag(`wrapped-${wrapped.username}`, "max");
    return Response.json({ ok: true }, { status: 202 });
  } catch {
    return Response.json({ error: "Não foi possível registrar a visualização." }, { status: 500 });
  }
}
