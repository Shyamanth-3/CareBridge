create extension if not exists "pgcrypto";

do $$ begin
  create type public.user_role as enum ('patient', 'doctor', 'admin');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.account_status as enum ('active', 'inactive');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.doctor_verification_status as enum ('pending', 'approved', 'rejected');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.appointment_status as enum ('booked', 'completed', 'cancelled', 'rescheduled');
exception when duplicate_object then null;
end $$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null,
  role public.user_role not null default 'patient',
  phone text,
  location text,
  avatar_url text,
  status public.account_status not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.doctors (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  specialization text not null,
  qualification text,
  experience_years integer not null default 0 check (experience_years >= 0),
  consultation_fee numeric(10, 2) not null default 500 check (consultation_fee >= 0),
  location text,
  bio text,
  verification_status public.doctor_verification_status not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.doctor_availability (
  id uuid primary key default gen_random_uuid(),
  doctor_id uuid not null references public.doctors(id) on delete cascade,
  weekday text not null,
  start_time time not null,
  end_time time not null,
  slot_duration_minutes integer not null default 30 check (slot_duration_minutes between 10 and 240),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  constraint doctor_availability_valid_time check (start_time < end_time)
);

create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.profiles(id) on delete cascade,
  doctor_id uuid not null references public.doctors(id) on delete cascade,
  appointment_date date not null,
  appointment_time time not null,
  reason text not null,
  notes text,
  status public.appointment_status not null default 'booked',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint appointments_unique_slot unique (doctor_id, appointment_date, appointment_time)
);

create table if not exists public.prescriptions (
  id uuid primary key default gen_random_uuid(),
  appointment_id uuid not null unique references public.appointments(id) on delete cascade,
  patient_id uuid not null references public.profiles(id) on delete cascade,
  doctor_id uuid not null references public.doctors(id) on delete cascade,
  diagnosis text not null,
  medicines jsonb not null default '[]'::jsonb,
  advice text,
  follow_up_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null default auth.uid(),
  action text not null,
  description text,
  created_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists doctors_set_updated_at on public.doctors;
create trigger doctors_set_updated_at before update on public.doctors
for each row execute function public.set_updated_at();

drop trigger if exists appointments_set_updated_at on public.appointments;
create trigger appointments_set_updated_at before update on public.appointments
for each row execute function public.set_updated_at();

drop trigger if exists prescriptions_set_updated_at on public.prescriptions;
create trigger prescriptions_set_updated_at before update on public.prescriptions
for each row execute function public.set_updated_at();

create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
      and role = 'admin'
      and status = 'active'
  );
$$;

create or replace function public.owns_doctor(doctor_uuid uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.doctors
    where id = doctor_uuid
      and user_id = auth.uid()
  );
$$;

alter table public.profiles enable row level security;
alter table public.doctors enable row level security;
alter table public.doctor_availability enable row level security;
alter table public.appointments enable row level security;
alter table public.prescriptions enable row level security;
alter table public.activity_logs enable row level security;

drop policy if exists "profiles_select_own_admin_approved_doctors" on public.profiles;
create policy "profiles_select_own_admin_approved_doctors"
on public.profiles for select
using (
  id = auth.uid()
  or public.is_admin()
  or exists (
    select 1 from public.doctors
    where doctors.user_id = profiles.id
      and doctors.verification_status = 'approved'
  )
);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
on public.profiles for insert
with check (id = auth.uid());

drop policy if exists "profiles_update_own_or_admin" on public.profiles;
create policy "profiles_update_own_or_admin"
on public.profiles for update
using (id = auth.uid() or public.is_admin())
with check (id = auth.uid() or public.is_admin());

drop policy if exists "doctors_select_approved_own_admin" on public.doctors;
create policy "doctors_select_approved_own_admin"
on public.doctors for select
using (verification_status = 'approved' or user_id = auth.uid() or public.is_admin());

drop policy if exists "doctors_insert_own" on public.doctors;
create policy "doctors_insert_own"
on public.doctors for insert
with check (user_id = auth.uid());

drop policy if exists "doctors_update_own_or_admin" on public.doctors;
create policy "doctors_update_own_or_admin"
on public.doctors for update
using (user_id = auth.uid() or public.is_admin())
with check (user_id = auth.uid() or public.is_admin());

drop policy if exists "availability_select_public_approved" on public.doctor_availability;
create policy "availability_select_public_approved"
on public.doctor_availability for select
using (
  exists (
    select 1 from public.doctors
    where doctors.id = doctor_availability.doctor_id
      and (doctors.verification_status = 'approved' or doctors.user_id = auth.uid() or public.is_admin())
  )
);

drop policy if exists "availability_manage_own_doctor" on public.doctor_availability;
create policy "availability_manage_own_doctor"
on public.doctor_availability for all
using (public.owns_doctor(doctor_id) or public.is_admin())
with check (public.owns_doctor(doctor_id) or public.is_admin());

drop policy if exists "appointments_select_related" on public.appointments;
create policy "appointments_select_related"
on public.appointments for select
using (patient_id = auth.uid() or public.owns_doctor(doctor_id) or public.is_admin());

drop policy if exists "appointments_insert_patient" on public.appointments;
create policy "appointments_insert_patient"
on public.appointments for insert
with check (
  patient_id = auth.uid()
  and exists (
    select 1 from public.doctors
    where doctors.id = appointments.doctor_id
      and doctors.verification_status = 'approved'
  )
);

drop policy if exists "appointments_update_related" on public.appointments;
create policy "appointments_update_related"
on public.appointments for update
using (patient_id = auth.uid() or public.owns_doctor(doctor_id) or public.is_admin())
with check (patient_id = auth.uid() or public.owns_doctor(doctor_id) or public.is_admin());

drop policy if exists "prescriptions_select_related" on public.prescriptions;
create policy "prescriptions_select_related"
on public.prescriptions for select
using (patient_id = auth.uid() or public.owns_doctor(doctor_id) or public.is_admin());

drop policy if exists "prescriptions_insert_doctor" on public.prescriptions;
create policy "prescriptions_insert_doctor"
on public.prescriptions for insert
with check (
  public.owns_doctor(doctor_id)
  and exists (
    select 1 from public.appointments
    where appointments.id = prescriptions.appointment_id
      and appointments.patient_id = prescriptions.patient_id
      and appointments.doctor_id = prescriptions.doctor_id
  )
);

drop policy if exists "prescriptions_update_doctor_or_admin" on public.prescriptions;
create policy "prescriptions_update_doctor_or_admin"
on public.prescriptions for update
using (public.owns_doctor(doctor_id) or public.is_admin())
with check (public.owns_doctor(doctor_id) or public.is_admin());

drop policy if exists "logs_select_admin" on public.activity_logs;
create policy "logs_select_admin"
on public.activity_logs for select
using (public.is_admin());

drop policy if exists "logs_insert_authenticated" on public.activity_logs;
create policy "logs_insert_authenticated"
on public.activity_logs for insert
with check (auth.uid() is not null);

create index if not exists idx_profiles_role on public.profiles(role);
create index if not exists idx_doctors_status on public.doctors(verification_status);
create index if not exists idx_appointments_patient on public.appointments(patient_id);
create index if not exists idx_appointments_doctor on public.appointments(doctor_id);
create index if not exists idx_prescriptions_patient on public.prescriptions(patient_id);
create index if not exists idx_prescriptions_doctor on public.prescriptions(doctor_id);
