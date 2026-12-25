-- ============================================================
-- DRAFT 004: stop the public from reading or editing devotee data
-- NOT APPLIED. Review first. Run after ssp_full_schema.sql and migration 003.
-- The booking pages must be switched to the functions below at the same time:
-- the current pages read these tables directly and will stop working.
-- ============================================================
begin;

-- Admin list (already present in some setups; created here if missing)
create table if not exists public.admin_profiles (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid unique not null,
  name       text not null default '',
  email      text not null default '',
  phone      text not null default '',
  user_role  text not null default 'admin',
  created_at timestamptz not null default now()
);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admin_profiles
    where user_id = auth.uid() and user_role in ('super_admin','admin','manager'));
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- Remove EVERY existing policy on these tables, whatever it is called
do $$
declare p record;
begin
  for p in select tablename, policyname from pg_policies
    where schemaname = 'public' and tablename in
      ('devotees','seva_bookings','booking_deity_sevas','donations','admin_profiles','ref_deities','ref_sevas','ref_slots')
  loop
    execute format('drop policy %I on public.%I', p.policyname, p.tablename);
  end loop;
end $$;

alter table public.devotees            enable row level security;
alter table public.seva_bookings       enable row level security;
alter table public.booking_deity_sevas enable row level security;
alter table public.donations           enable row level security;
alter table public.admin_profiles      enable row level security;
alter table public.ref_deities         enable row level security;
alter table public.ref_sevas           enable row level security;
alter table public.ref_slots           enable row level security;

-- Private tables: visitors have no direct access
revoke all on public.devotees, public.seva_bookings, public.booking_deity_sevas,
              public.donations, public.admin_profiles from anon;

create policy devotees_admin  on public.devotees            for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy bookings_admin  on public.seva_bookings       for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy bds_admin       on public.booking_deity_sevas for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy donations_admin on public.donations           for all to authenticated using (public.is_admin()) with check (public.is_admin());
-- Admins can view the admin list. Adding/removing admins stays with the server function.
create policy admins_read     on public.admin_profiles      for select to authenticated using (public.is_admin());

-- Donation form: visitors may submit a pledge, but cannot mark it paid or read any back
grant insert on public.donations to anon;
create policy donations_submit on public.donations for insert to anon
  with check (payment_status = 'pending' and transaction_id is null and amount > 0);

-- Price lists and timings stay public to read; only admins can change them
create policy ref_deities_read  on public.ref_deities for select to anon, authenticated using (true);
create policy ref_sevas_read    on public.ref_sevas   for select to anon, authenticated using (true);
create policy ref_slots_read    on public.ref_slots   for select to anon, authenticated using (true);
create policy ref_deities_admin on public.ref_deities for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy ref_sevas_admin   on public.ref_sevas   for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy ref_slots_admin   on public.ref_slots   for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Calendar availability: numbers only, no personal details
create or replace function public.get_slot_counts(p_from text, p_to text)
returns table (seva_date_iso text, slot_id text, booked bigint)
language sql stable security definer set search_path = '' as $$
  select b.seva_date_iso, b.slot_id, count(*) from public.seva_bookings b
  where b.seva_date_iso between p_from and p_to
    and b.payment_status <> 'cancelled' and b.slot_id is not null
  group by 1, 2;
$$;

-- Create a booking. Prices come from the database and the status is always 'pending'.
-- p_items example: [{"deity_id":"swetha-kali","seva_name":"Archana"}]
create or replace function public.create_booking(
  p_name text, p_phone text, p_email text, p_city text, p_state text, p_gotra text,
  p_date date, p_seva_type text, p_slot_id text, p_family text[], p_items jsonb)
returns table (booking_id text, total integer)
language plpgsql security definer set search_path = '' as $$
declare
  v_phone text := right(regexp_replace(coalesce(p_phone,''), '\D', '', 'g'), 10);
  v_id text := 'SSP-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12));
  v_slot public.ref_slots%rowtype;
  v_item jsonb; v_price integer; v_total integer := 0; v_deity text;
begin
  if length(v_phone) <> 10 or length(trim(coalesce(p_name,''))) = 0 then raise exception 'Name and a 10-digit phone are required'; end if;
  if p_seva_type is null or p_seva_type not in ('online','offline') then raise exception 'Invalid seva type'; end if;
  if p_date is null or p_date < (now() at time zone 'Asia/Kolkata')::date then raise exception 'Invalid date'; end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) not between 1 and 20 then raise exception 'Choose 1 to 20 sevas'; end if;
  if coalesce(cardinality(p_family), 0) > 20 then raise exception 'Too many family members'; end if;

  if p_seva_type = 'offline' then
    -- One booking at a time per slot and day, so a slot cannot be overfilled
    perform pg_advisory_xact_lock(hashtext(coalesce(p_slot_id,'') || p_date::text));
    select * into v_slot from public.ref_slots where id = p_slot_id and is_active;
    if not found then raise exception 'Slot not available'; end if;
    if not (extract(dow from p_date)::int = any (v_slot.available_days)) then raise exception 'Slot not available on this day'; end if;
    if (select count(*) from public.seva_bookings b where b.slot_id = p_slot_id
          and b.seva_date_iso = p_date::text and b.payment_status <> 'cancelled') >= v_slot.max_bookings
      then raise exception 'Slot is full'; end if;
  end if;

  -- An existing devotee's details are never overwritten by a visitor
  insert into public.devotees (name, phone, email, city, state, gotra)
  values (trim(p_name), v_phone, coalesce(p_email,''), coalesce(p_city,''), coalesce(p_state,''), coalesce(p_gotra,''))
  on conflict (phone) do nothing;

  insert into public.seva_bookings (id, devotee_phone, seva_date, seva_date_iso, seva_type, slot_id, slot_time, slot_name, slot_price, family_members, total, payment_method, payment_status)
  values (v_id, v_phone, to_char(p_date, 'DD Mon YYYY'), p_date::text, p_seva_type, v_slot.id, v_slot.time, v_slot.name, coalesce(v_slot.price, 0), coalesce(p_family, '{}'), 0, 'unpaid', 'pending');

  for v_item in select * from jsonb_array_elements(p_items) loop
    select d.name into v_deity from public.ref_deities d where d.id = v_item->>'deity_id';
    if v_deity is null then raise exception 'Unknown deity'; end if;
    v_price := coalesce((select s.price from public.ref_sevas s where s.name = v_item->>'seva_name'),
                        (select min(s.price) from public.ref_slots s where s.name = v_item->>'seva_name'));
    if v_price is null then raise exception 'Unknown seva'; end if;
    insert into public.booking_deity_sevas (booking_id, deity_id, deity_name, seva_name, price)
    values (v_id, v_item->>'deity_id', v_deity, v_item->>'seva_name', v_price);
    v_total := v_total + v_price;
  end loop;
  update public.seva_bookings b set total = v_total where b.id = v_id;
  return query select v_id, v_total;
end $$;

-- Look up ONE booking. Needs both the booking number and the matching phone.
create or replace function public.get_my_booking(p_booking_id text, p_phone text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', b.id, 'seva_date', b.seva_date, 'seva_date_iso', b.seva_date_iso,
    'seva_type', b.seva_type, 'slot_time', b.slot_time, 'slot_name', b.slot_name,
    'total', b.total, 'payment_status', b.payment_status,
    'sevas', (select coalesce(jsonb_agg(jsonb_build_object('deity_name', s.deity_name, 'seva_name', s.seva_name, 'price', s.price)), '[]'::jsonb)
              from public.booking_deity_sevas s where s.booking_id = b.id))
  from public.seva_bookings b
  where b.id = upper(trim(p_booking_id))
    and b.devotee_phone = right(regexp_replace(coalesce(p_phone,''), '\D', '', 'g'), 10);
$$;

revoke all on function public.get_slot_counts(text,text) from public;
revoke all on function public.create_booking(text,text,text,text,text,text,date,text,text,text[],jsonb) from public;
revoke all on function public.get_my_booking(text,text) from public;
grant execute on function public.get_slot_counts(text,text) to anon, authenticated;
grant execute on function public.create_booking(text,text,text,text,text,text,date,text,text,text[],jsonb) to anon, authenticated;
grant execute on function public.get_my_booking(text,text) to anon, authenticated;

commit;
