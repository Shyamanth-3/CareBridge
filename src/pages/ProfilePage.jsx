import { CalendarCheck, FileText, Search, Settings, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../contexts/AuthContext';
import { getDoctorByUser, upsertDoctorProfile, upsertProfile } from '../lib/api';
import { dashboardPath, roles, specializations } from '../lib/constants';

function navFor(role) {
  if (role === 'doctor') {
    return [
      { to: '/doctor', label: 'Dashboard', icon: CalendarCheck },
      { to: '/doctor/prescriptions', label: 'Prescriptions', icon: FileText },
      { to: '/profile', label: 'Profile', icon: Settings },
    ];
  }
  if (role === 'admin') {
    return [
      { to: '/admin', label: 'Admin', icon: ShieldCheck },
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

export default function ProfilePage() {
  const { user, profile, refreshProfile } = useAuth();
  const initialRole = profile?.role || user.user_metadata?.role || roles.patient;
  const effectiveProfile = profile || {
    role: initialRole,
    status: 'active',
    email: user.email,
    full_name: user.user_metadata?.full_name || '',
  };
  const [profileForm, setProfileForm] = useState({
    full_name: effectiveProfile.full_name || '',
    phone: effectiveProfile.phone || '',
    location: effectiveProfile.location || '',
  });
  const [selectedRole, setSelectedRole] = useState(initialRole);
  const [doctorForm, setDoctorForm] = useState({
    id: '',
    specialization: 'General Medicine',
    qualification: '',
    experience_years: 0,
    consultation_fee: 500,
    location: '',
    bio: '',
    verification_status: 'pending',
  });
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setProfileForm({
      full_name: effectiveProfile.full_name || '',
      phone: effectiveProfile.phone || '',
      location: effectiveProfile.location || '',
    });
    setSelectedRole(effectiveProfile.role);
  }, [effectiveProfile.full_name, effectiveProfile.phone, effectiveProfile.location, effectiveProfile.role]);

  useEffect(() => {
    if (effectiveProfile.role === 'doctor') {
      getDoctorByUser(user.id).then((doctor) => {
        if (doctor) setDoctorForm((current) => ({ ...current, ...doctor }));
      });
    }
  }, [effectiveProfile.role, user.id]);

  function updateProfile(name, value) {
    setProfileForm((current) => ({ ...current, [name]: value }));
  }

  function updateDoctor(name, value) {
    setDoctorForm((current) => ({ ...current, [name]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    await upsertProfile({
      id: user.id,
      email: user.email,
      role: profile?.role || selectedRole,
      status: profile?.status || 'active',
      ...profileForm,
    });

    if ((profile?.role || selectedRole) === 'doctor') {
      const { id, ...doctorValues } = doctorForm;

      await upsertDoctorProfile({
        ...(id ? { id } : {}),
        ...doctorValues,
        user_id: user.id,
        experience_years: Number(doctorForm.experience_years || 0),
        consultation_fee: Number(doctorForm.consultation_fee || 0),
      });
    }

    await refreshProfile();
    setMessage('Profile saved.');
    setSaving(false);
  }

  return (
    <DashboardLayout title="Profile Settings" navItems={navFor(effectiveProfile.role)}>
      <form className="mx-auto max-w-3xl space-y-6" onSubmit={submit}>
        <section className="panel space-y-4 p-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Account profile</h2>
            <p className="text-sm text-slate-500">Manage identity and contact details.</p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="text-sm font-semibold text-slate-700">Full name</span>
              <input className="input mt-1" value={profileForm.full_name} onChange={(event) => updateProfile('full_name', event.target.value)} required />
            </label>
            <label className="block">
              <span className="text-sm font-semibold text-slate-700">Email</span>
              <input className="input mt-1" value={user.email} disabled />
            </label>
            <label className="block">
              <span className="text-sm font-semibold text-slate-700">Phone</span>
              <input className="input mt-1" value={profileForm.phone || ''} onChange={(event) => updateProfile('phone', event.target.value)} />
            </label>
            <label className="block">
              <span className="text-sm font-semibold text-slate-700">Location</span>
              <input className="input mt-1" value={profileForm.location || ''} onChange={(event) => updateProfile('location', event.target.value)} />
            </label>
            {!profile && (
              <label className="block">
                <span className="text-sm font-semibold text-slate-700">Role</span>
                <select className="input mt-1" value={selectedRole} onChange={(event) => setSelectedRole(event.target.value)}>
                  <option value={roles.patient}>Patient</option>
                  <option value={roles.doctor}>Doctor</option>
                  <option value={roles.admin}>Admin</option>
                </select>
              </label>
            )}
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="font-semibold text-slate-700">Role:</span>
            <StatusBadge value={profile?.role || selectedRole} />
            <span className="font-semibold text-slate-700">Status:</span>
            <StatusBadge value={effectiveProfile.status || 'active'} />
          </div>
        </section>

        {(profile?.role || selectedRole) === 'doctor' && (
          <section className="panel space-y-4 p-5">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Doctor profile</h2>
              <p className="text-sm text-slate-500">Admin approval is required before patients can book you.</p>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <label className="block">
                <span className="text-sm font-semibold text-slate-700">Specialization</span>
                <select className="input mt-1" value={doctorForm.specialization} onChange={(event) => updateDoctor('specialization', event.target.value)}>
                  {specializations.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-sm font-semibold text-slate-700">Qualification</span>
                <input className="input mt-1" value={doctorForm.qualification || ''} onChange={(event) => updateDoctor('qualification', event.target.value)} />
              </label>
              <label className="block">
                <span className="text-sm font-semibold text-slate-700">Experience years</span>
                <input className="input mt-1" type="number" value={doctorForm.experience_years || 0} onChange={(event) => updateDoctor('experience_years', event.target.value)} />
              </label>
              <label className="block">
                <span className="text-sm font-semibold text-slate-700">Consultation fee</span>
                <input className="input mt-1" type="number" value={doctorForm.consultation_fee || 0} onChange={(event) => updateDoctor('consultation_fee', event.target.value)} />
              </label>
              <label className="block md:col-span-2">
                <span className="text-sm font-semibold text-slate-700">Clinic / online location</span>
                <input className="input mt-1" value={doctorForm.location || ''} onChange={(event) => updateDoctor('location', event.target.value)} />
              </label>
              <label className="block md:col-span-2">
                <span className="text-sm font-semibold text-slate-700">Bio</span>
                <textarea className="input mt-1 min-h-24" value={doctorForm.bio || ''} onChange={(event) => updateDoctor('bio', event.target.value)} />
              </label>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <span className="font-semibold text-slate-700">Verification:</span>
              <StatusBadge value={doctorForm.verification_status} />
            </div>
          </section>
        )}

        <div className="flex items-center gap-3">
          <button className="btn-primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save profile'}
          </button>
          <a href={dashboardPath[profile?.role || selectedRole]} className="btn-secondary">
            Back to dashboard
          </a>
          {message && <p className="text-sm font-medium text-emerald-700">{message}</p>}
        </div>
      </form>
    </DashboardLayout>
  );
}
