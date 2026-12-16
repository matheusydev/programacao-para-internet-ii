-- Pode ser executado mais de uma vez: só cria o que ainda não existe.

create table if not exists public.wrapped (
  id uuid primary key default gen_random_uuid(),
  username text not null,
  year int not null,
  data jsonb not null,
  views int not null default 0 check (views >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (username, year)
);

create table if not exists public.reactions (
  id bigint generated always as identity primary key,
  wrapped_id uuid not null references public.wrapped(id) on delete cascade,
  kind text not null check (kind in ('fogo', 'palmas', 'uau')),
  created_at timestamptz not null default now()
);

create index if not exists wrapped_views_idx on public.wrapped (views desc);
create index if not exists reactions_wrapped_kind_idx on public.reactions (wrapped_id, kind);

alter table public.wrapped enable row level security;
alter table public.reactions enable row level security;

drop policy if exists "wrapped is publicly readable" on public.wrapped;
create policy "wrapped is publicly readable"
  on public.wrapped for select
  using (true);

drop policy if exists "reactions are publicly readable" on public.reactions;
create policy "reactions are publicly readable"
  on public.reactions for select
  using (true);

grant select on public.wrapped to anon, authenticated;
grant select on public.reactions to anon, authenticated;

create or replace function public.increment_views(w uuid)
returns void
language sql
security definer
set search_path = public
as $$
  update public.wrapped
  set views = views + 1
  where id = w;
$$;

revoke all on function public.increment_views(uuid) from public;
grant execute on function public.increment_views(uuid) to service_role;

-- Desde 30/05/2026, projetos novos do Supabase não liberam tabelas novas para a Data API
-- automaticamente. Sem estes GRANTs para o service_role (papel da chave secreta), a API responde
-- "Could not find the table 'public.wrapped' in the schema cache".
grant select, insert, update, delete on public.wrapped, public.reactions to service_role;
grant usage, select on all sequences in schema public to service_role;
notify pgrst, 'reload schema';
