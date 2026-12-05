-- 🏅 Empire of Coins: levels, achievement showcase and "hide my money" on player profiles
-- (run AFTER supabase-profiles-money.sql).
-- Paste all of this into Supabase → SQL Editor → New query, and click "Run". It is safe to run again.
-- The game works without it (these parts just stay hidden until it has been run).

-- 🦊🦉🦅 Gambler / Investor / Logistics levels, e.g. {"g": 42, "i": 50, "l": 31}
alter table public.profiles add column if not exists levels jsonb not null default '{}'::jsonb;
alter table public.profiles drop constraint if exists profiles_levels_ok;
alter table public.profiles add constraint profiles_levels_ok check (jsonb_typeof(levels) = 'object' and length(levels::text) < 80);

-- 🏅 up to 3 achievement ids the player shows off
alter table public.profiles add column if not exists showcase text[] not null default '{}';
alter table public.profiles drop constraint if exists profiles_showcase_ok;
alter table public.profiles add constraint profiles_showcase_ok check (
  cardinality(showcase) <= 3 and array_to_string(showcase, ',') ~ '^[A-Za-z0-9_,]{0,150}$');

-- 🙈 hide my money from other players: the money column then reads 0 for everyone, and the real amount goes to
-- public.profile_wallet, which only the database's own functions can read (the online games' money checks use it)
alter table public.profiles add column if not exists hide_money boolean not null default false;
create table if not exists public.profile_wallet (
  user_id uuid primary key references auth.users (id) on delete cascade,   -- (the account: the wallet is written while the profile row is being created)
  money   double precision not null default 0 check (money >= 0 and money < 1e300)
);
alter table public.profile_wallet enable row level security;
revoke all on public.profile_wallet from public, anon, authenticated;
drop trigger if exists profiles_wallet on public.profiles;
insert into public.profile_wallet (user_id, money) select user_id, money from public.profiles on conflict (user_id) do nothing;
update public.profiles set money = 0 where hide_money and money <> 0;   -- (players who had already hidden their money)
create or replace function public.profiles_wallet() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  -- the game sent a new amount: keep it as the real money
  if tg_op = 'INSERT' or new.money is distinct from old.money then
    insert into public.profile_wallet (user_id, money) values (new.user_id, new.money)
      on conflict (user_id) do update set money = excluded.money;
  end if;
  if new.hide_money then new.money := 0;                     -- hidden: others see 0
  elsif tg_op = 'UPDATE' and old.hide_money then             -- shown again: the real amount comes back
    new.money := coalesce((select w.money from public.profile_wallet w where w.user_id = new.user_id), new.money);
  end if;
  return new;
end; $$;
create trigger profiles_wallet before insert or update on public.profiles for each row execute function public.profiles_wallet();
revoke all on function public.profiles_wallet() from public, anon, authenticated;

-- 🐾 pets: allow 🤖 Digy (and future pets: short lowercase names, at most 8)
alter table public.profiles drop constraint if exists profiles_pets_ok;
alter table public.profiles add constraint profiles_pets_ok check (cardinality(pets) <= 8 and array_to_string(pets, ',') ~ '^[a-z,]{0,100}$');
