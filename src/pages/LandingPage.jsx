import { CalendarCheck, ClipboardPlus, ShieldCheck, Stethoscope, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Alert from '../components/Alert';

export default function LandingPage() {
  const { isConfigured, user, homePath } = useAuth();

  return (
    <main className="min-h-screen bg-white">
      <header className="border-b border-slate-100">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-brand-600 p-2 text-white">
              <Stethoscope size={24} />
            </div>
            <span className="text-xl font-bold text-slate-900">CareBridge Health</span>
          </div>
          <Link to={user ? homePath : '/auth'} className="btn-primary">
            {user ? 'Open Dashboard' : 'Login / Sign up'}
          </Link>
        </div>
      </header>

      <section className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:py-20">
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-brand-700">Online doctor appointment and prescription system</p>
          <h1 className="mt-4 text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl">
            Book consultations, manage doctors, and issue digital prescriptions.
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">
            A Supabase-powered academic prototype for patients, doctors, and administrators with secure role-based access and a complete consultation workflow.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/auth" className="btn-primary">
              Start demo
            </Link>
            <Link to="/patient/doctors" className="btn-secondary">
              Browse doctors
            </Link>
          </div>
          {!isConfigured && (
            <div className="mt-6">
              <Alert type="warning">Supabase credentials are not configured yet. Add `.env` values before using live authentication and database operations.</Alert>
            </div>
          )}
        </div>

        <div className="rounded-2xl bg-slate-900 p-6 shadow-soft">
          <div className="rounded-xl bg-white p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Today</p>
                <p className="text-xl font-bold text-slate-900">Clinic Activity</p>
              </div>
              <ShieldCheck className="text-brand-600" size={28} />
            </div>
            <div className="mt-6 grid gap-3">
              {[
                ['09:30 AM', 'Patient appointment booked', CalendarCheck],
                ['10:15 AM', 'Doctor profile approved', Users],
                ['11:00 AM', 'Prescription issued', ClipboardPlus],
              ].map(([time, text, Icon]) => (
                <div key={text} className="flex items-center gap-3 rounded-lg bg-slate-50 p-3">
                  <div className="rounded-lg bg-brand-50 p-2 text-brand-700">
                    <Icon size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{text}</p>
                    <p className="text-xs text-slate-500">{time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-slate-100 bg-slate-50 py-10">
        <div className="mx-auto grid max-w-7xl gap-4 px-4 sm:grid-cols-3 sm:px-6 lg:px-8">
          {[
            ['Patients', 'Search doctors, book appointments, view history and prescriptions.'],
            ['Doctors', 'Manage availability, review patients, and issue digital prescriptions.'],
            ['Admins', 'Approve doctors, oversee users, and track platform records.'],
          ].map(([title, body]) => (
            <div key={title} className="panel p-5">
              <h2 className="font-bold text-slate-900">{title}</h2>
              <p className="mt-2 text-sm text-slate-600">{body}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
