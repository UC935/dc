-- RuangBelajar initial schema. Apply once to a new Supabase project.
create extension if not exists pgcrypto;

create type public.app_role as enum ('admin', 'student', 'teacher', 'employee');
create type public.member_status as enum ('aktif', 'nonaktif');
create type public.attendance_status as enum ('hadir', 'izin', 'sakit', 'alpa');
create type public.owner_type as enum ('student', 'teacher', 'employee');
create type public.card_status as enum ('aktif', 'diblokir');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nama text not null default '',
  email text not null unique,
  role public.app_role not null default 'student',
  avatar_url text,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, nama, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'nama', split_part(new.email, '@', 1)),
    new.email,
    'student'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create table public.students (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid unique references public.profiles(id) on delete set null,
  nama text not null,
  nis text not null unique,
  jenjang text not null,
  wali_murid text not null,
  no_hp text not null,
  status public.member_status not null default 'aktif',
  rfid_uid text unique,
  created_at timestamptz not null default now()
);

create table public.teachers (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid unique references public.profiles(id) on delete set null,
  nama text not null,
  nip text not null unique,
  mata_pelajaran text not null,
  no_hp text not null,
  status public.member_status not null default 'aktif',
  rfid_uid text unique,
  created_at timestamptz not null default now()
);

create table public.employees (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid unique references public.profiles(id) on delete set null,
  nama text not null,
  nip text not null unique,
  jabatan text not null,
  no_hp text not null,
  status public.member_status not null default 'aktif',
  rfid_uid text unique,
  created_at timestamptz not null default now()
);

create table public.schedules (
  id uuid primary key default gen_random_uuid(),
  hari text not null check (hari in ('Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu')),
  jam_mulai time not null,
  jam_selesai time not null,
  mata_pelajaran text not null,
  teacher_id uuid not null references public.teachers(id) on delete restrict,
  ruang text not null,
  jenjang text not null,
  created_at timestamptz not null default now(),
  constraint schedule_time_order check (jam_selesai > jam_mulai)
);

create table public.attendance (
  id uuid primary key default gen_random_uuid(),
  rfid_uid text not null,
  owner_id uuid not null,
  owner_type public.owner_type not null,
  waktu timestamptz not null default now(),
  status public.attendance_status not null default 'hadir',
  created_at timestamptz not null default now()
);

create table public.rfid_cards (
  id uuid primary key default gen_random_uuid(),
  uid text not null unique,
  owner_id uuid not null,
  owner_type public.owner_type not null,
  status public.card_status not null default 'aktif',
  created_at timestamptz not null default now()
);

create index attendance_waktu_idx on public.attendance (waktu desc);
create index attendance_owner_idx on public.attendance (owner_type, owner_id, waktu desc);
create index schedules_teacher_idx on public.schedules (teacher_id, hari);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

create or replace function public.lookup_rfid_owner(p_uid text)
returns table (owner_id uuid, owner_type public.owner_type, owner_name text, uid text)
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() and not exists (
    select 1 from public.employees e where e.profile_id = (select auth.uid())
  ) then
    raise exception 'Akses tidak diizinkan untuk mencari kartu RFID.';
  end if;

  return query
    select c.owner_id, c.owner_type, member_record.nama, c.uid
    from public.rfid_cards c
    join lateral (
      select s.nama from public.students s where c.owner_type = 'student' and s.id = c.owner_id
      union all
      select t.nama from public.teachers t where c.owner_type = 'teacher' and t.id = c.owner_id
      union all
      select e.nama from public.employees e where c.owner_type = 'employee' and e.id = c.owner_id
    ) member_record on true
    where c.uid = p_uid and c.status = 'aktif'
    limit 1;
end;
$$;

grant execute on function public.lookup_rfid_owner(text) to authenticated;

create or replace function public.list_rfid_owners()
returns table (owner_id uuid, owner_type public.owner_type, owner_name text)
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() and not exists (
    select 1 from public.employees e where e.profile_id = (select auth.uid())
  ) then
    raise exception 'Akses tidak diizinkan untuk mengelola kartu RFID.';
  end if;

  return query
    select s.id, 'student'::public.owner_type, s.nama from public.students s where s.status = 'aktif'
    union all
    select t.id, 'teacher'::public.owner_type, t.nama from public.teachers t where t.status = 'aktif'
    union all
    select e.id, 'employee'::public.owner_type, e.nama from public.employees e where e.status = 'aktif'
    order by 3;
end;
$$;

grant execute on function public.list_rfid_owners() to authenticated;

create or replace function public.attendance_report(
  p_from timestamptz default null,
  p_to timestamptz default null,
  p_status public.attendance_status default null,
  p_jenjang text default null
)
returns table (
  id uuid,
  rfid_uid text,
  owner_id uuid,
  owner_type public.owner_type,
  waktu timestamptz,
  status public.attendance_status,
  created_at timestamptz,
  owner_name text,
  jenjang text
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  requester_role public.app_role;
begin
  select p.role into requester_role
  from public.profiles p
  where p.id = (select auth.uid());

  if requester_role is null or requester_role not in ('admin', 'teacher', 'employee') then
    raise exception 'Akses tidak diizinkan untuk melihat laporan absensi.';
  end if;

  return query
    select a.id, a.rfid_uid, a.owner_id, a.owner_type, a.waktu, a.status, a.created_at,
      coalesce(s.nama, t.nama, e.nama), s.jenjang
    from public.attendance a
    left join public.students s on a.owner_type = 'student' and s.id = a.owner_id
    left join public.teachers t on a.owner_type = 'teacher' and t.id = a.owner_id
    left join public.employees e on a.owner_type = 'employee' and e.id = a.owner_id
    where (p_from is null or a.waktu >= p_from)
      and (p_to is null or a.waktu <= p_to)
      and (p_status is null or a.status = p_status)
      and (p_jenjang is null or s.jenjang = p_jenjang)
      and (
        requester_role in ('admin', 'employee')
        or (
          requester_role = 'teacher'
          and (
            (a.owner_type = 'teacher' and t.profile_id = (select auth.uid()))
            or (
              a.owner_type = 'student'
              and exists (
                select 1 from public.schedules sc
                join public.teachers assigned on assigned.id = sc.teacher_id
                where sc.jenjang = s.jenjang
                  and assigned.profile_id = (select auth.uid())
              )
            )
          )
        )
      )
    order by a.waktu desc
    limit 1000;
end;
$$;

grant execute on function public.attendance_report(timestamptz, timestamptz, public.attendance_status, text) to authenticated;

alter table public.profiles enable row level security;
alter table public.students enable row level security;
alter table public.teachers enable row level security;
alter table public.employees enable row level security;
alter table public.schedules enable row level security;
alter table public.attendance enable row level security;
alter table public.rfid_cards enable row level security;

create policy "profiles_admin_all" on public.profiles for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "profiles_read_self" on public.profiles for select to authenticated
  using (id = (select auth.uid()));
create policy "profiles_update_self" on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create or replace function public.prevent_profile_privilege_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.id = (select auth.uid()) and not public.is_admin()
    and (new.role is distinct from old.role
      or new.email is distinct from old.email
      or new.id is distinct from old.id
      or new.created_at is distinct from old.created_at) then
    raise exception 'Perubahan peran dan identitas profil hanya dapat dilakukan administrator.';
  end if;
  return new;
end;
$$;

create trigger protect_profile_privilege_fields
  before update on public.profiles
  for each row execute procedure public.prevent_profile_privilege_change();

create policy "students_admin_all" on public.students for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "students_read_self" on public.students for select to authenticated
  using (profile_id = (select auth.uid()));
create policy "teachers_admin_all" on public.teachers for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "teachers_read_self" on public.teachers for select to authenticated
  using (profile_id = (select auth.uid()));
create policy "employees_admin_all" on public.employees for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "employees_read_self" on public.employees for select to authenticated
  using (profile_id = (select auth.uid()));

create policy "schedules_admin_all" on public.schedules for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "schedules_read_by_role" on public.schedules for select to authenticated
  using (
    exists (select 1 from public.teachers t where t.id = teacher_id and t.profile_id = (select auth.uid()))
    or exists (
      select 1 from public.students s
      where s.profile_id = (select auth.uid()) and s.jenjang = schedules.jenjang
    )
    or exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'employee')
  );

create policy "attendance_admin_all" on public.attendance for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "attendance_insert_employee" on public.attendance for insert to authenticated
  with check (
    exists (select 1 from public.employees e where e.profile_id = (select auth.uid()))
    and exists (
      select 1 from public.rfid_cards c
      where c.uid = attendance.rfid_uid and c.owner_id = attendance.owner_id
        and c.owner_type = attendance.owner_type and c.status = 'aktif'
    )
  );
create policy "attendance_read_self" on public.attendance for select to authenticated
  using (
    (owner_type = 'student' and exists (select 1 from public.students s where s.id = owner_id and s.profile_id = (select auth.uid())))
    or (owner_type = 'teacher' and exists (select 1 from public.teachers t where t.id = owner_id and t.profile_id = (select auth.uid())))
    or (owner_type = 'employee' and exists (select 1 from public.employees e where e.id = owner_id and e.profile_id = (select auth.uid())))
    or (
      exists (select 1 from public.teachers t where t.profile_id = (select auth.uid()))
      and exists (
        select 1 from public.students s
        join public.schedules sc on sc.jenjang = s.jenjang
        join public.teachers t on t.id = sc.teacher_id
        where s.id = owner_id and t.profile_id = (select auth.uid())
      )
    )
    or exists (select 1 from public.employees e where e.profile_id = (select auth.uid()))
  );

create policy "rfid_admin_all" on public.rfid_cards for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "rfid_read_self" on public.rfid_cards for select to authenticated
  using (
    (owner_type = 'student' and exists (select 1 from public.students s where s.id = owner_id and s.profile_id = (select auth.uid())))
    or (owner_type = 'teacher' and exists (select 1 from public.teachers t where t.id = owner_id and t.profile_id = (select auth.uid())))
    or (owner_type = 'employee' and exists (select 1 from public.employees e where e.id = owner_id and e.profile_id = (select auth.uid())))
  );
create policy "rfid_insert_employee" on public.rfid_cards for insert to authenticated
  with check (exists (select 1 from public.employees e where e.profile_id = (select auth.uid())));
create policy "rfid_read_employee" on public.rfid_cards for select to authenticated
  using (exists (select 1 from public.employees e where e.profile_id = (select auth.uid())));
create policy "rfid_update_employee" on public.rfid_cards for update to authenticated
  using (exists (select 1 from public.employees e where e.profile_id = (select auth.uid())))
  with check (exists (select 1 from public.employees e where e.profile_id = (select auth.uid())));

-- Demo accounts and sample member/schedule rows are intentionally omitted.
-- Create users in Supabase Auth first, then assign each profile.role through the Supabase SQL Editor.
