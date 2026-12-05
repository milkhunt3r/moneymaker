-- 🃏 Empire of Coins: Play together · multiplayer blackjack (up to 7 seats, friends join by invite).
-- Run AFTER supabase-friends.sql, supabase-profiles-money.sql and supabase-duels.sql.
-- Paste all of this into Supabase → SQL Editor → New query, and click "Run". It is safe to run again.
--
-- The database is the dealer: it shuffles the 6-deck shoe, deals, keeps the dealer's hole card and the shoe secret,
-- runs the 15-second timers, plays the dealer's hand and works out every payout. Players can't read these tables;
-- they only see the table through the functions below.
--
-- Rules: 6 decks, reshuffled when 75% has been dealt · blackjack pays 3:2 · dealer stands on soft 17 and peeks for blackjack
-- with an Ace or a 10 showing · insurance (pays 2:1) when the dealer shows an Ace · double on any first two cards, also after
-- a split · split up to 3 times (4 hands); split aces get one card each and can't be split again · late surrender (half the bet back).

create table if not exists public.bj_tables (
  id         bigint generated always as identity primary key,
  host       uuid not null references public.profiles (user_id) on delete cascade,
  tier       text not null check (tier in ('low', 'high', 'super')),
  status     text not null default 'open' check (status in ('open', 'closed')),
  phase      text not null default 'bet' check (phase in ('bet', 'insure', 'play', 'done')),
  round      int not null default 1,
  deadline   timestamptz,                    -- end of the current timer (null: waiting for the first bet)
  turn_seat  int,                            -- whose turn it is (seat 1 = the dealer's left, plays first)
  turn_h     int,
  dealer     int[] not null default '{}',    -- the dealer's cards (the 2nd one stays hidden until the round ends)
  shoe       int[] not null default '{}',    -- 312 cards, 0–51: rank = c % 13 (0 = Ace … 12 = King), suit = c / 13
  pos        int not null default 0,         -- cards dealt from the shoe so far
  shuffled   boolean not null default true,  -- a fresh shoe this round
  created_at timestamptz not null default now()
);
create table if not exists public.bj_members (
  table_id  bigint not null references public.bj_tables (id) on delete cascade,
  user_id   uuid not null references public.profiles (user_id) on delete cascade,
  status    text not null default 'in' check (status in ('in', 'left')),
  seen      timestamptz not null default now(),
  ready     boolean not null default false,  -- pressed "Deal" (or "Skip this round") this round
  joined_at timestamptz not null default now(),
  primary key (table_id, user_id)
);
create index if not exists bj_members_user_idx on public.bj_members (user_id, status);
create table if not exists public.bj_seats (
  table_id bigint not null references public.bj_tables (id) on delete cascade,
  seat     int not null check (seat between 1 and 7),
  user_id  uuid,
  bet      double precision not null default 0,
  ins      double precision,                 -- insurance this round (null: not decided, 0: no)
  primary key (table_id, seat)
);
create table if not exists public.bj_hands (
  table_id bigint not null references public.bj_tables (id) on delete cascade,
  seat     int not null,
  h        int not null,                     -- 0, then 1–3 after splits
  cards    int[] not null default '{}',
  bet      double precision not null,
  dbl      boolean not null default false,
  done     boolean not null default false,
  split    boolean not null default false,   -- came from a split (21 isn't a blackjack)
  sa       boolean not null default false,   -- split aces: one card each, no more splits
  res      text,                             -- 'bj', 'win', 'push', 'lose', 'bust', 'sur'
  net      double precision,
  primary key (table_id, seat, h)
);
create table if not exists public.bj_invites (
  id         bigint generated always as identity primary key,
  table_id   bigint not null references public.bj_tables (id) on delete cascade,
  from_u     uuid not null references public.profiles (user_id) on delete cascade,
  to_u       uuid not null references public.profiles (user_id) on delete cascade,
  status     text not null default 'open' check (status in ('open', 'accepted', 'declined', 'expired', 'cancelled')),
  created_at timestamptz not null default now()
);
create index if not exists bj_invites_to_idx on public.bj_invites (to_u, status);
create table if not exists public.bj_results (   -- each player's result of each round, collected once by their game
  id       bigint generated always as identity primary key,
  table_id bigint not null references public.bj_tables (id) on delete cascade,
  round    int not null,
  user_id  uuid not null references public.profiles (user_id) on delete cascade,
  tier     text not null,
  net      double precision not null,          -- + won / − lost this round
  wager    double precision not null,          -- everything bet this round (for Gambler XP)
  settled  boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists bj_results_user_idx on public.bj_results (user_id, settled);

alter table public.bj_tables enable row level security;
alter table public.bj_members enable row level security;
alter table public.bj_seats enable row level security;
alter table public.bj_hands enable row level security;
alter table public.bj_invites enable row level security;
alter table public.bj_results enable row level security;
revoke all on public.bj_tables, public.bj_members, public.bj_seats, public.bj_hands, public.bj_invites, public.bj_results from anon, authenticated;

-- ---------- card helpers ----------
create or replace function public.bj_cv(c int) returns int language sql immutable set search_path = '' as $$
  select case when c % 13 = 0 then 11 when c % 13 >= 9 then 10 else c % 13 + 1 end;
$$;
create or replace function public.bj_tot(cs int[]) returns int language plpgsql immutable set search_path = '' as $$
declare t int := 0; a int := 0; c int;
begin
  foreach c in array coalesce(cs, '{}') loop
    if c < 0 then continue; end if;
    t := t + public.bj_cv(c); if public.bj_cv(c) = 11 then a := a + 1; end if;
  end loop;
  while t > 21 and a > 0 loop t := t - 10; a := a - 1; end loop;
  return t;
end; $$;
create or replace function public.bj_soft(cs int[]) returns boolean language plpgsql immutable set search_path = '' as $$
declare t int := 0; a int := 0; c int;
begin
  foreach c in array coalesce(cs, '{}') loop
    if c < 0 then continue; end if;
    t := t + public.bj_cv(c); if public.bj_cv(c) = 11 then a := a + 1; end if;
  end loop;
  while t > 21 and a > 0 loop t := t - 10; a := a - 1; end loop;
  return a > 0;
end; $$;
create or replace function public.bj_nat(cs int[], from_split boolean) returns boolean language sql immutable set search_path = '' as $$
  select not from_split and cardinality(cs) = 2 and public.bj_tot(cs) = 21;
$$;
create or replace function public.bj_limits(tier text) returns double precision[] language sql immutable set search_path = '' as $$
  select case tier when 'high' then array[50000, 5000000]::double precision[] when 'super' then array[10000000, 500000000]::double precision[]
    else array[500, 50000]::double precision[] end;
$$;
create or replace function public.bj_new_shoe() returns int[] language sql volatile set search_path = '' as $$
  select array_agg(g % 52 order by random()) from generate_series(0, 311) g;
$$;
create or replace function public.bj_draw(tid bigint) returns int language plpgsql security definer set search_path = '' as $$
declare c int;
begin
  update public.bj_tables set pos = pos + 1 where id = tid returning shoe[pos] into c;
  if c is null then   -- (never happens with the 75% cut, but just in case) a fresh shoe
    update public.bj_tables set shoe = public.bj_new_shoe(), pos = 1 where id = tid returning shoe[1] into c;
  end if;
  return c;
end; $$;
-- 💰 everything a player has on the table right now (+ extra), compared with the money on their profile
create or replace function public.bj_money_ok(tid bigint, me uuid, extra double precision) returns boolean language plpgsql stable security definer set search_path = '' as $$
declare t public.bj_tables; used double precision;
begin
  select * into t from public.bj_tables where id = tid;
  if t.phase = 'bet' then
    select coalesce(sum(bet), 0) into used from public.bj_seats where table_id = tid and user_id = me;
  else
    select coalesce((select sum(h.bet) from public.bj_hands h join public.bj_seats s on s.table_id = h.table_id and s.seat = h.seat where h.table_id = tid and s.user_id = me), 0)
         + coalesce((select sum(ins) from public.bj_seats where table_id = tid and user_id = me), 0) into used;
  end if;
  return used + extra <= coalesce(public.money_of(me), 0) * 1.02 + 1;
end; $$;

-- ---------- the dealer ----------
create or replace function public.bj_finish(tid bigint, dbj boolean, drawn int) returns void language plpgsql security definer set search_path = '' as $$
declare t public.bj_tables; hd public.bj_hands; dt int; pt int; v_res text; v_net double precision;
begin
  select * into t from public.bj_tables where id = tid;
  dt := public.bj_tot(t.dealer);
  for hd in select * from public.bj_hands where table_id = tid loop
    if hd.res = 'sur' then v_res := 'sur'; v_net := -floor(hd.bet / 2);
    elsif hd.res = 'bust' then v_res := 'bust'; v_net := -hd.bet;
    elsif public.bj_nat(hd.cards, hd.split) then
      if dbj then v_res := 'push'; v_net := 0; else v_res := 'bj'; v_net := floor(hd.bet * 1.5); end if;
    elsif dbj then v_res := 'lose'; v_net := -hd.bet;
    else
      pt := public.bj_tot(hd.cards);
      if dt > 21 or pt > dt then v_res := 'win'; v_net := hd.bet;
      elsif pt = dt then v_res := 'push'; v_net := 0;
      else v_res := 'lose'; v_net := -hd.bet; end if;
    end if;
    update public.bj_hands set res = v_res, net = v_net, done = true where table_id = tid and seat = hd.seat and h = hd.h;
  end loop;
  insert into public.bj_results (table_id, round, user_id, tier, net, wager)
  select tid, t.round, x.user_id, t.tier, sum(x.net), sum(x.wager) from (
    select s.user_id,
      coalesce((select sum(h.net) from public.bj_hands h where h.table_id = tid and h.seat = s.seat), 0)
        + case when coalesce(s.ins, 0) > 0 then (case when dbj then 2 * s.ins else -s.ins end) else 0 end as net,
      coalesce((select sum(h.bet) from public.bj_hands h where h.table_id = tid and h.seat = s.seat), 0) + coalesce(s.ins, 0) as wager
    from public.bj_seats s
    where s.table_id = tid and s.user_id is not null and exists (select 1 from public.bj_hands h where h.table_id = tid and h.seat = s.seat)) x
  group by x.user_id;
  -- the results stay on the table for a few seconds (longer when the dealer drew cards, so everyone sees them land)
  update public.bj_tables set phase = 'done', turn_seat = null, turn_h = null,
    deadline = now() + make_interval(secs => 6.5 + 0.8 * drawn) where id = tid;
end; $$;

create or replace function public.bj_dealer(tid bigint) returns void language plpgsql security definer set search_path = '' as $$
declare d int[]; n int := 0;
begin
  select dealer into d from public.bj_tables where id = tid;
  if exists (select 1 from public.bj_hands where table_id = tid and res is null) then   -- someone is still in: the dealer draws to 17 (stands on soft 17)
    while public.bj_tot(d) < 17 loop d := d || public.bj_draw(tid); n := n + 1; end loop;
    update public.bj_tables set dealer = d where id = tid;
  end if;
  perform public.bj_finish(tid, false, n);
end; $$;

-- the next hand to play (seat 1 first, then each split hand in order); none left: the dealer plays
create or replace function public.bj_next(tid bigint, extra int) returns void language plpgsql security definer set search_path = '' as $$
declare v_seat int; v_h int;
begin
  select seat, h into v_seat, v_h from public.bj_hands where table_id = tid and not done order by seat, h limit 1;
  if v_seat is not null then
    update public.bj_tables set phase = 'play', turn_seat = v_seat, turn_h = v_h, deadline = now() + make_interval(secs => 15 + extra) where id = tid;
  else
    perform public.bj_dealer(tid);
  end if;
end; $$;

-- the dealer checks the hole card: blackjack ends the round at once; otherwise blackjacks are paid at the end and play starts
create or replace function public.bj_peek(tid bigint, extra int) returns void language plpgsql security definer set search_path = '' as $$
declare d int[];
begin
  select dealer into d from public.bj_tables where id = tid;
  if public.bj_nat(d, false) then perform public.bj_finish(tid, true, 0); return; end if;
  update public.bj_hands set done = true, res = 'bj' where table_id = tid and public.bj_nat(cards, split);
  perform public.bj_next(tid, extra);
end; $$;

create or replace function public.bj_deal(tid bigint) returns void language plpgsql security definer set search_path = '' as $$
declare d int[] := '{}'; s int; r int; n int; anim int;
begin
  delete from public.bj_hands where table_id = tid;
  insert into public.bj_hands (table_id, seat, h, cards, bet)
    select tid, seat, 0, '{}', bet from public.bj_seats where table_id = tid and bet > 0 and user_id is not null;
  update public.bj_seats set ins = null where table_id = tid;
  for r in 1..2 loop   -- one card to each seat in order, then the dealer; twice (the dealer's 2nd card face down)
    for s in select seat from public.bj_hands where table_id = tid order by seat loop
      update public.bj_hands set cards = cards || public.bj_draw(tid) where table_id = tid and seat = s and h = 0;
    end loop;
    d := d || public.bj_draw(tid);
  end loop;
  select count(*) into n from public.bj_hands where table_id = tid;
  anim := ceil((n * 2 + 2) * 0.3)::int + 1;   -- time for the cards to land on everyone's screen
  update public.bj_tables set dealer = d where id = tid;
  update public.bj_members set ready = false where table_id = tid;
  if public.bj_cv(d[1]) = 11 then
    update public.bj_tables set phase = 'insure', deadline = now() + make_interval(secs => 15 + anim) where id = tid;
  else
    perform public.bj_peek(tid, anim);
  end if;
end; $$;

-- a new round: players who were away leave, seats of players who left are freed, a fresh shoe after the cut card
create or replace function public.bj_open(tid bigint) returns void language plpgsql security definer set search_path = '' as $$
declare t public.bj_tables; fresh boolean;
begin
  select * into t from public.bj_tables where id = tid;
  update public.bj_members set status = 'left', ready = false where table_id = tid and status = 'in' and seen < now() - interval '45 seconds';
  update public.bj_seats set user_id = null where table_id = tid and user_id is not null
    and user_id not in (select user_id from public.bj_members where table_id = tid and status = 'in');
  update public.bj_seats set bet = 0, ins = null where table_id = tid;
  delete from public.bj_hands where table_id = tid;
  update public.bj_members set ready = false where table_id = tid;
  if not exists (select 1 from public.bj_members where table_id = tid and status = 'in') then
    update public.bj_tables set status = 'closed', phase = 'bet', deadline = null, dealer = '{}' where id = tid;
    update public.bj_invites set status = 'expired' where table_id = tid and status = 'open';
    return;
  end if;
  fresh := t.pos > 234;   -- the cut card: 75% of 312
  update public.bj_tables set phase = 'bet', round = round + 1, deadline = now() + interval '30 seconds', turn_seat = null, turn_h = null, dealer = '{}',
    shoe = case when fresh then public.bj_new_shoe() else shoe end, pos = case when fresh then 0 else pos end, shuffled = fresh where id = tid;
end; $$;

create or replace function public.bj_stand(tid bigint) returns void language plpgsql security definer set search_path = '' as $$
declare t public.bj_tables;
begin
  select * into t from public.bj_tables where id = tid;
  update public.bj_hands set done = true where table_id = tid and seat = t.turn_seat and h = t.turn_h;
  perform public.bj_next(tid, 0);
end; $$;

-- runs the timers: deals when the betting time is up (or everyone at the table pressed Deal), ends insurance,
-- stands a hand whose 15 s are up (at once if its player left), starts the next round after the results
create or replace function public.bj_step(tid bigint) returns void language plpgsql security definer set search_path = '' as $$
declare t public.bj_tables; i int;
begin
  for i in 1..80 loop
    select * into t from public.bj_tables where id = tid;
    exit when t.id is null or t.status <> 'open';
    if t.phase = 'bet' then
      exit when t.deadline is null;
      if now() >= t.deadline or not exists (select 1 from public.bj_members m where m.table_id = tid and m.status = 'in' and not m.ready
            and m.seen > now() - interval '20 seconds') then   -- (everyone at the table pressed Deal or "Skip this round")
        if exists (select 1 from public.bj_seats where table_id = tid and bet > 0 and user_id is not null) then perform public.bj_deal(tid);
        else update public.bj_tables set deadline = null where id = tid; exit; end if;
      else exit; end if;
    elsif t.phase = 'insure' then
      if now() >= t.deadline or not exists (select 1 from public.bj_seats s join public.bj_members m on m.table_id = s.table_id and m.user_id = s.user_id
            where s.table_id = tid and s.bet > 0 and s.ins is null and m.status = 'in') then
        update public.bj_seats set ins = 0 where table_id = tid and ins is null;
        perform public.bj_peek(tid, 0);
      else exit; end if;
    elsif t.phase = 'play' then
      if now() >= t.deadline or not exists (select 1 from public.bj_seats s join public.bj_members m on m.table_id = s.table_id and m.user_id = s.user_id
            where s.table_id = tid and s.seat = t.turn_seat and m.status = 'in') then
        perform public.bj_stand(tid);
      else exit; end if;
    elsif t.phase = 'done' then
      if now() >= t.deadline then perform public.bj_open(tid); else exit; end if;
    else exit; end if;
  end loop;
end; $$;

-- the table as one player sees it (the dealer's hole card shows as -1 until the round ends; the shoe never shows)
create or replace function public.bj_view(t public.bj_tables, me uuid) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare dl int[] := t.dealer;
begin
  if t.phase <> 'done' and cardinality(dl) >= 2 then dl := array[dl[1], -1]; end if;
  return jsonb_build_object(
    'id', t.id, 'tier', t.tier, 'status', t.status, 'phase', t.phase, 'round', t.round, 'host', t.host, 'me', me,
    'turn_seat', t.turn_seat, 'turn_h', t.turn_h, 'shuffled', t.shuffled, 'left_in_shoe', 312 - t.pos,
    'limits', to_jsonb(public.bj_limits(t.tier)),
    'secs_left', case when t.deadline is null then null else greatest(0, extract(epoch from t.deadline - now())) end,
    'dealer', to_jsonb(dl), 'dealer_tot', public.bj_tot(dl), 'dealer_soft', public.bj_soft(dl),
    'seats', (select jsonb_agg(jsonb_build_object('seat', s.seat, 'user', s.user_id, 'nick', p.nickname, 'avatar', p.avatar, 'bet', s.bet, 'ins', s.ins,
        'hands', coalesce((select jsonb_agg(jsonb_build_object('h', h.h, 'cards', to_jsonb(h.cards), 'bet', h.bet, 'dbl', h.dbl, 'done', h.done, 'split', h.split, 'sa', h.sa,
            'res', h.res, 'net', h.net, 'tot', public.bj_tot(h.cards), 'soft', public.bj_soft(h.cards)) order by h.h)
          from public.bj_hands h where h.table_id = t.id and h.seat = s.seat), '[]'::jsonb)) order by s.seat)
      from public.bj_seats s left join public.profiles p on p.user_id = s.user_id where s.table_id = t.id),
    'members', coalesce((select jsonb_agg(jsonb_build_object('user', m.user_id, 'nick', p.nickname, 'avatar', p.avatar, 'ready', m.ready,
        'away', m.seen < now() - interval '20 seconds') order by m.joined_at)
      from public.bj_members m join public.profiles p on p.user_id = m.user_id where m.table_id = t.id and m.status = 'in'), '[]'::jsonb),
    'invited', coalesce((select jsonb_agg(jsonb_build_object('id', i.id, 'user', i.to_u, 'nick', p.nickname, 'avatar', p.avatar))
      from public.bj_invites i join public.profiles p on p.user_id = i.to_u
      where i.table_id = t.id and i.status = 'open' and i.created_at > now() - interval '2 minutes'), '[]'::jsonb));
end; $$;

-- a player whose table went quiet for 2 minutes (closed the game) is no longer at it
create or replace function public.bj_forget(u uuid) returns void language sql security definer set search_path = '' as $$
  update public.bj_members set status = 'left', ready = false where user_id = u and status = 'in' and seen < now() - interval '2 minutes';
$$;
create or replace function public.bj_my_table(u uuid) returns bigint language sql stable security definer set search_path = '' as $$
  select m.table_id from public.bj_members m join public.bj_tables t on t.id = m.table_id
  where m.user_id = u and m.status = 'in' and t.status = 'open' order by m.joined_at desc limit 1;
$$;
-- (a player is at most at one table: also not at a 🤠 Hold'em table, docs/supabase-uth.sql, if that has been set up)
create or replace function public.bj_in_uth(u uuid) returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if to_regclass('public.uth_members') is null then return false; end if;
  return exists (select 1 from public.uth_members m join public.uth_tables t on t.id = m.table_id
    where m.user_id = u and m.status = 'in' and t.status = 'open' and m.seen > now() - interval '2 minutes');
end; $$;
create or replace function public.bj_mine(p_tid bigint) returns public.bj_tables language plpgsql security definer set search_path = '' as $$
declare t public.bj_tables;
begin
  select * into t from public.bj_tables where id = p_tid for update;
  if t.id is null or not exists (select 1 from public.bj_members where table_id = p_tid and user_id = auth.uid() and status = 'in') then
    raise exception 'not_at_table' using errcode = 'P0001';
  end if;
  return t;
end; $$;

-- ---------- what the game calls ----------
create or replace function public.bjt_create(p_tier text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); t public.bj_tables;
begin
  if me is null or not exists (select 1 from public.profiles where user_id = me) then raise exception 'no_profile' using errcode = 'P0001'; end if;
  if p_tier not in ('low', 'high', 'super') then raise exception 'bad_tier' using errcode = 'P0001'; end if;
  perform public.play_lock(me);   -- 🔒 see supabase-duels.sql
  perform public.bj_forget(me);
  if public.bj_my_table(me) is not null or public.bj_in_uth(me) then raise exception 'busy' using errcode = 'P0001'; end if;
  if exists (select 1 from public.duels where status in ('invited', 'active') and me in (a, b)) then raise exception 'busy_duel' using errcode = 'P0001'; end if;
  if public.money_of(me) < (public.bj_limits(p_tier))[1] then raise exception 'no_money' using errcode = 'P0001'; end if;
  insert into public.bj_tables (host, tier, shoe) values (me, p_tier, public.bj_new_shoe()) returning * into t;
  insert into public.bj_members (table_id, user_id) values (t.id, me);
  insert into public.bj_seats (table_id, seat) select t.id, g from generate_series(1, 7) g;
  return public.bj_view(t, me);
end; $$;

-- invite a friend who is online (anyone at the table can invite their friends; 7 players at most)
create or replace function public.bjt_invite(p_tid bigint, p_to uuid) returns bigint
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); t public.bj_tables; new_id bigint;
begin
  t := public.bj_mine(p_tid);
  if p_to is null or p_to = me then raise exception 'bad_player' using errcode = 'P0001'; end if;
  if not exists (select 1 from public.friendships f where f.status = 'accepted'
                 and ((f.requester = me and f.addressee = p_to) or (f.requester = p_to and f.addressee = me))) then
    raise exception 'not_friends' using errcode = 'P0001';
  end if;
  if not exists (select 1 from public.profiles where user_id = p_to and last_seen > now() - interval '3 minutes') then raise exception 'offline' using errcode = 'P0001'; end if;
  perform public.bj_forget(p_to);
  if public.bj_my_table(p_to) is not null or public.bj_in_uth(p_to) then raise exception 'opp_busy' using errcode = 'P0001'; end if;
  update public.bj_invites set status = 'expired' where table_id = p_tid and status = 'open' and created_at < now() - interval '2 minutes';
  if exists (select 1 from public.bj_invites where table_id = p_tid and to_u = p_to and status = 'open') then raise exception 'already' using errcode = 'P0001'; end if;
  if (select count(*) from public.bj_members where table_id = p_tid and status = 'in')
     + (select count(*) from public.bj_invites where table_id = p_tid and status = 'open') >= 7 then raise exception 'full' using errcode = 'P0001'; end if;
  insert into public.bj_invites (table_id, from_u, to_u) values (p_tid, me, p_to) returning id into new_id;
  return new_id;
end; $$;

create or replace function public.bjt_respond(p_inv bigint, p_accept boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); i public.bj_invites; t public.bj_tables;
begin
  perform public.play_lock(me);   -- 🔒 see supabase-duels.sql
  select * into i from public.bj_invites where id = p_inv for update;
  if i.id is null or i.to_u <> me then raise exception 'not_yours' using errcode = 'P0001'; end if;
  if i.status <> 'open' then raise exception 'gone' using errcode = 'P0001'; end if;
  if i.created_at < now() - interval '2 minutes' then
    update public.bj_invites set status = 'expired' where id = i.id;
    raise exception 'expired' using errcode = 'P0001';
  end if;
  if not p_accept then update public.bj_invites set status = 'declined' where id = i.id; return null; end if;
  select * into t from public.bj_tables where id = i.table_id for update;
  if t.status <> 'open' then update public.bj_invites set status = 'expired' where id = i.id; raise exception 'gone' using errcode = 'P0001'; end if;
  perform public.bj_forget(me);
  if public.bj_my_table(me) is not null or public.bj_in_uth(me) then raise exception 'busy' using errcode = 'P0001'; end if;
  if exists (select 1 from public.duels where status = 'active' and me in (a, b)) then raise exception 'busy_duel' using errcode = 'P0001'; end if;
  if (select count(*) from public.bj_members where table_id = t.id and status = 'in') >= 7 then raise exception 'full' using errcode = 'P0001'; end if;
  insert into public.bj_members (table_id, user_id) values (t.id, me)
    on conflict (table_id, user_id) do update set status = 'in', seen = now(), ready = false, joined_at = now();
  update public.bj_invites set status = 'accepted' where id = i.id;
  update public.bj_invites set status = 'expired' where to_u = me and status = 'open';   -- other invites for you
  return public.bj_view(t, me);
end; $$;

-- take a free seat / give one back (between rounds; 3 seats per player at most)
create or replace function public.bjt_sit(p_tid bigint, p_seat int, p_sit boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); t public.bj_tables; s public.bj_seats;
begin
  t := public.bj_mine(p_tid);
  perform public.bj_step(p_tid); select * into t from public.bj_tables where id = p_tid;
  if t.phase <> 'bet' then raise exception 'not_now' using errcode = 'P0001'; end if;
  select * into s from public.bj_seats where table_id = p_tid and seat = p_seat;
  if s.seat is null then raise exception 'bad_seat' using errcode = 'P0001'; end if;
  if p_sit then
    if s.user_id is not null then raise exception 'taken' using errcode = 'P0001'; end if;
    if (select count(*) from public.bj_seats where table_id = p_tid and user_id = me) >= 3 then raise exception 'max_seats' using errcode = 'P0001'; end if;
    update public.bj_seats set user_id = me, bet = 0, ins = null where table_id = p_tid and seat = p_seat;
  else
    if s.user_id is distinct from me then raise exception 'not_yours' using errcode = 'P0001'; end if;
    update public.bj_seats set user_id = null, bet = 0, ins = null where table_id = p_tid and seat = p_seat;
  end if;
  perform public.bj_step(p_tid);
  select * into t from public.bj_tables where id = p_tid;
  return public.bj_view(t, me);
end; $$;

-- your bet on one of your seats (0 = no bet). Each round opens with 30 seconds to bet; if they ran out with no bets,
-- the next bet starts a new 30 seconds
create or replace function public.bjt_bet(p_tid bigint, p_seat int, p_bet double precision) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); t public.bj_tables; s public.bj_seats; lim double precision[];
begin
  t := public.bj_mine(p_tid);
  perform public.bj_step(p_tid); select * into t from public.bj_tables where id = p_tid;
  if t.phase <> 'bet' then raise exception 'not_now' using errcode = 'P0001'; end if;
  select * into s from public.bj_seats where table_id = p_tid and seat = p_seat;
  if s.user_id is distinct from me then raise exception 'not_yours' using errcode = 'P0001'; end if;
  lim := public.bj_limits(t.tier);
  p_bet := floor(coalesce(p_bet, 0));
  if p_bet <> 0 and (p_bet < lim[1] or p_bet > lim[2]) then raise exception 'bad_bet' using errcode = 'P0001'; end if;
  if p_bet > s.bet and not public.bj_money_ok(p_tid, me, p_bet - s.bet) then raise exception 'no_money' using errcode = 'P0001'; end if;
  update public.bj_seats set bet = p_bet where table_id = p_tid and seat = p_seat;
  if p_bet > 0 and t.deadline is null then update public.bj_tables set deadline = now() + interval '30 seconds' where id = p_tid; end if;
  perform public.bj_step(p_tid);
  select * into t from public.bj_tables where id = p_tid;
  return public.bj_view(t, me);
end; $$;

-- "Ready": you're done betting (when everyone at the table is, the cards come at once)
create or replace function public.bjt_ready(p_tid bigint, p_ready boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); t public.bj_tables;
begin
  t := public.bj_mine(p_tid);
  if t.phase = 'bet' then update public.bj_members set ready = coalesce(p_ready, true) where table_id = p_tid and user_id = me; end if;
  perform public.bj_step(p_tid);
  select * into t from public.bj_tables where id = p_tid;
  return public.bj_view(t, me);
end; $$;

-- a decision for one of your seats: 'hit', 'stand', 'double', 'split', 'surrender' (on your turn) or 'ins_yes' / 'ins_no'
create or replace function public.bjt_act(p_tid bigint, p_seat int, p_act text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); t public.bj_tables; s public.bj_seats; hd public.bj_hands; c int; n int; aces boolean;
begin
  t := public.bj_mine(p_tid);
  perform public.bj_step(p_tid); select * into t from public.bj_tables where id = p_tid;
  select * into s from public.bj_seats where table_id = p_tid and seat = p_seat;
  if s.user_id is distinct from me then raise exception 'not_yours' using errcode = 'P0001'; end if;
  if p_act in ('ins_yes', 'ins_no') then
    if t.phase <> 'insure' or s.bet <= 0 or s.ins is not null then raise exception 'not_now' using errcode = 'P0001'; end if;
    if p_act = 'ins_yes' and not public.bj_money_ok(p_tid, me, floor(s.bet / 2)) then raise exception 'no_money' using errcode = 'P0001'; end if;
    update public.bj_seats set ins = case when p_act = 'ins_yes' then floor(s.bet / 2) else 0 end where table_id = p_tid and seat = p_seat;
  else
    if t.phase <> 'play' or t.turn_seat <> p_seat then raise exception 'not_now' using errcode = 'P0001'; end if;
    select * into hd from public.bj_hands where table_id = p_tid and seat = p_seat and h = t.turn_h;
    if p_act = 'hit' then
      if hd.sa then raise exception 'not_now' using errcode = 'P0001'; end if;
      update public.bj_hands set cards = cards || public.bj_draw(p_tid) where table_id = p_tid and seat = p_seat and h = hd.h returning * into hd;
      if public.bj_tot(hd.cards) > 21 then update public.bj_hands set done = true, res = 'bust' where table_id = p_tid and seat = p_seat and h = hd.h;
        perform public.bj_next(p_tid, 1);
      elsif public.bj_tot(hd.cards) = 21 then update public.bj_hands set done = true where table_id = p_tid and seat = p_seat and h = hd.h;
        perform public.bj_next(p_tid, 1);
      else update public.bj_tables set deadline = now() + interval '15 seconds' where id = p_tid; end if;
    elsif p_act = 'stand' then
      perform public.bj_stand(p_tid);
    elsif p_act = 'double' then
      if cardinality(hd.cards) <> 2 or hd.sa then raise exception 'not_now' using errcode = 'P0001'; end if;
      if not public.bj_money_ok(p_tid, me, hd.bet) then raise exception 'no_money' using errcode = 'P0001'; end if;
      update public.bj_hands set bet = bet * 2, dbl = true, done = true, cards = cards || public.bj_draw(p_tid)
        where table_id = p_tid and seat = p_seat and h = hd.h returning * into hd;
      if public.bj_tot(hd.cards) > 21 then update public.bj_hands set res = 'bust' where table_id = p_tid and seat = p_seat and h = hd.h; end if;
      perform public.bj_next(p_tid, 1);
    elsif p_act = 'split' then
      select count(*) into n from public.bj_hands where table_id = p_tid and seat = p_seat;
      if cardinality(hd.cards) <> 2 or hd.sa or n >= 4 or public.bj_cv(hd.cards[1]) <> public.bj_cv(hd.cards[2]) then raise exception 'not_now' using errcode = 'P0001'; end if;
      if not public.bj_money_ok(p_tid, me, hd.bet) then raise exception 'no_money' using errcode = 'P0001'; end if;
      aces := public.bj_cv(hd.cards[1]) = 11;
      update public.bj_hands set h = h + 100 where table_id = p_tid and seat = p_seat and h > hd.h;   -- make room right after this hand
      update public.bj_hands set h = h - 99 where table_id = p_tid and seat = p_seat and h >= 100;
      c := hd.cards[2];
      update public.bj_hands set cards = array[hd.cards[1], public.bj_draw(p_tid)], split = true, sa = aces where table_id = p_tid and seat = p_seat and h = hd.h;
      insert into public.bj_hands (table_id, seat, h, cards, bet, split, sa) values (p_tid, p_seat, hd.h + 1, array[c, public.bj_draw(p_tid)], hd.bet, true, aces);
      if aces then update public.bj_hands set done = true where table_id = p_tid and seat = p_seat and h in (hd.h, hd.h + 1);
      else update public.bj_hands set done = true where table_id = p_tid and seat = p_seat and h in (hd.h, hd.h + 1) and public.bj_tot(cards) = 21; end if;
      perform public.bj_next(p_tid, 1);
    elsif p_act = 'surrender' then
      select count(*) into n from public.bj_hands where table_id = p_tid and seat = p_seat;
      if cardinality(hd.cards) <> 2 or hd.split or n > 1 then raise exception 'not_now' using errcode = 'P0001'; end if;
      update public.bj_hands set done = true, res = 'sur' where table_id = p_tid and seat = p_seat and h = hd.h;
      perform public.bj_next(p_tid, 0);
    else
      raise exception 'bad_act' using errcode = 'P0001';
    end if;
  end if;
  perform public.bj_step(p_tid);
  select * into t from public.bj_tables where id = p_tid;
  return public.bj_view(t, me);
end; $$;

-- called about once a second by everyone at the table: "I'm still here", runs the timers, returns the table
create or replace function public.bjt_tick(p_tid bigint) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); t public.bj_tables;
begin
  select * into t from public.bj_tables where id = p_tid for update;
  if t.id is null or not exists (select 1 from public.bj_members where table_id = p_tid and user_id = me) then raise exception 'not_at_table' using errcode = 'P0001'; end if;
  update public.bj_members set seen = now() where table_id = p_tid and user_id = me and status = 'in';
  perform public.bj_step(p_tid);
  select * into t from public.bj_tables where id = p_tid;
  return public.bj_view(t, me);
end; $$;

-- leave the table: between rounds your seats are freed at once; during a round your hands stand and your result is kept
create or replace function public.bjt_leave(p_tid bigint) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); t public.bj_tables;
begin
  select * into t from public.bj_tables where id = p_tid for update;
  if t.id is null then return null; end if;
  update public.bj_members set status = 'left', ready = false where table_id = p_tid and user_id = me;
  if t.phase = 'bet' then update public.bj_seats set user_id = null, bet = 0, ins = null where table_id = p_tid and user_id = me; end if;
  perform public.bj_step(p_tid);   -- your hands stand right away
  select * into t from public.bj_tables where id = p_tid;
  if t.status = 'open' and t.phase in ('bet', 'done') and not exists (select 1 from public.bj_members where table_id = p_tid and status = 'in') then
    update public.bj_tables set status = 'closed', deadline = null where id = p_tid;
    update public.bj_invites set status = 'expired' where table_id = p_tid and status = 'open';
  end if;
  return null;
end; $$;

-- take back an invite you sent
create or replace function public.bjt_uninvite(p_inv bigint) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.bj_invites set status = 'cancelled' where id = p_inv and status = 'open'
    and table_id in (select table_id from public.bj_members where user_id = auth.uid() and status = 'in');
end; $$;

-- everything that needs your attention: your table, invites for you, results to collect
create or replace function public.bjt_pending() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); tid bigint; t public.bj_tables;
begin
  update public.bj_invites set status = 'expired' where to_u = me and status = 'open' and created_at < now() - interval '2 minutes';
  tid := public.bj_my_table(me);
  if tid is not null then select * into t from public.bj_tables where id = tid; end if;
  return jsonb_build_object(
    'table', case when tid is null then null else public.bj_view(t, me) end,
    'invites', coalesce((select jsonb_agg(jsonb_build_object('id', i.id, 'table_id', i.table_id, 'tier', bt.tier, 'nick', p.nickname, 'avatar', p.avatar,
        'players', (select count(*) from public.bj_members m where m.table_id = i.table_id and m.status = 'in'),
        'secs_left', greatest(0, 120 - extract(epoch from now() - i.created_at))) order by i.id)
      from public.bj_invites i join public.bj_tables bt on bt.id = i.table_id join public.profiles p on p.user_id = i.from_u
      where i.to_u = me and i.status = 'open' and bt.status = 'open'), '[]'::jsonb),
    'results', coalesce((select jsonb_agg(jsonb_build_object('id', r.id, 'table_id', r.table_id, 'round', r.round, 'tier', r.tier, 'net', r.net, 'wager', r.wager) order by r.id)
      from public.bj_results r where r.user_id = me and not r.settled), '[]'::jsonb));
end; $$;

-- collect one round's result once: {net, wager} (or null)
create or replace function public.bjt_settle(p_id bigint) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r public.bj_results;
begin
  update public.bj_results set settled = true where id = p_id and user_id = auth.uid() and not settled returning * into r;
  if r.id is null then return null; end if;
  return jsonb_build_object('net', r.net, 'wager', r.wager, 'tier', r.tier, 'round', r.round);
end; $$;

revoke all on function public.bj_cv(int), public.bj_tot(int[]), public.bj_soft(int[]), public.bj_nat(int[], boolean), public.bj_limits(text), public.bj_new_shoe(),
  public.bj_draw(bigint), public.bj_money_ok(bigint, uuid, double precision), public.bj_finish(bigint, boolean, int), public.bj_dealer(bigint), public.bj_next(bigint, int),
  public.bj_peek(bigint, int), public.bj_deal(bigint), public.bj_open(bigint), public.bj_stand(bigint), public.bj_step(bigint), public.bj_view(public.bj_tables, uuid),
  public.bj_forget(uuid), public.bj_my_table(uuid), public.bj_mine(bigint), public.bj_in_uth(uuid) from public, anon, authenticated;
revoke all on function public.bjt_create(text), public.bjt_invite(bigint, uuid), public.bjt_respond(bigint, boolean), public.bjt_sit(bigint, int, boolean),
  public.bjt_bet(bigint, int, double precision), public.bjt_ready(bigint, boolean), public.bjt_act(bigint, int, text), public.bjt_tick(bigint), public.bjt_leave(bigint),
  public.bjt_uninvite(bigint), public.bjt_pending(), public.bjt_settle(bigint) from public, anon;
grant execute on function public.bjt_create(text), public.bjt_invite(bigint, uuid), public.bjt_respond(bigint, boolean), public.bjt_sit(bigint, int, boolean),
  public.bjt_bet(bigint, int, double precision), public.bjt_ready(bigint, boolean), public.bjt_act(bigint, int, text), public.bjt_tick(bigint), public.bjt_leave(bigint),
  public.bjt_uninvite(bigint), public.bjt_pending(), public.bjt_settle(bigint) to authenticated;
