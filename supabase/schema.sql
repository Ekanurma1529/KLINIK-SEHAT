-- Jalankan seluruh file ini di Supabase > SQL Editor.

create extension if not exists pgcrypto;

create sequence if not exists medical_record_seq start 1;

create or replace function public.generate_medical_record_no()
returns text
language sql
as $$
  select 'RM-' || to_char(current_date, 'YYYY') || '-' || lpad(nextval('medical_record_seq')::text, 5, '0');
$$;

create table if not exists public.patients (
  id uuid primary key default gen_random_uuid(),
  medical_record_no text unique not null default public.generate_medical_record_no(),
  name text not null,
  nik text,
  birth_date date,
  gender text not null check (gender in ('L','P')),
  phone text,
  address text,
  created_by uuid not null default auth.uid() references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.doctors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  specialization text not null,
  phone text,
  schedule_text text,
  created_by uuid not null default auth.uid() references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.patients(id) on delete restrict,
  doctor_id uuid not null references public.doctors(id) on delete restrict,
  appointment_date date not null,
  appointment_time time not null,
  complaint text,
  status text not null default 'terjadwal' check (status in ('terjadwal','hadir','selesai','batal')),
  created_by uuid not null default auth.uid() references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists patients_updated_at on public.patients;
create trigger patients_updated_at before update on public.patients for each row execute function public.set_updated_at();
drop trigger if exists doctors_updated_at on public.doctors;
create trigger doctors_updated_at before update on public.doctors for each row execute function public.set_updated_at();
drop trigger if exists appointments_updated_at on public.appointments;
create trigger appointments_updated_at before update on public.appointments for each row execute function public.set_updated_at();

alter table public.patients enable row level security;
alter table public.doctors enable row level security;
alter table public.appointments enable row level security;

-- Untuk proyek UAS: seluruh user yang sudah login dapat mengelola data klinik.
create policy "authenticated_manage_patients" on public.patients for all to authenticated using (true) with check (true);
create policy "authenticated_manage_doctors" on public.doctors for all to authenticated using (true) with check (true);
create policy "authenticated_manage_appointments" on public.appointments for all to authenticated using (true) with check (true);

create index if not exists appointments_date_idx on public.appointments(appointment_date);
create index if not exists appointments_patient_idx on public.appointments(patient_id);
create index if not exists appointments_doctor_idx on public.appointments(doctor_id);
