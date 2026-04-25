import { CalendarCheck, FileText, Search, Settings } from 'lucide-react';
import { useEffect, useState } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import EmptyState from '../components/EmptyState';
import Loading from '../components/Loading';
import PrescriptionCard from '../components/PrescriptionCard';
import { useAuth } from '../contexts/AuthContext';
import { listPrescriptionsForRole } from '../lib/api';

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

export default function PrescriptionsPage() {
  const { user, profile } = useAuth();
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listPrescriptionsForRole(profile.role, user.id)
      .then(setPrescriptions)
      .finally(() => setLoading(false));
  }, [profile.role, user.id]);

  return (
    <DashboardLayout title="Prescriptions" navItems={navFor(profile.role)}>
      {loading ? (
        <Loading label="Loading prescriptions" />
      ) : prescriptions.length ? (
        <div className="space-y-4">
          {prescriptions.map((prescription) => (
            <PrescriptionCard key={prescription.id} prescription={prescription} />
          ))}
        </div>
      ) : (
        <EmptyState title="No prescriptions" message="Digital prescriptions will appear after consultations are completed." />
      )}
    </DashboardLayout>
  );
}
