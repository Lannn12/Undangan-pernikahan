-- Undangan Pernikahan Argha & Queensy
-- Jalankan seluruh skrip ini satu kali di Supabase: SQL Editor > New query > Run.

create table public.rsvps (
  id uuid primary key default gen_random_uuid(),
  guest_name text not null check (char_length(btrim(guest_name)) between 1 and 80),
  attendance text not null check (attendance in ('tidak_datang', '1_orang', '3_orang')),
  guest_count integer not null default 0,
  wish_message text check (wish_message is null or char_length(wish_message) between 1 and 500),
  is_visible boolean not null default true,
  edit_token_hash text not null,
  created_at timestamptz not null default now(),
  constraint rsvps_guest_count_matches check (
    (attendance = 'tidak_datang' and guest_count = 0)
    or (attendance = '1_orang' and guest_count = 1)
    or (attendance = '3_orang' and guest_count = 3)
  )
);

create index rsvps_created_at_idx on public.rsvps (created_at desc);

alter table public.rsvps enable row level security;

-- Peran publik hanya boleh membaca kolom non-rahasia; tidak ada hak tulis.
revoke all on public.rsvps from anon, authenticated;
grant select (id, guest_name, attendance, guest_count, wish_message, is_visible, created_at)
  on public.rsvps to anon, authenticated;
grant all on public.rsvps to service_role;

-- Dibutuhkan agar event Realtime terkirim ke browser tamu.
create policy "Public read visible wishes" on public.rsvps
  for select to anon, authenticated
  using (is_visible = true and wish_message is not null);

alter publication supabase_realtime add table public.rsvps;

-- Catatan:
-- 1. Tidak ada policy insert/update/delete. Seluruh penulisan dilakukan API route
--    Next.js memakai service role, yang melewati RLS.
-- 2. edit_token_hash berisi SHA-256 dari token acak 32 byte. Token aslinya hanya
--    tersimpan di perangkat tamu, dan kolom ini tidak bisa dibaca peran publik.
