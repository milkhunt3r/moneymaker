-- 🎁 Empire of Coins: gifts between friends (the 🎁 Gift Factory, 👤 Profile → 👥 Friends → 🎁 Gifts, and 🐼 Bao the panda).
-- Run AFTER supabase-friends.sql. Paste all of this into Supabase → SQL Editor → New query, and click "Run". It is safe to run again.
--
-- · You can send each friend 1 gift every 24 hours (Bao the panda sends them for you too).
-- · A player can receive at most 20 gifts in 24 hours (so gifts can't be farmed with extra accounts).
-- · Gifts wait in the friend's inbox until they open them. The database rolls what's inside when a gift is opened
--   (Common 50% · Rare 30% · Epic 14% · Legendary 5% · 🐼 Bao 1%), so nobody can pick their reward.
--   The game turns the rarity into minutes of the receiver's own income.
-- Players can't read or change the table directly; they only use the functions below.

create table if not exists public.gifts (
  id         bigint generated always as identity primary key,
  from_u     uuid not null references public.profiles (user_id) on delete cascade,
  to_u       uuid not null references public.profiles (user_id) on delete cascade,
  by_bao     boolean not null default false,   -- 🐼 delivered by Bao the panda
  created_at timestamptz not null default now(),
  opened_at  timestamptz,
  tier       text check (tier in ('common', 'rare', 'epic', 'legendary', 'pet'))
);
create index if not exists gifts_to_idx on public.gifts (to_u, opened_at);
create index if not exists gifts_from_idx on public.gifts (from_u, to_u, created_at desc);
alter table public.gifts enable row level security;
revoke all on public.gifts from anon, authenticated;

-- send a friend a gift (1 per friend every 24 hours): returns the gift id
create or replace function public.gift_send(p_to uuid, p_bao boolean default false) returns bigint
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); new_id bigint;
begin
  if me is null or not exists (select 1 from public.profiles where user_id = me) then raise exception 'no_profile' using errcode = 'P0001'; end if;
  if p_to is null or p_to = me then raise exception 'bad_player' using errcode = 'P0001'; end if;
  if not exists (select 1 from public.friendships f where f.status = 'accepted'
                 and ((f.requester = me and f.addressee = p_to) or (f.requester = p_to and f.addressee = me))) then
    raise exception 'not_friends' using errcode = 'P0001';
  end if;
  perform pg_advisory_xact_lock(hashtext('eoc-gift'), hashtext(p_to::text));   -- 🔒 one gift to this player at a time: two quick taps can't send two gifts, and many friends at once can't pass the inbox limit
  if exists (select 1 from public.gifts where from_u = me and to_u = p_to and created_at > now() - interval '24 hours') then
    raise exception 'cooldown' using errcode = 'P0001';
  end if;
  if (select count(*) from public.gifts where to_u = p_to and created_at > now() - interval '24 hours') >= 20 then
    raise exception 'their_inbox_full' using errcode = 'P0001';
  end if;
  insert into public.gifts (from_u, to_u, by_bao) values (me, p_to, coalesce(p_bao, false)) returning id into new_id;
  return new_id;
end; $$;

-- your gifts: the ones waiting for you, and when you last sent each friend one (for the 24-hour timers)
create or replace function public.gift_status() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null then return null; end if;
  return jsonb_build_object(
    'inbox', coalesce((select jsonb_agg(jsonb_build_object('id', g.id, 'from', g.from_u, 'nick', p.nickname, 'avatar', p.avatar, 'by_bao', g.by_bao, 'at', g.created_at) order by g.id)
      from public.gifts g left join public.profiles p on p.user_id = g.from_u where g.to_u = me and g.opened_at is null), '[]'::jsonb),
    'sent', coalesce((select jsonb_object_agg(to_u, last_at) from (select to_u, max(created_at) as last_at from public.gifts
      where from_u = me and created_at > now() - interval '24 hours' group by to_u) s), '{}'::jsonb),
    'now', now());
end; $$;

-- open gifts (one or many): the database rolls each one; returns [{id, tier, nick, by_bao}]
-- p_has_pet: you already have Bao, so his 1% goes to Epic
create or replace function public.gift_open(p_ids bigint[], p_has_pet boolean default false) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); g record; r double precision; t text; got_pet boolean := coalesce(p_has_pet, false); out jsonb := '[]'::jsonb;
begin
  if me is null then raise exception 'no_profile' using errcode = 'P0001'; end if;
  for g in select gi.*, p.nickname from public.gifts gi left join public.profiles p on p.user_id = gi.from_u
           where gi.id = any (p_ids) and gi.to_u = me and gi.opened_at is null order by gi.id for update of gi loop
    r := random() * 100;
    t := case when r < 50 then 'common' when r < 80 then 'rare' when r < 94 then 'epic' when r < 99 then 'legendary' else 'pet' end;
    if t = 'pet' and got_pet then t := 'epic'; end if;   -- only one Bao
    if t = 'pet' then got_pet := true; end if;
    update public.gifts set opened_at = now(), tier = t where id = g.id;
    out := out || jsonb_build_array(jsonb_build_object('id', g.id, 'tier', t, 'nick', g.nickname, 'by_bao', g.by_bao));
  end loop;
  return out;
end; $$;

revoke all on function public.gift_send(uuid, boolean), public.gift_status(), public.gift_open(bigint[], boolean) from public, anon;
grant execute on function public.gift_send(uuid, boolean), public.gift_status(), public.gift_open(bigint[], boolean) to authenticated;
