-- Only the subscription function is exposed through the Data API.
create schema newsletter;
revoke all on schema newsletter from public;
grant usage on schema newsletter to anon;

create table newsletter.subscribers (
  email text primary key check (
    length(email) between 5 and 254 and
    email = lower(btrim(email)) and
    email ~ '^[^[:space:]@]+@[^[:space:]@.]+([.][^[:space:]@.]+)+$'
  ),
  language text not null check (language in ('es', 'en')),
  consent boolean not null check (consent is true),
  subscribed_at timestamptz not null default now()
);
alter table newsletter.subscribers enable row level security;
revoke all on newsletter.subscribers from public, anon, authenticated;
grant insert (email, language, consent) on newsletter.subscribers to anon;
create policy newsletter_consent on newsletter.subscribers for insert to anon
  with check (consent is true);

-- The same reply for new and existing addresses keeps membership private.
create function public.subscribe_raxt(p_email text, p_language text, p_consent boolean)
returns boolean language sql volatile security invoker set search_path = ''
as $$
  insert into newsletter.subscribers (email, language, consent)
  values (lower(btrim(p_email)), p_language, p_consent)
  on conflict do nothing;
  select true;
$$;
revoke execute on function public.subscribe_raxt(text,text,boolean) from public, authenticated;
grant execute on function public.subscribe_raxt(text,text,boolean) to anon;
