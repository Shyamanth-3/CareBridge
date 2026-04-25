import { CalendarCheck, FileText, Search, Settings } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import AppointmentCard from '../components/AppointmentCard';
import DashboardLayout from '../components/DashboardLayout';
import EmptyState from '../components/EmptyState';
import Loading from '../components/Loading';
import StatCard from '../components/StatCard';
import { useAuth } from '../contexts/AuthContext';
import { listAppointmentsForRole, updateAppointment } from '../lib/api';

const nav = [
  { to: '/patient', label: 'Dashboard', icon: CalendarCheck },
  { to: '/patient/doctors', label: 'Find Doctors', icon: Search },
  { to: '/patient/prescriptions', label: 'Prescriptions', icon: FileText },
  { to: '/profile', label: 'Profile', icon: Settings },
];

export default function PatientDashboard() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function load() {
    setLoading(true);
    try {
      setAppointments(await listAppointmentsForRole('patient', user.id));
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [user.id]);

  const grouped = useMemo(
    () => ({
      upcoming: appointments.filter((item) => ['booked', 'rescheduled'].includes(item.status)),
      completed: appointments.filter((item) => item.status === 'completed'),
      cancelled: appointments.filter((item) => item.status === 'cancelled'),
    }),
    [appointments],
  );

  async function cancelAppointment(appointment) {
    await updateAppointment(appointment.id, { status: 'cancelled' });
    await load();
  }

  async function rescheduleAppointment(appointment) {
    const nextDate = window.prompt('Enter new appointment date (YYYY-MM-DD)', appointment.appointment_date);
    const nextTime = window.prompt('Enter new appointment time (HH:MM)', appointment.appointment_time);
    if (!nextDate || !nextTime) return;
    await updateAppointment(appointment.id, { appointment_date: nextDate, appointment_time: nextTime, status: 'rescheduled' });
    await load();
  }

  return (
    <DashboardLayout title="Patient Dashboard" navItems={nav}>
      {loading ? (
        <Loading label="Loading appointments" />
      ) : (
        <div className="space-y-6">
          {error && <div className="rounded-lg bg-rose-50 p-4 text-sm text-rose-700">{error}</div>}
          <div className="grid gap-4 md:grid-cols-3">
            <StatCard label="Upcoming" value={grouped.upcoming.length} icon={CalendarCheck} />
            <StatCard label="Completed" value={grouped.completed.length} icon={FileText} />
            <StatCard label="Cancelled" value={grouped.cancelled.length} icon={CalendarCheck} />
          </div>

          <section className="panel p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Book a consultation</h2>
                <p className="text-sm text-slate-500">Search verified doctors and choose a suitable slot.</p>
              </div>
              <Link to="/patient/doctors" className="btn-primary">
                <Search size={16} />
                Find Doctors
              </Link>
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900">Upcoming appointments</h2>
            {grouped.upcoming.length ? (
              grouped.upcoming.map((appointment) => (
                <AppointmentCard
                  key={appointment.id}
                  appointment={appointment}
                  role="patient"
                  onCancel={cancelAppointment}
                  onReschedule={rescheduleAppointment}
                />
              ))
            ) : (
              <EmptyState title="No upcoming appointments" message="Book a doctor consultation to see it here." />
            )}
          </section>

          <section className="grid gap-5 lg:grid-cols-2">
            <div className="space-y-3">
              <h2 className="text-lg font-bold text-slate-900">Completed</h2>
              {grouped.completed.length ? grouped.completed.map((appointment) => <AppointmentCard key={appointment.id} appointment={appointment} role="patient" />) : <EmptyState title="No completed visits" message="Completed consultations will build your medical history." />}
            </div>
            <div className="space-y-3">
              <h2 className="text-lg font-bold text-slate-900">Cancelled</h2>
              {grouped.cancelled.length ? grouped.cancelled.map((appointment) => <AppointmentCard key={appointment.id} appointment={appointment} role="patient" />) : <EmptyState title="No cancellations" message="Cancelled appointments appear here for reference." />}
            </div>
          </section>
        </div>
      )}
    </DashboardLayout>
  );
}
