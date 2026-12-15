import { getReactionCounts, getWrapped } from "@/lib/wrapped";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ usuario: string }> },
) {
  const { usuario } = await params;

  try {
    const wrapped = await getWrapped(usuario, new Date().getFullYear());
    if (!wrapped) return Response.json({ error: "Wrapped não encontrado." }, { status: 404 });

    const reactions = await getReactionCounts(wrapped.id);
    return Response.json({ ...wrapped, reactions });
  } catch {
    return Response.json({ error: "Não foi possível consultar o Wrapped." }, { status: 500 });
  }
}
