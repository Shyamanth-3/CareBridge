import { Activity, CalendarCheck, FileText, ShieldCheck, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import Loading from '../components/Loading';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import { adminSummary, setDoctorVerification, setUserStatus } from '../lib/api';

const nav = [
  { to: '/admin', label: 'Admin', icon: ShieldCheck },
  { to: '/profile', label: 'Profile', icon: Users },
];

export default function AdminDashboard() {
  const [data, setData] = useState({ profiles: [], doctors: [], appointments: [], prescriptions: [], logs: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function load() {
    setLoading(true);
    try {
      setData(await adminSummary());
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function verifyDoctor(id, status) {
    await setDoctorVerification(id, status);
    await load();
  }

  async function toggleUser(profile) {
    await setUserStatus(profile.id, profile.status === 'inactive' ? 'active' : 'inactive');
    await load();
  }

  return (
    <DashboardLayout title="Admin Dashboard" navItems={nav}>
      {loading ? (
        <Loading label="Loading admin data" />
      ) : (
        <div className="space-y-6">
          {error && <div className="rounded-lg bg-rose-50 p-4 text-sm text-rose-700">{error}</div>}
          <div className="grid gap-4 md:grid-cols-4">
            <StatCard label="Users" value={data.profiles.length} icon={Users} />
            <StatCard label="Doctors" value={data.doctors.length} icon={ShieldCheck} />
            <StatCard label="Appointments" value={data.appointments.length} icon={CalendarCheck} />
            <StatCard label="Prescriptions" value={data.prescriptions.length} icon={FileText} />
          </div>

          <section className="panel overflow-hidden">
            <div className="border-b border-slate-200 p-5">
              <h2 className="text-lg font-bold text-slate-900">Doctor approvals</h2>
              <p className="text-sm text-slate-500">Approve or reject doctor registrations.</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Doctor</th>
                    <th className="px-4 py-3">Specialization</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.doctors.map((doctor) => (
                    <tr key={doctor.id}>
                      <td className="px-4 py-3 font-semibold text-slate-900">Dr. {doctor.profile?.full_name || doctor.user_id}</td>
                      <td className="px-4 py-3">{doctor.specialization}</td>
                      <td className="px-4 py-3">
                        <StatusBadge value={doctor.verification_status} />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          <button className="btn-secondary" onClick={() => verifyDoctor(doctor.id, 'approved')}>
                            Approve
                          </button>
                          <button className="btn-secondary text-rose-700" onClick={() => verifyDoctor(doctor.id, 'rejected')}>
                            Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="panel overflow-hidden">
            <div className="border-b border-slate-200 p-5">
              <h2 className="text-lg font-bold text-slate-900">Users</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.profiles.map((item) => (
                    <tr key={item.id}>
                      <td className="px-4 py-3 font-semibold text-slate-900">{item.full_name}</td>
                      <td className="px-4 py-3">{item.email}</td>
                      <td className="px-4 py-3">
                        <StatusBadge value={item.role} />
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge value={item.status || 'active'} />
                      </td>
                      <td className="px-4 py-3">
                        <button className="btn-secondary" onClick={() => toggleUser(item)}>
                          {item.status === 'inactive' ? 'Activate' : 'Deactivate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="grid gap-5 lg:grid-cols-2">
            <div className="panel overflow-hidden">
              <div className="border-b border-slate-200 p-5">
                <h2 className="text-lg font-bold text-slate-900">Appointment records</h2>
              </div>
              <div className="max-h-96 overflow-auto divide-y divide-slate-100">
                {data.appointments.map((item) => (
                  <div key={item.id} className="p-4 text-sm">
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-semibold text-slate-900">{item.reason || 'Consultation'}</p>
                      <StatusBadge value={item.status} />
                    </div>
                    <p className="mt-1 text-slate-500">
                      {item.appointment_date} {item.appointment_time}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="panel overflow-hidden">
              <div className="flex items-center gap-2 border-b border-slate-200 p-5">
                <Activity size={18} />
                <h2 className="text-lg font-bold text-slate-900">Activity logs</h2>
              </div>
              <div className="max-h-96 overflow-auto divide-y divide-slate-100">
                {data.logs.map((log) => (
                  <div key={log.id} className="p-4 text-sm">
                    <p className="font-semibold text-slate-900">{log.action}</p>
                    <p className="text-slate-500">{log.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      )}
    </DashboardLayout>
  );
}
