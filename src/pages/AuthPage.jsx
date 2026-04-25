import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Alert from '../components/Alert';
import { useAuth } from '../contexts/AuthContext';
import { dashboardPath, roles } from '../lib/constants';

export default function AuthPage() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ fullName: '', email: '', password: '', role: roles.patient });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn, signUp, isConfigured } = useAuth();
  const navigate = useNavigate();

  function update(name, value) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (mode === 'register') {
        if (!form.fullName.trim()) throw new Error('Full name is required.');
        await signUp(form);
        navigate(dashboardPath[form.role]);
      } else {
        const { user } = await signIn(form);
        const role = user?.user_metadata?.role;
        navigate(role ? dashboardPath[role] : '/dashboard');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen bg-slate-50 lg:grid-cols-[0.95fr_1.05fr]">
      <section className="hidden bg-slate-900 px-10 py-12 text-white lg:flex lg:flex-col lg:justify-between">
        <Link to="/" className="text-xl font-bold">
          CareBridge Health
        </Link>
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-brand-100">Secure healthcare workflow</p>
          <h1 className="mt-4 text-4xl font-bold">One login system for patients, doctors, and admins.</h1>
          <p className="mt-4 text-slate-300">Supabase Auth manages sessions while RLS keeps each role limited to the records they should access.</p>
        </div>
      </section>

      <section className="flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">
          <div className="mb-6 lg:hidden">
            <Link to="/" className="text-xl font-bold text-slate-900">
              CareBridge Health
            </Link>
          </div>
          <div className="panel p-6">
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-slate-900">{mode === 'login' ? 'Login' : 'Create account'}</h1>
              <p className="mt-1 text-sm text-slate-500">Use Supabase email/password authentication.</p>
            </div>

            {!isConfigured && <Alert type="warning">Configure `.env` before submitting this form.</Alert>}
            {error && (
              <div className="mt-4">
                <Alert type="error">{error}</Alert>
              </div>
            )}

            <form className="mt-6 space-y-4" onSubmit={submit}>
              {mode === 'register' && (
                <label className="block">
                  <span className="text-sm font-semibold text-slate-700">Full name</span>
                  <input className="input mt-1" value={form.fullName} onChange={(event) => update('fullName', event.target.value)} required />
                </label>
              )}

              <label className="block">
                <span className="text-sm font-semibold text-slate-700">Email</span>
                <input className="input mt-1" type="email" value={form.email} onChange={(event) => update('email', event.target.value)} required />
              </label>

              <label className="block">
                <span className="text-sm font-semibold text-slate-700">Password</span>
                <input className="input mt-1" type="password" minLength={6} value={form.password} onChange={(event) => update('password', event.target.value)} required />
              </label>

              {mode === 'register' && (
                <label className="block">
                  <span className="text-sm font-semibold text-slate-700">Role</span>
                  <select className="input mt-1" value={form.role} onChange={(event) => update('role', event.target.value)}>
                    <option value={roles.patient}>Patient</option>
                    <option value={roles.doctor}>Doctor</option>
                    <option value={roles.admin}>Admin</option>
                  </select>
                </label>
              )}

              <button className="btn-primary w-full" disabled={loading || !isConfigured}>
                {loading ? 'Please wait...' : mode === 'login' ? 'Login' : 'Create account'}
              </button>
            </form>

            <button className="mt-5 text-sm font-semibold text-brand-700" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
              {mode === 'login' ? 'Need an account? Sign up' : 'Already registered? Login'}
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
