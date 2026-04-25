import { CalendarCheck, FileText, Search, Settings } from 'lucide-react';
import { useEffect, useState } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import DoctorCard from '../components/DoctorCard';
import EmptyState from '../components/EmptyState';
import Loading from '../components/Loading';
import { listApprovedDoctors } from '../lib/api';
import { specializations } from '../lib/constants';

const nav = [
  { to: '/patient', label: 'Dashboard', icon: CalendarCheck },
  { to: '/patient/doctors', label: 'Find Doctors', icon: Search },
  { to: '/patient/prescriptions', label: 'Prescriptions', icon: FileText },
  { to: '/profile', label: 'Profile', icon: Settings },
];

export default function DoctorSearch() {
  const [filters, setFilters] = useState({ name: '', specialization: '', location: '' });
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function load() {
    setLoading(true);
    try {
      setDoctors(await listApprovedDoctors(filters));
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

  function update(name, value) {
    setFilters((current) => ({ ...current, [name]: value }));
  }

  return (
    <DashboardLayout title="Find Doctors" navItems={nav}>
      <div className="space-y-6">
        <form
          className="panel grid gap-4 p-5 md:grid-cols-[1fr_1fr_1fr_auto]"
          onSubmit={(event) => {
            event.preventDefault();
            load();
          }}
        >
          <input className="input" placeholder="Doctor name" value={filters.name} onChange={(event) => update('name', event.target.value)} />
          <select className="input" value={filters.specialization} onChange={(event) => update('specialization', event.target.value)}>
            <option value="">All specializations</option>
            {specializations.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
          <input className="input" placeholder="Location" value={filters.location} onChange={(event) => update('location', event.target.value)} />
          <button className="btn-primary">
            <Search size={16} />
            Search
          </button>
        </form>

        {error && <div className="rounded-lg bg-rose-50 p-4 text-sm text-rose-700">{error}</div>}
        {loading ? (
          <Loading label="Loading doctors" />
        ) : doctors.length ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {doctors.map((doctor) => (
              <DoctorCard key={doctor.id} doctor={doctor} />
            ))}
          </div>
        ) : (
          <EmptyState title="No doctors found" message="Try changing specialization, name, or location filters." />
        )}
      </div>
    </DashboardLayout>
  );
}
