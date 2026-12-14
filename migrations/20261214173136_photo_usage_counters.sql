-- photo usage counters
-- Counts Photo Check calls per day: one row per hashed visitor, plus one '*' row for the daily total.
-- No personal data: the visitor value is a SHA-256 hash that changes every day.
-- Only the server (service_role) uses this table. No client role gets any grant.

create table public.photo_usage (
  day     date not null default current_date,
  visitor text not null,
  n       integer not null default 0,
  primary key (day, visitor)
);

alter table public.photo_usage enable row level security;
-- No policies and no grants for anon or authenticated: the browser cannot read or write it.

-- Takes one photo check if both limits allow it. One call, one transaction, so two
-- requests at the same time cannot get past a limit. Returns true if allowed.
create function public.take_photo_check(p_visitor text, p_visitor_limit integer, p_total_limit integer)
returns boolean
language plpgsql
set search_path = ''
as $$
declare
  v integer;
  t integer;
begin
  delete from public.photo_usage where day < current_date - 2;

  insert into public.photo_usage as u (day, visitor, n) values (current_date, p_visitor, 1)
  on conflict (day, visitor) do update set n = u.n + 1 where u.n < p_visitor_limit
  returning u.n into v;
  if v is null then
    return false;
  end if;

  insert into public.photo_usage as u (day, visitor, n) values (current_date, '*', 1)
  on conflict (day, visitor) do update set n = u.n + 1 where u.n < p_total_limit
  returning u.n into t;
  if t is null then
    update public.photo_usage set n = n - 1 where day = current_date and visitor = p_visitor;
    return false;
  end if;

  return true;
end;
$$;

revoke execute on function public.take_photo_check(text, integer, integer) from public, anon, authenticated;
