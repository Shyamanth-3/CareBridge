import { CalendarCheck, FileText, Search, Settings } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import Loading from '../components/Loading';
import { useAuth } from '../contexts/AuthContext';
import { createAppointment, getDoctorDetails } from '../lib/api';

const nav = [
  { to: '/patient', label: 'Dashboard', icon: CalendarCheck },
  { to: '/patient/doctors', label: 'Find Doctors', icon: Search },
  { to: '/patient/prescriptions', label: 'Prescriptions', icon: FileText },
  { to: '/profile', label: 'Profile', icon: Settings },
];

export default function BookAppointment() {
  const { doctorId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState(null);
  const [form, setForm] = useState({ appointment_date: '', appointment_time: '', reason: '', notes: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    getDoctorDetails(doctorId)
      .then(setDoctor)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [doctorId]);

  function update(name, value) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      await createAppointment({
        patient_id: user.id,
        doctor_id: doctorId,
        appointment_date: form.appointment_date,
        appointment_time: form.appointment_time,
        reason: form.reason,
        notes: form.notes,
        status: 'booked',
      });
      navigate('/patient');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <DashboardLayout title="Book Appointment" navItems={nav}>
      {loading ? (
        <Loading label="Loading doctor" />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
          <aside className="panel p-5">
            <h2 className="text-xl font-bold text-slate-900">Dr. {doctor?.profile?.full_name}</h2>
            <p className="mt-1 font-semibold text-brand-700">{doctor?.specialization}</p>
            <p className="mt-3 text-sm text-slate-600">{doctor?.bio || 'Doctor profile details will appear here.'}</p>
            <div className="mt-5 grid gap-3 text-sm">
              <div className="rounded-lg bg-slate-50 p-3">Experience: {doctor?.experience_years || 0}+ years</div>
              <div className="rounded-lg bg-slate-50 p-3">Fee: ₹{doctor?.consultation_fee || 500}</div>
              <div className="rounded-lg bg-slate-50 p-3">Location: {doctor?.location || doctor?.profile?.location || 'Online'}</div>
            </div>
            <div className="mt-5">
              <h3 className="font-semibold text-slate-900">Availability</h3>
              <div className="mt-2 space-y-2 text-sm text-slate-600">
                {(doctor?.availability ?? []).length ? (
                  doctor.availability.map((slot) => (
                    <div key={slot.id} className="rounded-lg border border-slate-200 p-2">
                      {slot.weekday}: {slot.start_time} - {slot.end_time}
                    </div>
                  ))
                ) : (
                  <p>No availability added yet. Choose a preferred demo date/time.</p>
                )}
              </div>
            </div>
          </aside>

          <form className="panel space-y-4 p-5" onSubmit={submit}>
            <h2 className="text-lg font-bold text-slate-900">Appointment details</h2>
            {error && <div className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</div>}
            <label className="block">
              <span className="text-sm font-semibold text-slate-700">Date</span>
              <input className="input mt-1" type="date" value={form.appointment_date} onChange={(event) => update('appointment_date', event.target.value)} required />
            </label>
            <label className="block">
              <span className="text-sm font-semibold text-slate-700">Time</span>
              <input className="input mt-1" type="time" value={form.appointment_time} onChange={(event) => update('appointment_time', event.target.value)} required />
            </label>
            <label className="block">
              <span className="text-sm font-semibold text-slate-700">Reason / symptoms</span>
              <textarea className="input mt-1 min-h-28" value={form.reason} onChange={(event) => update('reason', event.target.value)} required />
            </label>
            <label className="block">
              <span className="text-sm font-semibold text-slate-700">Notes</span>
              <textarea className="input mt-1 min-h-24" value={form.notes} onChange={(event) => update('notes', event.target.value)} />
            </label>
            <button className="btn-primary w-full" disabled={saving}>
              {saving ? 'Booking...' : 'Confirm appointment'}
            </button>
          </form>
        </div>
      )}
    </DashboardLayout>
  );
}
