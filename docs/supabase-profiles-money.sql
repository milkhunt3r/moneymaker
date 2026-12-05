-- 💰 Empire of Coins: money and coin skin on player profiles (run AFTER supabase-friends.sql).
-- Paste all of this into Supabase → SQL Editor → New query, and click "Run". It is safe to run again.
alter table public.profiles add column if not exists money double precision not null default 0;
alter table public.profiles add column if not exists coin text not null default '';
alter table public.profiles drop constraint if exists profiles_money_ok;
alter table public.profiles add constraint profiles_money_ok check (money >= 0 and money < 1e300);
alter table public.profiles drop constraint if exists profiles_coin_ok;
alter table public.profiles add constraint profiles_coin_ok check (coin ~ '^[a-z0-9]{0,20}$');

-- 🔒 a player's real money, for the online games' money checks. With 🙈 "hide my money" on, the public money column
-- reads 0 and the real amount is kept in public.profile_wallet (supabase-profiles-extra.sql), which no player can read.
create or replace function public.money_of(u uuid) returns double precision language plpgsql stable security definer set search_path = '' as $$
declare m double precision;
begin
  if to_regclass('public.profile_wallet') is not null then
    select w.money into m from public.profile_wallet w where w.user_id = u;
    if m is not null then return m; end if;
  end if;
  return coalesce((select p.money from public.profiles p where p.user_id = u), 0);
end; $$;
revoke all on function public.money_of(uuid) from public, anon, authenticated;
