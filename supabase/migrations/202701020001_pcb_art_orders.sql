-- PCB art direct checkout: orders, items, edition counters, webhook events,
-- consented abandoned checkouts and an email log. Only the service role
-- (server routes) can read or write. Anonymous and signed-in users get nothing.

create table if not exists public.pcb_art_orders (
  id text primary key check (id ~ '^SA-[0-9]{6}-[0-9A-F]{6}$'),
  stripe_session_id text not null unique,
  status text not null check (status in ('awaiting_payment', 'paid', 'payment_failed', 'shipped')),
  email text,
  amount_total integer not null default 0,
  currency text not null default 'usd',
  editions_claimed boolean not null default false,
  details jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.pcb_art_order_items (
  order_id text not null references public.pcb_art_orders(id) on delete cascade,
  position integer not null,
  sku text not null,
  quantity integer not null check (quantity between 1 and 10),
  unit_cents integer not null check (unit_cents >= 0),
  personalization text not null default '',
  editions jsonb not null default '[]'::jsonb,
  item jsonb not null,
  primary key (order_id, position)
);

create table if not exists public.pcb_art_edition_counters (
  design_slug text primary key,
  last_number integer not null default 0 check (last_number >= 0),
  edition_size integer not null default 250 check (edition_size > 0),
  check (last_number <= edition_size)
);

create table if not exists public.pcb_art_webhook_events (
  event_id text primary key,
  type text not null,
  stripe_session_id text,
  received_at timestamptz not null default now()
);

create table if not exists public.pcb_art_abandoned_checkouts (
  stripe_session_id text primary key,
  status text not null default 'open' check (status in ('open', 'completed', 'expired')),
  email text,
  opt_in boolean not null default false,
  unsubscribed boolean not null default false,
  recovery_token text not null unique,
  recovery_sent_at timestamptz,
  record jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.pcb_art_email_log (
  id bigint generated always as identity primary key,
  entry jsonb not null,
  created_at timestamptz not null default now()
);

-- Claim the next p_count edition numbers for a design in one statement.
-- The row lock taken by the upsert serializes concurrent buyers.
create or replace function public.claim_edition_numbers(p_design_slug text, p_count integer)
returns integer[]
language plpgsql
security definer
set search_path = public
as $$
declare
  v_last integer;
begin
  if p_count < 1 or p_count > 250 then
    raise exception 'invalid edition count %', p_count;
  end if;
  insert into pcb_art_edition_counters as c (design_slug, last_number)
  values (p_design_slug, p_count)
  on conflict (design_slug) do update
    set last_number = c.last_number + p_count
  returning last_number into v_last;
  return array(select generate_series(v_last - p_count + 1, v_last));
end;
$$;

-- Create the order for a Stripe session if missing. When p_order.paid is
-- true and editions are not yet claimed, claim them and mark the order paid.
-- Replays return the existing order without claiming again.
create or replace function public.pcb_art_complete_order(p_order jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_session text := p_order->>'sessionId';
  v_id text;
  v_created boolean := false;
  v_paid_now boolean := false;
  v_claimed boolean;
  v_item jsonb;
  v_pos integer;
  v_slug text;
  v_numbers integer[];
  v_editions jsonb;
  v_order jsonb;
begin
  select id, editions_claimed into v_id, v_claimed
    from pcb_art_orders where stripe_session_id = v_session for update;
  if v_id is null then
    v_id := p_order->>'id';
    v_order := (p_order - 'paid') || jsonb_build_object(
      'id', v_id, 'createdAt', now(), 'status', 'awaiting_payment',
      'editionsClaimed', false, 'emailsSent', '[]'::jsonb);
    insert into pcb_art_orders (id, stripe_session_id, status, email, amount_total, currency, details)
    values (v_id, v_session, 'awaiting_payment', p_order->>'email',
            coalesce((p_order->>'amountTotal')::integer, 0), coalesce(p_order->>'currency', 'usd'), v_order - 'items')
    on conflict (stripe_session_id) do nothing;
    if not found then
      select id, editions_claimed into v_id, v_claimed
        from pcb_art_orders where stripe_session_id = v_session for update;
    else
      v_created := true;
      v_claimed := false;
      v_pos := 0;
      for v_item in select * from jsonb_array_elements(p_order->'items') loop
        insert into pcb_art_order_items (order_id, position, sku, quantity, unit_cents, personalization, item)
        values (v_id, v_pos, v_item->>'sku', (v_item->>'quantity')::integer,
                (v_item->>'unitCents')::integer, coalesce(v_item->>'personalization', ''),
                v_item || jsonb_build_object('editions', '[]'::jsonb));
        v_pos := v_pos + 1;
      end loop;
    end if;
  end if;

  if coalesce((p_order->>'paid')::boolean, false) and not v_claimed then
    for v_pos, v_item in select position, item from pcb_art_order_items where order_id = v_id order by position loop
      v_editions := '[]'::jsonb;
      -- Claim per design in first-seen order, matching the file store.
      for v_slug in
        select b from (
          select b, min(ord) as first_ord
          from jsonb_array_elements_text(v_item->'boards') with ordinality as t(b, ord)
          group by b
        ) s order by first_ord
      loop
        v_numbers := claim_edition_numbers(v_slug,
          (select count(*)::integer from jsonb_array_elements_text(v_item->'boards') as t(b) where b = v_slug));
        v_editions := v_editions || (
          select coalesce(jsonb_agg(jsonb_build_object('slug', v_slug, 'number', n)), '[]'::jsonb)
          from unnest(v_numbers) as n);
      end loop;
      update pcb_art_order_items
        set editions = v_editions, item = item || jsonb_build_object('editions', v_editions)
        where order_id = v_id and position = v_pos;
    end loop;
    update pcb_art_orders
      set editions_claimed = true,
          status = case when status = 'shipped' then status else 'paid' end,
          details = details || jsonb_build_object('editionsClaimed', true,
                   'status', case when status = 'shipped' then status else 'paid' end),
          updated_at = now()
      where id = v_id;
    v_paid_now := true;
  end if;

  select o.details || jsonb_build_object('items',
           coalesce((select jsonb_agg(i.item order by i.position) from pcb_art_order_items i where i.order_id = o.id), '[]'::jsonb))
    into v_order
    from pcb_art_orders o where o.id = v_id;
  return jsonb_build_object('order', v_order, 'created', v_created, 'paid_now', v_paid_now);
end;
$$;

alter table public.pcb_art_orders enable row level security;
alter table public.pcb_art_order_items enable row level security;
alter table public.pcb_art_edition_counters enable row level security;
alter table public.pcb_art_webhook_events enable row level security;
alter table public.pcb_art_abandoned_checkouts enable row level security;
alter table public.pcb_art_email_log enable row level security;

-- No policies for anon or authenticated: RLS denies them everything.
-- The service role bypasses RLS; grants keep its access explicit.
revoke all on public.pcb_art_orders, public.pcb_art_order_items, public.pcb_art_edition_counters,
  public.pcb_art_webhook_events, public.pcb_art_abandoned_checkouts, public.pcb_art_email_log
  from public, anon, authenticated;
grant select, insert, update on public.pcb_art_orders, public.pcb_art_order_items,
  public.pcb_art_edition_counters, public.pcb_art_webhook_events,
  public.pcb_art_abandoned_checkouts, public.pcb_art_email_log to service_role;
create policy pcb_art_orders_service on public.pcb_art_orders for all to service_role using (true) with check (true);
create policy pcb_art_order_items_service on public.pcb_art_order_items for all to service_role using (true) with check (true);
create policy pcb_art_edition_counters_service on public.pcb_art_edition_counters for all to service_role using (true) with check (true);
create policy pcb_art_webhook_events_service on public.pcb_art_webhook_events for all to service_role using (true) with check (true);
create policy pcb_art_abandoned_checkouts_service on public.pcb_art_abandoned_checkouts for all to service_role using (true) with check (true);
create policy pcb_art_email_log_service on public.pcb_art_email_log for all to service_role using (true) with check (true);
revoke execute on function public.claim_edition_numbers(text, integer) from public, anon, authenticated;
revoke execute on function public.pcb_art_complete_order(jsonb) from public, anon, authenticated;
grant execute on function public.claim_edition_numbers(text, integer) to service_role;
grant execute on function public.pcb_art_complete_order(jsonb) to service_role;
notify pgrst, 'reload schema';
