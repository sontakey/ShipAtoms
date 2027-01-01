-- Optional persistent storage for explicitly shared artwork on serverless hosts.
-- The API reads a single content key. There is no public listing or update.
create table if not exists public.pcb_art_designs (
  code text primary key check (code ~ '^[ud]-[A-Za-z0-9_-]{22}$'),
  snapshot text not null check (octet_length(snapshot) <= 1340000),
  created_at timestamptz not null default now()
);
alter table public.pcb_art_designs enable row level security;
revoke all on public.pcb_art_designs from public, anon, authenticated, service_role;
grant select, insert on public.pcb_art_designs to service_role;
notify pgrst, 'reload schema';
