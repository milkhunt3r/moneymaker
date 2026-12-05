-- 🤠 Empire of Coins: Play together · multiplayer Ultimate Texas Hold'em (5 seats, up to 3 friends, 1–2 seats each).
-- Run AFTER supabase-friends.sql, supabase-profiles-money.sql, supabase-duels.sql and supabase-bj.sql.
-- Paste all of this into Supabase → SQL Editor → New query, and click "Run". It is safe to run again.
--
-- The database is the dealer: it shuffles a fresh 52-card deck every round, deals, keeps everyone's hole cards and the
-- dealer's cards secret until the showdown (players see each other's cards), runs the timers and works out every payout (the same rules and pay tables as
-- the solo table). Players can't read these tables; they only see the table through the functions below.
--
-- A round: 30 s to bet (Ante + an equal Blind, optional Trips; everyone presses Ready to deal early) → before the flop each
-- seat in turn checks or bets 3×/4× the Ante → after the flop check or bet 2× → after the river bet 1× or fold (15 s each;
-- when time runs out the hand checks, or folds on the river) → showdown.

create table if not exists public.uth_tables (
  id         bigint generated always as identity primary key,
  host       uuid not null references public.profiles (user_id) on delete cascade,
  tier       text not null check (tier in ('low', 'high', 'super')),
  status     text not null default 'open' check (status in ('open', 'closed')),
  phase      text not null default 'bet' check (phase in ('bet', 'pre', 'flop', 'river', 'done')),
  round      int not null default 1,
  deadline   timestamptz,
  turn_seat  int,
  deck       int[] not null default '{}',     -- 52 cards, 0–51: rank = c % 13 (0 = Ace … 12 = King), suit = c / 13
  pos        int not null default 0,
  dealer     int[] not null default '{}',     -- hidden until the showdown
  board      int[] not null default '{}',     -- the community cards dealt so far
  dscore     int,                             -- the dealer's best hand at the showdown
  created_at timestamptz not null default now()
);
create table if not exists public.uth_members (
  table_id  bigint not null references public.uth_tables (id) on delete cascade,
  user_id   uuid not null references public.profiles (user_id) on delete cascade,
  status    text not null default 'in' check (status in ('in', 'left')),
  seen      timestamptz not null default now(),
  ready     boolean not null default false,
  joined_at timestamptz not null default now(),
  primary key (table_id, user_id)
);
create index if not exists uth_members_user_idx on public.uth_members (user_id, status);
create table if not exists public.uth_seats (
  table_id bigint not null references public.uth_tables (id) on delete cascade,
  seat     int not null check (seat between 1 and 5),
  user_id  uuid,
  ante     double precision not null default 0,   -- the Blind is always the same as the Ante
  trips    double precision not null default 0,
  play     double precision not null default 0,   -- the raise (0 = not yet)
  cards    int[] not null default '{}',
  folded   boolean not null default false,
  decided  boolean not null default false,        -- checked on this street
  dealt    boolean not null default false,        -- in this round
  score    int,
  res      text,                                  -- 'win', 'tie', 'lose', 'fold'
  spots    jsonb,                                 -- per bet: {"ante": "win", "blind": "push", ...}
  net      double precision,
  primary key (table_id, seat)
);
create table if not exists public.uth_invites (
  id         bigint generated always as identity primary key,
  table_id   bigint not null references public.uth_tables (id) on delete cascade,
  from_u     uuid not null references public.profiles (user_id) on delete cascade,
  to_u       uuid not null references public.profiles (user_id) on delete cascade,
  status     text not null default 'open' check (status in ('open', 'accepted', 'declined', 'expired', 'cancelled')),
  created_at timestamptz not null default now()
);
create index if not exists uth_invites_to_idx on public.uth_invites (to_u, status);
create table if not exists public.uth_results (
  id       bigint generated always as identity primary key,
  table_id bigint not null references public.uth_tables (id) on delete cascade,
  round    int not null,
  user_id  uuid not null references public.profiles (user_id) on delete cascade,
  tier     text not null,
  net      double precision not null,
  wager    double precision not null,
  best     int not null default 0,                -- the best hand category this round (9 = Royal Flush)
  settled  boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists uth_results_user_idx on public.uth_results (user_id, settled);

alter table public.uth_tables enable row level security;
alter table public.uth_members enable row level security;
alter table public.uth_seats enable row level security;
alter table public.uth_invites enable row level security;
alter table public.uth_results enable row level security;
revoke all on public.uth_tables, public.uth_members, public.uth_seats, public.uth_invites, public.uth_results from anon, authenticated;

-- ---------- poker hands (the same scoring as the solo table: category × 15^5 + tie-breakers) ----------
create or replace function public.uth_score5(cs int[]) returns int language plpgsql immutable set search_path = '' as $$
declare v int[]; gv int[]; gn int[]; flush boolean; uniq boolean; top int := 0; cat int; tie int[]; sc int; i int;
begin
  select array_agg(case when c % 13 = 0 then 14 else c % 13 + 1 end order by case when c % 13 = 0 then 14 else c % 13 + 1 end desc) into v from unnest(cs) c;
  select array_agg(x order by n desc, x desc), array_agg(n order by n desc, x desc) into gv, gn
    from (select x, count(*)::int n from unnest(v) x group by x) g;
  flush := (select count(distinct (c / 13) % 4) from unnest(cs) c) = 1;
  uniq := cardinality(gv) = 5;
  if uniq and v[1] - v[5] = 4 then top := v[1]; end if;
  if uniq and v[1] = 14 and v[2] = 5 then top := 5; end if;   -- A-2-3-4-5
  if top > 0 and flush then cat := case when top = 14 then 9 else 8 end; tie := array[top];
  elsif gn[1] = 4 then cat := 7; tie := gv;
  elsif gn[1] = 3 and gn[2] = 2 then cat := 6; tie := gv;
  elsif flush then cat := 5; tie := v;
  elsif top > 0 then cat := 4; tie := array[top];
  elsif gn[1] = 3 then cat := 3; tie := gv;
  elsif gn[1] = 2 and gn[2] = 2 then cat := 2; tie := gv;
  elsif gn[1] = 2 then cat := 1; tie := gv;
  else cat := 0; tie := v; end if;
  sc := cat;
  for i in 1..5 loop sc := sc * 15 + coalesce(tie[i], 0); end loop;
  return sc;
end; $$;
create or replace function public.uth_best(cs int[]) returns int language plpgsql immutable set search_path = '' as $$
declare a int; b int; best int := -1; sc int;
begin
  for a in 1..7 loop for b in a + 1..7 loop
    sc := public.uth_score5((select array_agg(cs[i] order by i) from generate_series(1, 7) i where i <> a and i <> b));
    if sc > best then best := sc; end if;
  end loop; end loop;
  return best;
end; $$;
create or replace function public.uth_cat(sc int) returns int language sql immutable set search_path = '' as $$ select sc / 759375; $$;
create or replace function public.uth_blind_pay(cat int) returns double precision language sql immutable set search_path = '' as $$
  select case cat when 9 then 500 when 8 then 50 when 7 then 10 when 6 then 3 when 5 then 1.5 when 4 then 1 else 0 end::double precision;
$$;
create or replace function public.uth_trips_pay(cat int) returns double precision language sql immutable set search_path = '' as $$
  select case cat when 9 then 50 when 8 then 40 when 7 then 30 when 6 then 9 when 5 then 7 when 4 then 4 when 3 then 3 else 0 end::double precision;
$$;
create or replace function public.uth_new_deck() returns int[] language sql volatile set search_path = '' as $$
  select array_agg(g order by random()) from generate_series(0, 51) g;
$$;
create or replace function public.uth_draw(tid bigint) returns int language plpgsql security definer set search_path = '' as $$
declare c int;
begin
  update public.uth_tables set pos = pos + 1 where id = tid returning deck[pos] into c;
  return c;
end; $$;
-- 💰 everything a player has on the table (+ extra), compared with the money on their profile
create or replace function public.uth_money_ok(tid bigint, me uuid, extra double precision) returns boolean language plpgsql stable security definer set search_path = '' as $$
declare used double precision;
begin
  select coalesce(sum(ante * 2 + trips + play), 0) into used from public.uth_seats where table_id = tid and user_id = me;
  return used + extra <= coalesce(public.money_of(me), 0) * 1.02 + 1;
end; $$;
-- (a player is at most at one table, blackjack or Hold'em)
create or replace function public.uth_my_table(u uuid) returns bigint language sql stable security definer set search_path = '' as $$
  select m.table_id from public.uth_members m join public.uth_tables t on t.id = m.table_id
  where m.user_id = u and m.status = 'in' and t.status = 'open' order by m.joined_at desc limit 1;
$$;
create or replace function public.uth_forget(u uuid) returns void language sql security definer set search_path = '' as $$
  update public.uth_members set status = 'left', ready = false where user_id = u and status = 'in' and seen < now() - interval '2 minutes';
$$;
create or replace function public.uth_busy(u uuid) returns boolean language plpgsql security definer set search_path = '' as $$
begin
  perform public.uth_forget(u); perform public.bj_forget(u);
  return public.uth_my_table(u) is not null or public.bj_my_table(u) is not null;
end; $$;

-- ---------- the dealer ----------
create or replace function public.uth_showdown(tid bigint) returns void language plpgsql security definer set search_path = '' as $$
declare t public.uth_tables; s public.uth_seats; ds int; q boolean; ps int; cat int; ret double precision; bet double precision; v_res text; sp jsonb;
begin
  select * into t from public.uth_tables where id = tid;
  ds := public.uth_best(t.dealer || t.board);
  q := public.uth_cat(ds) >= 1;   -- the dealer opens with a pair or better
  for s in select * from public.uth_seats where table_id = tid and dealt loop
    ps := public.uth_best(s.cards || t.board); cat := public.uth_cat(ps);
    bet := s.ante * 2 + s.play + s.trips; ret := 0; sp := '{}';
    if s.folded then v_res := 'fold'; sp := jsonb_build_object('ante', 'lose', 'blind', 'lose');
    elsif ps > ds then
      v_res := 'win';
      ret := ret + s.play * 2; sp := sp || jsonb_build_object('play', 'win');
      if q then ret := ret + s.ante * 2; sp := sp || jsonb_build_object('ante', 'win'); else ret := ret + s.ante; sp := sp || jsonb_build_object('ante', 'push'); end if;
      if public.uth_blind_pay(cat) > 0 then ret := ret + s.ante * (1 + public.uth_blind_pay(cat)); sp := sp || jsonb_build_object('blind', 'win');
      else ret := ret + s.ante; sp := sp || jsonb_build_object('blind', 'push'); end if;
    elsif ps = ds then
      v_res := 'tie'; ret := ret + s.ante * 2 + s.play; sp := jsonb_build_object('ante', 'push', 'blind', 'push', 'play', 'push');
    else
      v_res := 'lose'; sp := jsonb_build_object('play', 'lose', 'blind', 'lose');
      if q then sp := sp || jsonb_build_object('ante', 'lose'); else ret := ret + s.ante; sp := sp || jsonb_build_object('ante', 'push'); end if;
    end if;
    if s.trips > 0 then
      if public.uth_trips_pay(cat) > 0 then ret := ret + s.trips * (1 + public.uth_trips_pay(cat)); sp := sp || jsonb_build_object('trips', 'win');
      else sp := sp || jsonb_build_object('trips', 'lose'); end if;
    end if;
    update public.uth_seats set score = ps, res = v_res, spots = sp, net = floor(ret - bet) where table_id = tid and seat = s.seat;
  end loop;
  insert into public.uth_results (table_id, round, user_id, tier, net, wager, best)
    select tid, t.round, user_id, t.tier, sum(net), sum(ante * 2 + play + trips), max(case when folded then 0 else public.uth_cat(score) end)
    from public.uth_seats where table_id = tid and dealt and user_id is not null group by user_id;
  update public.uth_tables set phase = 'done', dscore = ds, turn_seat = null,
    deadline = now() + interval '9 seconds' where id = tid;   -- the results stay on the table for a while
end; $$;

-- the next seat to decide on this street (seat 1 first); none left: the next cards come, or the showdown
create or replace function public.uth_next(tid bigint, extra int) returns void language plpgsql security definer set search_path = '' as $$
declare t public.uth_tables; v_seat int; i int; n int; c1 int; c2 int; c3 int;
begin
  for i in 1..4 loop
    select * into t from public.uth_tables where id = tid;
    select seat into v_seat from public.uth_seats where table_id = tid and dealt and not folded and play = 0 and not decided order by seat limit 1;
    if v_seat is not null then
      update public.uth_tables set turn_seat = v_seat, deadline = now() + make_interval(secs => 15 + extra) where id = tid;
      return;
    end if;
    update public.uth_seats set decided = false where table_id = tid;
    if t.phase = 'pre' then
      c1 := public.uth_draw(tid); c2 := public.uth_draw(tid); c3 := public.uth_draw(tid);   -- (drawn first: drawing moves the deck on this same row)
      update public.uth_tables set board = array[c1, c2, c3], phase = 'flop' where id = tid;
      extra := extra + 2;   -- time for the flop to land
    elsif t.phase = 'flop' then
      c1 := public.uth_draw(tid); c2 := public.uth_draw(tid);
      update public.uth_tables set board = board || array[c1, c2], phase = 'river' where id = tid;
      extra := extra + 2;
    else
      perform public.uth_showdown(tid); return;
    end if;
  end loop;
end; $$;

create or replace function public.uth_deal(tid bigint) returns void language plpgsql security definer set search_path = '' as $$
declare r int; s int; d int[] := '{}'; n int;
begin
  update public.uth_tables set deck = public.uth_new_deck(), pos = 0, board = '{}', dealer = '{}', dscore = null where id = tid;
  update public.uth_seats set dealt = (ante > 0 and user_id is not null), cards = '{}', play = 0, folded = false, decided = false,
    score = null, res = null, spots = null, net = null where table_id = tid;
  for r in 1..2 loop   -- one card to each seat in order, then the dealer; twice
    for s in select seat from public.uth_seats where table_id = tid and dealt order by seat loop
      update public.uth_seats set cards = cards || public.uth_draw(tid) where table_id = tid and seat = s;
    end loop;
    d := d || public.uth_draw(tid);
  end loop;
  select count(*) into n from public.uth_seats where table_id = tid and dealt;
  update public.uth_tables set dealer = d, phase = 'pre' where id = tid;
  update public.uth_members set ready = false where table_id = tid;
  perform public.uth_next(tid, ceil((n * 2 + 2) * 0.3)::int + 1);
end; $$;

create or replace function public.uth_open(tid bigint) returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.uth_members set status = 'left', ready = false where table_id = tid and status = 'in' and seen < now() - interval '45 seconds';
  update public.uth_seats set user_id = null where table_id = tid and user_id is not null
    and user_id not in (select user_id from public.uth_members where table_id = tid and status = 'in');
  update public.uth_seats set ante = 0, trips = 0, play = 0, cards = '{}', folded = false, decided = false, dealt = false,
    score = null, res = null, spots = null, net = null where table_id = tid;
  update public.uth_members set ready = false where table_id = tid;
  if not exists (select 1 from public.uth_members where table_id = tid and status = 'in') then
    update public.uth_tables set status = 'closed', phase = 'bet', deadline = null where id = tid;
    update public.uth_invites set status = 'expired' where table_id = tid and status = 'open';
    return;
  end if;
  update public.uth_tables set phase = 'bet', round = round + 1, deadline = now() + interval '30 seconds', turn_seat = null,
    dealer = '{}', board = '{}', dscore = null where id = tid;
end; $$;

-- a decision for the seat whose turn it is (also used when its 15 s run out)
create or replace function public.uth_decide(tid bigint, act text) returns void language plpgsql security definer set search_path = '' as $$
declare t public.uth_tables; s public.uth_seats; x int;
begin
  select * into t from public.uth_tables where id = tid;
  select * into s from public.uth_seats where table_id = tid and seat = t.turn_seat;
  if act = 'check' and t.phase in ('pre', 'flop') then
    update public.uth_seats set decided = true where table_id = tid and seat = s.seat;
  elsif act = 'fold' and t.phase = 'river' then
    update public.uth_seats set folded = true, decided = true where table_id = tid and seat = s.seat;
  elsif act like 'bet%' then
    x := substr(act, 4)::int;
    if not ((t.phase = 'pre' and x in (3, 4)) or (t.phase = 'flop' and x = 2) or (t.phase = 'river' and x = 1)) then raise exception 'not_now' using errcode = 'P0001'; end if;
    update public.uth_seats set play = s.ante * x, decided = true where table_id = tid and seat = s.seat;
  else
    raise exception 'not_now' using errcode = 'P0001';
  end if;
  perform public.uth_next(tid, 0);
end; $$;

create or replace function public.uth_step(tid bigint) returns void language plpgsql security definer set search_path = '' as $$
declare t public.uth_tables; i int;
begin
  for i in 1..40 loop
    select * into t from public.uth_tables where id = tid;
    exit when t.id is null or t.status <> 'open';
    if t.phase = 'bet' then
      exit when t.deadline is null;
      if now() >= t.deadline or not exists (select 1 from public.uth_members m where m.table_id = tid and m.status = 'in' and not m.ready
            and m.seen > now() - interval '20 seconds') then   -- (everyone at the table pressed Ready or "Skip this round")
        if exists (select 1 from public.uth_seats where table_id = tid and ante > 0 and user_id is not null) then perform public.uth_deal(tid);
        else update public.uth_tables set deadline = null where id = tid; exit; end if;
      else exit; end if;
    elsif t.phase in ('pre', 'flop', 'river') then
      if now() >= t.deadline or not exists (select 1 from public.uth_seats s join public.uth_members m on m.table_id = s.table_id and m.user_id = s.user_id
            where s.table_id = tid and s.seat = t.turn_seat and m.status = 'in') then
        perform public.uth_decide(tid, case when t.phase = 'river' then 'fold' else 'check' end);   -- time's up (or the player left)
      else exit; end if;
    elsif t.phase = 'done' then
      if now() >= t.deadline then perform public.uth_open(tid); else exit; end if;
    else exit; end if;
  end loop;
end; $$;

-- the table as one player sees it: all players' cards; the dealer's cards and the deck stay hidden (-1) until the showdown
create or replace function public.uth_view(t public.uth_tables, me uuid) returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  return jsonb_build_object(
    'id', t.id, 'game', 'uth', 'tier', t.tier, 'status', t.status, 'phase', t.phase, 'round', t.round, 'host', t.host, 'me', me, 'turn_seat', t.turn_seat,
    'limits', to_jsonb(public.bj_limits(t.tier)),
    'secs_left', case when t.deadline is null then null else greatest(0, extract(epoch from t.deadline - now())) end,
    'dealer', case when t.phase = 'done' then to_jsonb(t.dealer) else to_jsonb(array_fill(-1, array[cardinality(t.dealer)])) end,
    'board', to_jsonb(t.board), 'dcat', case when t.dscore is null then null else public.uth_cat(t.dscore) end,
    'seats', (select jsonb_agg(jsonb_build_object('seat', s.seat, 'user', s.user_id, 'nick', p.nickname, 'avatar', p.avatar,
        'ante', s.ante, 'trips', s.trips, 'play', s.play, 'folded', s.folded, 'decided', s.decided, 'dealt', s.dealt,
        'cards', to_jsonb(s.cards),   -- everyone at the table sees every player's cards (only the dealer's stay hidden)
        'cat', case when s.score is null or s.folded then null else public.uth_cat(s.score) end, 'res', s.res, 'spots', s.spots, 'net', s.net) order by s.seat)
      from public.uth_seats s left join public.profiles p on p.user_id = s.user_id where s.table_id = t.id),
    'members', coalesce((select jsonb_agg(jsonb_build_object('user', m.user_id, 'nick', p.nickname, 'avatar', p.avatar, 'ready', m.ready,
        'away', m.seen < now() - interval '20 seconds') order by m.joined_at)
      from public.uth_members m join public.profiles p on p.user_id = m.user_id where m.table_id = t.id and m.status = 'in'), '[]'::jsonb),
    'invited', coalesce((select jsonb_agg(jsonb_build_object('id', i.id, 'user', i.to_u, 'nick', p.nickname, 'avatar', p.avatar))
      from public.uth_invites i join public.profiles p on p.user_id = i.to_u
      where i.table_id = t.id and i.status = 'open' and i.created_at > now() - interval '2 minutes'), '[]'::jsonb));
end; $$;
create or replace function public.uth_mine(p_tid bigint) returns public.uth_tables language plpgsql security definer set search_path = '' as $$
declare t public.uth_tables;
begin
  select * into t from public.uth_tables where id = p_tid for update;
  if t.id is null or not exists (select 1 from public.uth_members where table_id = p_tid and user_id = auth.uid() and status = 'in') then
    raise exception 'not_at_table' using errcode = 'P0001';
  end if;
  return t;
end; $$;

-- ---------- what the game calls ----------
create or replace function public.utht_create(p_tier text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); t public.uth_tables;
begin
  if me is null or not exists (select 1 from public.profiles where user_id = me) then raise exception 'no_profile' using errcode = 'P0001'; end if;
  if p_tier not in ('low', 'high', 'super') then raise exception 'bad_tier' using errcode = 'P0001'; end if;
  perform public.play_lock(me);   -- 🔒 see supabase-duels.sql
  if public.uth_busy(me) then raise exception 'busy' using errcode = 'P0001'; end if;
  if exists (select 1 from public.duels where status in ('invited', 'active') and me in (a, b)) then raise exception 'busy_duel' using errcode = 'P0001'; end if;
  if public.money_of(me) < (public.bj_limits(p_tier))[1] * 2 then raise exception 'no_money' using errcode = 'P0001'; end if;
  insert into public.uth_tables (host, tier) values (me, p_tier) returning * into t;
  insert into public.uth_members (table_id, user_id) values (t.id, me);
  insert into public.uth_seats (table_id, seat) select t.id, g from generate_series(1, 5) g;
  return public.uth_view(t, me);
end; $$;

create or replace function public.utht_invite(p_tid bigint, p_to uuid) returns bigint
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); t public.uth_tables; new_id bigint;
begin
  t := public.uth_mine(p_tid);
  if p_to is null or p_to = me then raise exception 'bad_player' using errcode = 'P0001'; end if;
  if not exists (select 1 from public.friendships f where f.status = 'accepted'
                 and ((f.requester = me and f.addressee = p_to) or (f.requester = p_to and f.addressee = me))) then
    raise exception 'not_friends' using errcode = 'P0001';
  end if;
  if not exists (select 1 from public.profiles where user_id = p_to and last_seen > now() - interval '3 minutes') then raise exception 'offline' using errcode = 'P0001'; end if;
  if public.uth_busy(p_to) then raise exception 'opp_busy' using errcode = 'P0001'; end if;
  update public.uth_invites set status = 'expired' where table_id = p_tid and status = 'open' and created_at < now() - interval '2 minutes';
  if exists (select 1 from public.uth_invites where table_id = p_tid and to_u = p_to and status = 'open') then raise exception 'already' using errcode = 'P0001'; end if;
  if (select count(*) from public.uth_members where table_id = p_tid and status = 'in')
     + (select count(*) from public.uth_invites where table_id = p_tid and status = 'open') >= 3 then raise exception 'full' using errcode = 'P0001'; end if;
  insert into public.uth_invites (table_id, from_u, to_u) values (p_tid, me, p_to) returning id into new_id;
  return new_id;
end; $$;

create or replace function public.utht_respond(p_inv bigint, p_accept boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); i public.uth_invites; t public.uth_tables;
begin
  perform public.play_lock(me);   -- 🔒 see supabase-duels.sql
  select * into i from public.uth_invites where id = p_inv for update;
  if i.id is null or i.to_u <> me then raise exception 'not_yours' using errcode = 'P0001'; end if;
  if i.status <> 'open' then raise exception 'gone' using errcode = 'P0001'; end if;
  if i.created_at < now() - interval '2 minutes' then
    update public.uth_invites set status = 'expired' where id = i.id;
    raise exception 'expired' using errcode = 'P0001';
  end if;
  if not p_accept then update public.uth_invites set status = 'declined' where id = i.id; return null; end if;
  select * into t from public.uth_tables where id = i.table_id for update;
  if t.status <> 'open' then update public.uth_invites set status = 'expired' where id = i.id; raise exception 'gone' using errcode = 'P0001'; end if;
  if public.uth_busy(me) then raise exception 'busy' using errcode = 'P0001'; end if;
  if exists (select 1 from public.duels where status = 'active' and me in (a, b)) then raise exception 'busy_duel' using errcode = 'P0001'; end if;
  if (select count(*) from public.uth_members where table_id = t.id and status = 'in') >= 3 then raise exception 'full' using errcode = 'P0001'; end if;
  insert into public.uth_members (table_id, user_id) values (t.id, me)
    on conflict (table_id, user_id) do update set status = 'in', seen = now(), ready = false, joined_at = now();
  update public.uth_invites set status = 'accepted' where id = i.id;
  update public.uth_invites set status = 'expired' where to_u = me and status = 'open';
  update public.bj_invites set status = 'expired' where to_u = me and status = 'open';
  return public.uth_view(t, me);
end; $$;

-- take a free seat / give one back (between rounds; 2 seats per player at most)
create or replace function public.utht_sit(p_tid bigint, p_seat int, p_sit boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); t public.uth_tables; s public.uth_seats;
begin
  t := public.uth_mine(p_tid);
  perform public.uth_step(p_tid); select * into t from public.uth_tables where id = p_tid;
  if t.phase <> 'bet' then raise exception 'not_now' using errcode = 'P0001'; end if;
  select * into s from public.uth_seats where table_id = p_tid and seat = p_seat;
  if s.seat is null then raise exception 'bad_seat' using errcode = 'P0001'; end if;
  if p_sit then
    if s.user_id is not null then raise exception 'taken' using errcode = 'P0001'; end if;
    if (select count(*) from public.uth_seats where table_id = p_tid and user_id = me) >= 2 then raise exception 'max_seats' using errcode = 'P0001'; end if;
    update public.uth_seats set user_id = me, ante = 0, trips = 0 where table_id = p_tid and seat = p_seat;
  else
    if s.user_id is distinct from me then raise exception 'not_yours' using errcode = 'P0001'; end if;
    update public.uth_seats set user_id = null, ante = 0, trips = 0 where table_id = p_tid and seat = p_seat;
  end if;
  perform public.uth_step(p_tid);
  select * into t from public.uth_tables where id = p_tid;
  return public.uth_view(t, me);
end; $$;

-- your Ante (the Blind matches it) and Trips on one of your seats (0 = none)
create or replace function public.utht_bet(p_tid bigint, p_seat int, p_ante double precision, p_trips double precision) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); t public.uth_tables; s public.uth_seats; lim double precision[];
begin
  t := public.uth_mine(p_tid);
  perform public.uth_step(p_tid); select * into t from public.uth_tables where id = p_tid;
  if t.phase <> 'bet' then raise exception 'not_now' using errcode = 'P0001'; end if;
  select * into s from public.uth_seats where table_id = p_tid and seat = p_seat;
  if s.user_id is distinct from me then raise exception 'not_yours' using errcode = 'P0001'; end if;
  lim := public.bj_limits(t.tier);
  p_ante := floor(coalesce(p_ante, 0)); p_trips := floor(coalesce(p_trips, 0));
  if p_ante <> 0 and (p_ante < lim[1] or p_ante > lim[2]) then raise exception 'bad_bet' using errcode = 'P0001'; end if;
  if p_trips <> 0 and (p_trips < lim[1] or p_trips > lim[2]) then raise exception 'bad_bet' using errcode = 'P0001'; end if;
  if p_trips > 0 and p_ante = 0 then raise exception 'bad_bet' using errcode = 'P0001'; end if;   -- Trips goes with an Ante
  if (p_ante * 2 + p_trips) > (s.ante * 2 + s.trips) and not public.uth_money_ok(p_tid, me, (p_ante * 2 + p_trips) - (s.ante * 2 + s.trips) + p_ante * 4) then
    raise exception 'no_money' using errcode = 'P0001';   -- (keeps room for the biggest raise, 4× the Ante)
  end if;
  update public.uth_seats set ante = p_ante, trips = p_trips where table_id = p_tid and seat = p_seat;
  if p_ante > 0 and t.deadline is null then update public.uth_tables set deadline = now() + interval '30 seconds' where id = p_tid; end if;
  perform public.uth_step(p_tid);
  select * into t from public.uth_tables where id = p_tid;
  return public.uth_view(t, me);
end; $$;

create or replace function public.utht_ready(p_tid bigint, p_ready boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); t public.uth_tables;
begin
  t := public.uth_mine(p_tid);
  if t.phase = 'bet' then update public.uth_members set ready = coalesce(p_ready, true) where table_id = p_tid and user_id = me; end if;
  perform public.uth_step(p_tid);
  select * into t from public.uth_tables where id = p_tid;
  return public.uth_view(t, me);
end; $$;

-- your decision on your turn: 'check', 'bet4', 'bet3' (before the flop), 'bet2' (after the flop), 'bet1' or 'fold' (after the river)
create or replace function public.utht_act(p_tid bigint, p_seat int, p_act text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); t public.uth_tables; s public.uth_seats; x int;
begin
  t := public.uth_mine(p_tid);
  perform public.uth_step(p_tid); select * into t from public.uth_tables where id = p_tid;
  select * into s from public.uth_seats where table_id = p_tid and seat = p_seat;
  if s.user_id is distinct from me then raise exception 'not_yours' using errcode = 'P0001'; end if;
  if t.phase not in ('pre', 'flop', 'river') or t.turn_seat is distinct from p_seat then raise exception 'not_now' using errcode = 'P0001'; end if;
  if p_act like 'bet%' then
    x := coalesce(nullif(regexp_replace(p_act, '\D', '', 'g'), '')::int, 0);
    if not public.uth_money_ok(p_tid, me, s.ante * x) then raise exception 'no_money' using errcode = 'P0001'; end if;
  end if;
  perform public.uth_decide(p_tid, p_act);
  perform public.uth_step(p_tid);
  select * into t from public.uth_tables where id = p_tid;
  return public.uth_view(t, me);
end; $$;

create or replace function public.utht_tick(p_tid bigint) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); t public.uth_tables;
begin
  select * into t from public.uth_tables where id = p_tid for update;
  if t.id is null or not exists (select 1 from public.uth_members where table_id = p_tid and user_id = me) then raise exception 'not_at_table' using errcode = 'P0001'; end if;
  update public.uth_members set seen = now() where table_id = p_tid and user_id = me and status = 'in';
  perform public.uth_step(p_tid);
  select * into t from public.uth_tables where id = p_tid;
  return public.uth_view(t, me);
end; $$;

create or replace function public.utht_leave(p_tid bigint) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); t public.uth_tables;
begin
  select * into t from public.uth_tables where id = p_tid for update;
  if t.id is null then return null; end if;
  update public.uth_members set status = 'left', ready = false where table_id = p_tid and user_id = me;
  if t.phase = 'bet' then update public.uth_seats set user_id = null, ante = 0, trips = 0 where table_id = p_tid and user_id = me; end if;
  perform public.uth_step(p_tid);   -- your hands check (or fold on the river) right away
  select * into t from public.uth_tables where id = p_tid;
  if t.status = 'open' and t.phase in ('bet', 'done') and not exists (select 1 from public.uth_members where table_id = p_tid and status = 'in') then
    update public.uth_tables set status = 'closed', deadline = null where id = p_tid;
    update public.uth_invites set status = 'expired' where table_id = p_tid and status = 'open';
  end if;
  return null;
end; $$;

create or replace function public.utht_uninvite(p_inv bigint) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.uth_invites set status = 'cancelled' where id = p_inv and status = 'open'
    and table_id in (select table_id from public.uth_members where user_id = auth.uid() and status = 'in');
end; $$;

create or replace function public.utht_pending() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); tid bigint; t public.uth_tables;
begin
  update public.uth_invites set status = 'expired' where to_u = me and status = 'open' and created_at < now() - interval '2 minutes';
  tid := public.uth_my_table(me);
  if tid is not null then select * into t from public.uth_tables where id = tid; end if;
  return jsonb_build_object(
    'table', case when tid is null then null else public.uth_view(t, me) end,
    'invites', coalesce((select jsonb_agg(jsonb_build_object('id', i.id, 'table_id', i.table_id, 'tier', ut.tier, 'nick', p.nickname, 'avatar', p.avatar,
        'players', (select count(*) from public.uth_members m where m.table_id = i.table_id and m.status = 'in'),
        'secs_left', greatest(0, 120 - extract(epoch from now() - i.created_at))) order by i.id)
      from public.uth_invites i join public.uth_tables ut on ut.id = i.table_id join public.profiles p on p.user_id = i.from_u
      where i.to_u = me and i.status = 'open' and ut.status = 'open'), '[]'::jsonb),
    'results', coalesce((select jsonb_agg(jsonb_build_object('id', r.id, 'table_id', r.table_id, 'round', r.round, 'tier', r.tier, 'net', r.net, 'wager', r.wager, 'best', r.best) order by r.id)
      from public.uth_results r where r.user_id = me and not r.settled), '[]'::jsonb));
end; $$;

create or replace function public.utht_settle(p_id bigint) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r public.uth_results;
begin
  update public.uth_results set settled = true where id = p_id and user_id = auth.uid() and not settled returning * into r;
  if r.id is null then return null; end if;
  return jsonb_build_object('net', r.net, 'wager', r.wager, 'tier', r.tier, 'round', r.round, 'best', r.best);
end; $$;

revoke all on function public.uth_score5(int[]), public.uth_best(int[]), public.uth_cat(int), public.uth_blind_pay(int), public.uth_trips_pay(int), public.uth_new_deck(),
  public.uth_draw(bigint), public.uth_money_ok(bigint, uuid, double precision), public.uth_my_table(uuid), public.uth_forget(uuid), public.uth_busy(uuid),
  public.uth_showdown(bigint), public.uth_next(bigint, int), public.uth_deal(bigint), public.uth_open(bigint), public.uth_decide(bigint, text), public.uth_step(bigint),
  public.uth_view(public.uth_tables, uuid), public.uth_mine(bigint) from public, anon, authenticated;
revoke all on function public.utht_create(text), public.utht_invite(bigint, uuid), public.utht_respond(bigint, boolean), public.utht_sit(bigint, int, boolean),
  public.utht_bet(bigint, int, double precision, double precision), public.utht_ready(bigint, boolean), public.utht_act(bigint, int, text), public.utht_tick(bigint),
  public.utht_leave(bigint), public.utht_uninvite(bigint), public.utht_pending(), public.utht_settle(bigint) from public, anon;
grant execute on function public.utht_create(text), public.utht_invite(bigint, uuid), public.utht_respond(bigint, boolean), public.utht_sit(bigint, int, boolean),
  public.utht_bet(bigint, int, double precision, double precision), public.utht_ready(bigint, boolean), public.utht_act(bigint, int, text), public.utht_tick(bigint),
  public.utht_leave(bigint), public.utht_uninvite(bigint), public.utht_pending(), public.utht_settle(bigint) to authenticated;
