import { CalendarCheck, FileText, Search, Settings } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import Loading from '../components/Loading';
import PrescriptionCard from '../components/PrescriptionCard';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../contexts/AuthContext';
import { getAppointment, savePrescription } from '../lib/api';

function navFor(role) {
  if (role === 'doctor') {
    return [
      { to: '/doctor', label: 'Dashboard', icon: CalendarCheck },
      { to: '/doctor/prescriptions', label: 'Prescriptions', icon: FileText },
      { to: '/profile', label: 'Profile', icon: Settings },
    ];
  }
  return [
    { to: '/patient', label: 'Dashboard', icon: CalendarCheck },
    { to: '/patient/doctors', label: 'Find Doctors', icon: Search },
    { to: '/patient/prescriptions', label: 'Prescriptions', icon: FileText },
    { to: '/profile', label: 'Profile', icon: Settings },
  ];
}

export default function AppointmentDetails() {
  const { appointmentId } = useParams();
  const { profile } = useAuth();
  const [appointment, setAppointment] = useState(null);
  const [form, setForm] = useState({
    diagnosis: '',
    advice: '',
    follow_up_date: '',
    medicinesText: 'Paracetamol | 500mg twice daily | 3 days',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function load() {
    setLoading(true);
    try {
      setAppointment(await getAppointment(appointmentId));
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [appointmentId]);

  function update(name, value) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  function parseMedicines() {
    return form.medicinesText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [name, dosage, duration] = line.split('|').map((part) => part?.trim());
        return { name, dosage, duration };
      });
  }

  async function submitPrescription(event) {
    event.preventDefault();
    setSaving(true);
    try {
      await savePrescription({
        appointment_id: appointment.id,
        patient_id: appointment.patient_id,
        doctor_id: appointment.doctor_id,
        diagnosis: form.diagnosis,
        advice: form.advice,
        follow_up_date: form.follow_up_date || null,
        medicines: parseMedicines(),
      });
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <DashboardLayout title="Appointment Details" navItems={navFor(profile.role)}>
      {loading ? (
        <Loading label="Loading appointment" />
      ) : (
        <div className="space-y-6">
          {error && <div className="rounded-lg bg-rose-50 p-4 text-sm text-rose-700">{error}</div>}
          <section className="panel p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-bold text-slate-900">{appointment.reason || 'Consultation'}</h2>
                  <StatusBadge value={appointment.status} />
                </div>
                <p className="mt-2 text-sm text-slate-500">
                  {appointment.appointment_date} at {appointment.appointment_time}
                </p>
              </div>
            </div>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <div className="rounded-lg bg-slate-50 p-4">
                <p className="text-sm font-semibold text-slate-500">Patient</p>
                <p className="mt-1 font-bold text-slate-900">{appointment.patient?.full_name}</p>
                <p className="text-sm text-slate-600">{appointment.patient?.email}</p>
                <p className="text-sm text-slate-600">{appointment.patient?.phone}</p>
              </div>
              <div className="rounded-lg bg-slate-50 p-4">
                <p className="text-sm font-semibold text-slate-500">Doctor</p>
                <p className="mt-1 font-bold text-slate-900">Dr. {appointment.doctor?.profile?.full_name}</p>
                <p className="text-sm text-slate-600">{appointment.doctor?.specialization}</p>
                <p className="text-sm text-slate-600">{appointment.doctor?.profile?.email}</p>
              </div>
            </div>
            {appointment.notes && <p className="mt-4 text-sm text-slate-600">{appointment.notes}</p>}
          </section>

          {appointment.prescription?.[0] ? (
            <PrescriptionCard prescription={appointment.prescription[0]} />
          ) : profile.role === 'doctor' ? (
            <form className="panel space-y-4 p-5" onSubmit={submitPrescription}>
              <h2 className="text-lg font-bold text-slate-900">Issue digital prescription</h2>
              <label className="block">
                <span className="text-sm font-semibold text-slate-700">Diagnosis</span>
                <input className="input mt-1" value={form.diagnosis} onChange={(event) => update('diagnosis', event.target.value)} required />
              </label>
              <label className="block">
                <span className="text-sm font-semibold text-slate-700">Medicines</span>
                <textarea className="input mt-1 min-h-28" value={form.medicinesText} onChange={(event) => update('medicinesText', event.target.value)} />
                <p className="mt-1 text-xs text-slate-500">One medicine per line: Name | dosage | duration</p>
              </label>
              <label className="block">
                <span className="text-sm font-semibold text-slate-700">Advice</span>
                <textarea className="input mt-1 min-h-24" value={form.advice} onChange={(event) => update('advice', event.target.value)} />
              </label>
              <label className="block">
                <span className="text-sm font-semibold text-slate-700">Follow-up date</span>
                <input className="input mt-1" type="date" value={form.follow_up_date} onChange={(event) => update('follow_up_date', event.target.value)} />
              </label>
              <button className="btn-primary" disabled={saving}>
                {saving ? 'Issuing...' : 'Issue prescription'}
              </button>
            </form>
          ) : (
            <div className="panel p-5 text-sm text-slate-600">No prescription has been issued for this appointment yet.</div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
