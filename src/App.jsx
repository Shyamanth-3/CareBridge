import { Navigate, Route, Routes } from 'react-router-dom';
import Loading from './components/Loading';
import { useAuth } from './contexts/AuthContext';
import AdminDashboard from './pages/AdminDashboard';
import AppointmentDetails from './pages/AppointmentDetails';
import AuthPage from './pages/AuthPage';
import BookAppointment from './pages/BookAppointment';
import DoctorDashboard from './pages/DoctorDashboard';
import DoctorSearch from './pages/DoctorSearch';
import LandingPage from './pages/LandingPage';
import PatientDashboard from './pages/PatientDashboard';
import PrescriptionsPage from './pages/PrescriptionsPage';
import ProfilePage from './pages/ProfilePage';
import { dashboardPath } from './lib/constants';

function ProtectedRoute({ children, roles }) {
  const { loading, profile, user } = useAuth();

  if (loading) return <Loading label="Checking session" />;
  if (!user) return <Navigate to="/auth" replace />;
  if (!profile) return <Navigate to="/profile" replace />;
  if (roles && !roles.includes(profile.role)) return <Navigate to={dashboardPath[profile.role] ?? '/'} replace />;

  return children;
}

function ProfileRoute() {
  const { loading, user } = useAuth();

  if (loading) return <Loading label="Checking session" />;
  if (!user) return <Navigate to="/auth" replace />;

  return <ProfilePage />;
}

function DashboardRedirect() {
  const { loading, profile, user } = useAuth();
  if (loading) return <Loading label="Loading portal" />;
  if (!user) return <Navigate to="/" replace />;
  return <Navigate to={dashboardPath[profile?.role] ?? '/profile'} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/auth" element={<AuthPage />} />
      <Route path="/dashboard" element={<DashboardRedirect />} />
      <Route path="/profile" element={<ProfileRoute />} />

      <Route
        path="/patient"
        element={
          <ProtectedRoute roles={['patient']}>
            <PatientDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/patient/doctors"
        element={
          <ProtectedRoute roles={['patient']}>
            <DoctorSearch />
          </ProtectedRoute>
        }
      />
      <Route
        path="/patient/book/:doctorId"
        element={
          <ProtectedRoute roles={['patient']}>
            <BookAppointment />
          </ProtectedRoute>
        }
      />
      <Route
        path="/patient/appointments/:appointmentId"
        element={
          <ProtectedRoute roles={['patient']}>
            <AppointmentDetails />
          </ProtectedRoute>
        }
      />
      <Route
        path="/patient/prescriptions"
        element={
          <ProtectedRoute roles={['patient']}>
            <PrescriptionsPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/doctor"
        element={
          <ProtectedRoute roles={['doctor']}>
            <DoctorDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/doctor/appointments/:appointmentId"
        element={
          <ProtectedRoute roles={['doctor']}>
            <AppointmentDetails />
          </ProtectedRoute>
        }
      />
      <Route
        path="/doctor/prescriptions"
        element={
          <ProtectedRoute roles={['doctor']}>
            <PrescriptionsPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin"
        element={
          <ProtectedRoute roles={['admin']}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
