-- Undangan Pernikahan Argha & Queensy
-- Aman dijalankan ulang di Supabase: SQL Editor > New query > Run (tidak menghapus data).

create table if not exists public.rsvps (
  id uuid primary key default gen_random_uuid(),
  guest_name text not null check (char_length(btrim(guest_name)) between 1 and 80),
  attendance text not null check (attendance in ('tidak_datang', '1_orang', '2_orang', '3_orang')),
  guest_count integer not null default 0,
  wish_message text check (wish_message is null or char_length(wish_message) between 1 and 500),
  is_visible boolean not null default true,
  edit_token_hash text not null,
  created_at timestamptz not null default now(),
  constraint rsvps_guest_count_matches check (
    (attendance = 'tidak_datang' and guest_count = 0)
    or (attendance = '1_orang' and guest_count = 1)
    or (attendance = '2_orang' and guest_count = 2)
    or (attendance = '3_orang' and guest_count = 3)
  )
);

-- Perbarui constraint bila tabel sudah dibuat dengan skema lama ('3_orang' -> '2_orang').
do $$
declare
  constraint_row record;
begin
  for constraint_row in
    select conname
    from pg_constraint
    where conrelid = 'public.rsvps'::regclass
      and contype = 'c'
      and (
        conname in ('rsvps_attendance_check', 'rsvps_guest_count_matches')
        or pg_get_constraintdef(oid) like '%attendance%'
      )
  loop
    execute format('alter table public.rsvps drop constraint %I', constraint_row.conname);
  end loop;

  alter table public.rsvps
    add constraint rsvps_attendance_check
    check (attendance in ('tidak_datang', '1_orang', '2_orang', '3_orang'));

  alter table public.rsvps
    add constraint rsvps_guest_count_matches
    check (
      (attendance = 'tidak_datang' and guest_count = 0)
      or (attendance = '1_orang' and guest_count = 1)
      or (attendance = '2_orang' and guest_count = 2)
      or (attendance = '3_orang' and guest_count = 3)
    );
end $$;

create index if not exists rsvps_created_at_idx on public.rsvps (created_at desc);

alter table public.rsvps enable row level security;

-- Peran publik hanya boleh membaca kolom non-rahasia; tidak ada hak tulis.
revoke all on public.rsvps from anon, authenticated;
grant select (id, guest_name, attendance, guest_count, wish_message, is_visible, created_at)
  on public.rsvps to anon, authenticated;
grant all on public.rsvps to service_role;

-- Dibutuhkan agar event Realtime terkirim ke browser tamu.
drop policy if exists "Public read visible wishes" on public.rsvps;
create policy "Public read visible wishes" on public.rsvps
  for select to anon, authenticated
  using (is_visible = true and wish_message is not null);

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'rsvps'
  ) then
    alter publication supabase_realtime add table public.rsvps;
  end if;
end $$;

-- Catatan:
-- 1. Tidak ada policy insert/update/delete. Seluruh penulisan dilakukan API route
--    Next.js memakai service role, yang melewati RLS.
-- 2. edit_token_hash berisi SHA-256 dari token acak 32 byte. Token aslinya hanya
--    tersimpan di perangkat tamu, dan kolom ini tidak bisa dibaca peran publik.
