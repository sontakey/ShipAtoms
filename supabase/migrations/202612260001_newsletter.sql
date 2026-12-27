create table public.newsletter_subscribers (
 email text primary key,
 status text not null check(status in ('pending','confirmed','unsubscribed','bounced','complained')),
 source text not null, ip_hash text not null,
 confirm_hash text unique, unsubscribe_hash text unique not null,
 expires bigint not null, sends bigint[] not null,
 revision uuid unique not null, created_at timestamptz default now()
);
create table public.newsletter_events (
 id text primary key, kind text not null, source text not null, created_at timestamptz default now()
);
create table public.newsletter_issues (
 slug text primary key, subject text not null, status text not null,
 broadcast_id text, created_at timestamptz default now()
);
alter table public.newsletter_subscribers enable row level security;
alter table public.newsletter_events enable row level security;
alter table public.newsletter_issues enable row level security;
revoke all on public.newsletter_subscribers, public.newsletter_events, public.newsletter_issues from anon, authenticated;
grant select,insert,update on public.newsletter_subscribers, public.newsletter_events, public.newsletter_issues to service_role;
