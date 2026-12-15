create table public.wrapped (
  id uuid primary key default gen_random_uuid(),
  username text not null,
  year int not null,
  data jsonb not null,
  views int not null default 0 check (views >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (username, year)
);

create table public.reactions (
  id bigint generated always as identity primary key,
  wrapped_id uuid not null references public.wrapped(id) on delete cascade,
  kind text not null check (kind in ('fogo', 'palmas', 'uau')),
  created_at timestamptz not null default now()
);

create index wrapped_views_idx on public.wrapped (views desc);
create index reactions_wrapped_kind_idx on public.reactions (wrapped_id, kind);

alter table public.wrapped enable row level security;
alter table public.reactions enable row level security;

create policy "wrapped is publicly readable"
  on public.wrapped for select
  using (true);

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
