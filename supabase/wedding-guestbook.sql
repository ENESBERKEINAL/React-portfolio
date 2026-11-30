begin;

create table public.wedding_guestbook (
  id bigint generated always as identity primary key,
  display_name text not null check (
    char_length(display_name) between 1 and 60 and display_name ~ '[^[:space:]]'
  ),
  message text not null check (
    char_length(message) between 1 and 500 and message ~ '[^[:space:]]'
  ),
  status text not null default 'pending' check (status in ('pending', 'approved')),
  created_at timestamptz not null default now()
);

alter table public.wedding_guestbook enable row level security;

revoke all on table public.wedding_guestbook from public, anon, authenticated;
grant usage on schema public to anon;
grant select (id, display_name, message) on table public.wedding_guestbook to anon;
grant insert (display_name, message) on table public.wedding_guestbook to anon;

create policy "Guests read approved notes"
  on public.wedding_guestbook for select to anon
  using (status = 'approved');

create policy "Guests send pending notes"
  on public.wedding_guestbook for insert to anon
  with check (status = 'pending');

commit;
