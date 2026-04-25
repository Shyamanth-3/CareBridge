# Online Doctor Appointment & Prescription System

A demo-ready React, Tailwind CSS, and Supabase prototype for the academic healthcare workflow described in the reference document.

## Features

- Patient signup/login, profile management, doctor search, appointment booking, cancellation/rescheduling, consultation history, and prescriptions.
- Doctor signup/login, profile completion, availability management, booked appointment view, patient details, and digital prescription issuing.
- Admin dashboard for user oversight, doctor approval/rejection, account activation/deactivation, appointment records, prescription records, and activity logs.
- Supabase Auth, PostgreSQL tables, and Row Level Security policies.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create a Supabase project.

3. In Supabase SQL Editor, run:

```sql
-- Paste and execute supabase/schema.sql
```

4. Copy `.env.example` to `.env` and fill in your Supabase values:

```bash
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

5. Start the app:

```bash
npm run dev
```

## Demo Flow

1. Sign up as an admin.
2. Sign up as a doctor and complete the doctor profile.
3. Login as admin and approve the doctor.
4. Login as doctor and add availability.
5. Sign up as a patient and complete the patient profile.
6. Search doctors, choose the approved doctor, and book an appointment.
7. Login as doctor, open the booked appointment, and issue a prescription.
8. Login as patient and view or print the prescription.
9. Login as admin to view users, doctor approval status, appointments, prescriptions, and logs.

## Important Supabase Notes

- Real users must be created through Supabase Auth from the app.
- Doctor records created during signup start as `pending`; patients only see `approved` doctors.
- Admin access is controlled by the `profiles.role = 'admin'` row. For a classroom demo, the app allows admin signup directly. For production, restrict admin creation to a trusted server-side process.
- RLS policies enforce that patients can access their own appointments and prescriptions, doctors can access records linked to their doctor profile, and admins can oversee the platform.

## Project Structure

```text
src/
  components/      Reusable UI components
  contexts/        Auth/session provider
  lib/             Supabase client, constants, data helpers
  pages/           Route-level pages for each role
supabase/
  schema.sql       Tables, indexes, triggers, and RLS policies
```

## Scripts

```bash
npm run dev      # Start local development server
npm run build    # Production build
npm run preview  # Preview production build
```
