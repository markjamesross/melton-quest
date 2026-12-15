-- Check My Message: lesson embeddings (pgvector) and a generic daily quota counter.
-- No personal data. Only the server (service_role) uses these tables and functions.

-- 1. pgvector. "vector" is on the Amplify Postgres extension allowlist.
create extension if not exists "vector" with schema extensions cascade;

-- One vector per Pie Shop lesson (content/messages.json id). 1024 numbers each
-- (Amazon Nova multimodal embeddings, embeddingDimension 1024).
create table public.lesson_embeddings (
  id        text primary key,
  embedding extensions.vector(1024) not null
);

alter table public.lesson_embeddings enable row level security;
-- No policies and no grants for anon or authenticated: the browser cannot read or write it.
revoke all on table public.lesson_embeddings from anon, authenticated;

-- Closest lesson to a query vector. Cosine distance: 0 is the same, 2 is opposite.
create function public.match_lesson(p_embedding extensions.vector(1024))
returns table (id text, distance double precision)
language sql
stable
set search_path = ''
as $$
  select l.id, (l.embedding operator(extensions.<=>) p_embedding)::double precision as distance
  from public.lesson_embeddings l
  order by l.embedding operator(extensions.<=>) p_embedding
  limit 1;
$$;

revoke execute on function public.match_lesson(extensions.vector) from public, anon, authenticated;

-- 2. Generic daily quota: one row per day, key and hashed visitor, plus a '*' row per key for the daily total.
-- The existing photo_usage table and take_photo_check function are not changed.
create table public.quota_usage (
  day     date not null default current_date,
  key     text not null,
  visitor text not null,
  n       integer not null default 0,
  primary key (day, key, visitor)
);

alter table public.quota_usage enable row level security;
-- No policies and no grants for anon or authenticated.
revoke all on table public.quota_usage from anon, authenticated;

-- Takes one use of quota p_key if both limits allow it. One call, one transaction, so two
-- requests at the same time cannot get past a limit. Returns true if allowed.
create function public.take_quota(p_key text, p_visitor text, p_visitor_limit integer, p_total_limit integer)
returns boolean
language plpgsql
set search_path = ''
as $$
declare
  v integer;
  t integer;
begin
  delete from public.quota_usage where day < current_date - 2;

  insert into public.quota_usage as u (day, key, visitor, n) values (current_date, p_key, p_visitor, 1)
  on conflict (day, key, visitor) do update set n = u.n + 1 where u.n < p_visitor_limit
  returning u.n into v;
  if v is null then
    return false;
  end if;

  insert into public.quota_usage as u (day, key, visitor, n) values (current_date, p_key, '*', 1)
  on conflict (day, key, visitor) do update set n = u.n + 1 where u.n < p_total_limit
  returning u.n into t;
  if t is null then
    update public.quota_usage set n = n - 1 where day = current_date and key = p_key and visitor = p_visitor;
    return false;
  end if;

  return true;
end;
$$;

revoke execute on function public.take_quota(text, text, integer, integer) from public, anon, authenticated;
