import { CalendarCheck, Clock, FileText, Settings, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import AppointmentCard from '../components/AppointmentCard';
import DashboardLayout from '../components/DashboardLayout';
import EmptyState from '../components/EmptyState';
import Loading from '../components/Loading';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../contexts/AuthContext';
import { getDoctorByUser, listAppointmentsForRole, listAvailability, replaceAvailability } from '../lib/api';
import { weekdays } from '../lib/constants';

const nav = [
  { to: '/doctor', label: 'Dashboard', icon: CalendarCheck },
  { to: '/doctor/prescriptions', label: 'Prescriptions', icon: FileText },
  { to: '/profile', label: 'Profile', icon: Settings },
];

export default function DoctorDashboard() {
  const { user } = useAuth();
  const [doctor, setDoctor] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [availability, setAvailability] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  async function load() {
    setLoading(true);
    const doctorRecord = await getDoctorByUser(user.id);
    setDoctor(doctorRecord);
    setAppointments(await listAppointmentsForRole('doctor', user.id));
    setAvailability(doctorRecord ? await listAvailability(doctorRecord.id) : []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, [user.id]);

  function updateAvailability(index, name, value) {
    setAvailability((current) => current.map((row, rowIndex) => (rowIndex === index ? { ...row, [name]: value } : row)));
  }

  function addAvailability() {
    setAvailability((current) => [
      ...current,
      { weekday: 'Monday', start_time: '09:00', end_time: '17:00', slot_duration_minutes: 30, is_active: true },
    ]);
  }

  async function saveAvailability() {
    if (!doctor) return;
    setSaving(true);
    await replaceAvailability(
      doctor.id,
      availability.map(({ id, created_at, ...row }) => row),
    );
    setMessage('Availability saved.');
    await load();
    setSaving(false);
  }

  const booked = appointments.filter((item) => item.status === 'booked' || item.status === 'rescheduled');
  const completed = appointments.filter((item) => item.status === 'completed');

  return (
    <DashboardLayout title="Doctor Dashboard" navItems={nav}>
      {loading ? (
        <Loading label="Loading doctor portal" />
      ) : (
        <div className="space-y-6">
          {doctor?.verification_status !== 'approved' && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
              Your doctor profile is currently <StatusBadge value={doctor?.verification_status || 'pending'} />. Patients can book you after admin approval.
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-3">
            <StatCard label="Booked" value={booked.length} icon={CalendarCheck} />
            <StatCard label="Completed" value={completed.length} icon={FileText} />
            <StatCard label="Patients" value={new Set(appointments.map((item) => item.patient_id)).size} icon={Users} />
          </div>

          <section className="panel p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Working hours</h2>
                <p className="text-sm text-slate-500">Set weekly availability for patient booking.</p>
              </div>
              <button className="btn-secondary" onClick={addAvailability}>
                <Clock size={16} />
                Add slot
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {availability.map((row, index) => (
                <div key={row.id ?? index} className="grid gap-3 md:grid-cols-[1fr_1fr_1fr_1fr]">
                  <select className="input" value={row.weekday} onChange={(event) => updateAvailability(index, 'weekday', event.target.value)}>
                    {weekdays.map((day) => (
                      <option key={day}>{day}</option>
                    ))}
                  </select>
                  <input className="input" type="time" value={row.start_time?.slice(0, 5)} onChange={(event) => updateAvailability(index, 'start_time', event.target.value)} />
                  <input className="input" type="time" value={row.end_time?.slice(0, 5)} onChange={(event) => updateAvailability(index, 'end_time', event.target.value)} />
                  <input className="input" type="number" min="10" value={row.slot_duration_minutes} onChange={(event) => updateAvailability(index, 'slot_duration_minutes', Number(event.target.value))} />
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-center gap-3">
              <button className="btn-primary" onClick={saveAvailability} disabled={saving || !doctor}>
                {saving ? 'Saving...' : 'Save availability'}
              </button>
              {message && <p className="text-sm font-medium text-emerald-700">{message}</p>}
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900">Booked appointments</h2>
            {booked.length ? booked.map((appointment) => <AppointmentCard key={appointment.id} appointment={appointment} role="doctor" />) : <EmptyState title="No booked appointments" message="Patient bookings will appear here." />}
          </section>
        </div>
      )}
    </DashboardLayout>
  );
}
