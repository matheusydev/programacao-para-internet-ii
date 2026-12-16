import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { getSupabaseAdmin } from "./supabase";
import type { ReactionCounts, ReactionKind, RankingRow, RecentWrapped, WrappedMetrics, WrappedRow } from "./types";

const reactionKinds: ReactionKind[] = ["fogo", "palmas", "uau"];

// Busca o Wrapped mais recente do usuário, e não o do ano do relógio: assim os links continuam
// funcionando depois da virada do ano, e as páginas não precisam chamar new Date(), um valor
// instável que o Cache Components não consegue pré-renderizar.
export async function getWrapped(username: string): Promise<WrappedRow | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(`wrapped-${username.toLowerCase()}`);

  const { data, error } = await getSupabaseAdmin()
    .from("wrapped")
    .select("id, username, year, data, views, created_at, updated_at")
    .eq("username", username.toLowerCase())
    .order("year", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) throw new Error(`Supabase wrapped lookup failed: ${error.message}`);
  return data as WrappedRow | null;
}

export async function saveWrapped(username: string, year: number, metrics: WrappedMetrics): Promise<WrappedRow> {
  const { data, error } = await getSupabaseAdmin()
    .from("wrapped")
    .upsert(
      { username: username.toLowerCase(), year, data: metrics, updated_at: new Date().toISOString() },
      { onConflict: "username,year" },
    )
    .select("id, username, year, data, views, created_at, updated_at")
    .single();

  if (error) throw new Error(`Supabase wrapped save failed: ${error.message}`);
  return data as WrappedRow;
}

export async function getReactionCounts(wrappedId: string): Promise<ReactionCounts> {
  const counts = await Promise.all(
    reactionKinds.map(async (kind) => {
      const { count, error } = await getSupabaseAdmin()
        .from("reactions")
        .select("id", { count: "exact", head: true })
        .eq("wrapped_id", wrappedId)
        .eq("kind", kind);
      if (error) throw new Error(`Supabase reaction lookup failed: ${error.message}`);
      return [kind, count ?? 0] as const;
    }),
  );
  return Object.fromEntries(counts) as ReactionCounts;
}

export async function insertReaction(wrappedId: string, kind: ReactionKind) {
  const { error } = await getSupabaseAdmin().from("reactions").insert({ wrapped_id: wrappedId, kind });
  if (error) throw new Error(`Supabase reaction save failed: ${error.message}`);
}

export async function recordView(wrappedId: string) {
  const { error } = await getSupabaseAdmin().rpc("increment_views", { w: wrappedId });
  if (error) throw new Error(`Supabase view counter failed: ${error.message}`);
}

export async function countWrappeds(): Promise<number> {
  "use cache";
  cacheLife("minutes");
  cacheTag("wrapped-ranking");

  // head: true devolve só a contagem, sem trazer as linhas.
  const { count, error } = await getSupabaseAdmin()
    .from("wrapped")
    .select("id", { count: "exact", head: true });

  if (error) throw new Error(`Supabase wrapped count failed: ${error.message}`);
  return count ?? 0;
}

export async function getRecentWrappeds(): Promise<RecentWrapped[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("wrapped-ranking");

  // Só o avatar sai do JSON: o resto das métricas não é usado no mural.
  const { data, error } = await getSupabaseAdmin()
    .from("wrapped")
    .select("id, username, year, avatarUrl:data->profile->>avatarUrl")
    .order("created_at", { ascending: false })
    .limit(20);

  if (error) throw new Error(`Supabase recent lookup failed: ${error.message}`);
  return (data ?? []) as RecentWrapped[];
}

export async function getMostViewed(): Promise<RankingRow[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("wrapped-ranking");

  const { data, error } = await getSupabaseAdmin()
    .from("wrapped")
    .select("id, username, year, data, views")
    .order("views", { ascending: false })
    .limit(10);

  if (error) throw new Error(`Supabase ranking lookup failed: ${error.message}`);
  return (data ?? []).map((row) => ({ ...row, reactions: 0 }) as RankingRow);
}

export async function getMostReacted(): Promise<RankingRow[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("wrapped-ranking");

  const { data, error } = await getSupabaseAdmin()
    .from("wrapped")
    .select("id, username, year, data, views, reactions(count)")
    .order("views", { ascending: false })
    .limit(1000);

  if (error) throw new Error(`Supabase ranking lookup failed: ${error.message}`);

  const rows = (data ?? []).map((row) => {
    const reactions = Array.isArray(row.reactions) ? Number(row.reactions[0]?.count ?? 0) : 0;
    return { ...row, reactions } as RankingRow;
  });
  return [...rows].sort((a, b) => b.reactions - a.reactions || b.views - a.views).slice(0, 10);
}
