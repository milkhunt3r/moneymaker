-- 🛡️ Empire of Coins: final tidy-up of database rights (run LAST, after all the other supabase-*.sql files).
-- Paste all of this into Supabase → SQL Editor → New query, and click "Run". It is safe to run again.
-- Supabase gives new tables, counters and functions to every role by default. The other files already allow only what
-- the game needs; this removes the leftovers that the web API can't use anyway, so nothing depends on that.

-- 1) anonymous visitors: nothing at all
revoke all on all tables in schema public from anon;
revoke all on all sequences in schema public from anon;

-- 2) signed-in players: no TRUNCATE (it skips Row Level Security), REFERENCES or TRIGGER on any table, and no direct use of the id counters
revoke truncate, references, trigger on all tables in schema public from authenticated;
revoke all on all sequences in schema public from authenticated;

-- 3) trigger functions only run as triggers: nobody needs to call them
revoke all on function public.profiles_guard(), public.friendships_guard(), public.saves_touch() from public, anon, authenticated;
do $$ begin
  if to_regprocedure('public.profiles_touch()') is not null then
    revoke all on function public.profiles_touch() from public, anon, authenticated;
  end if;
end $$;
