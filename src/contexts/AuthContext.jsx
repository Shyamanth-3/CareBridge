import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { getProfile, upsertProfile } from '../lib/api';
import { dashboardPath, roles } from '../lib/constants';
import { isSupabaseConfigured, requireSupabase, supabase } from '../lib/supabase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  async function loadProfile(user) {
    if (!user) {
      setProfile(null);
      return null;
    }

    const existing = await getProfile(user.id);
    setProfile(existing);
    return existing;
  }

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    let mounted = true;

    supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return;
      setSession(data.session);
      if (data.session?.user) await loadProfile(data.session.user);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (nextSession?.user) {
        loadProfile(nextSession.user).finally(() => setLoading(false));
      } else {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  async function signUp({ email, password, role, fullName }) {
    const client = requireSupabase();
    const { data, error } = await client.auth.signUp({
      email,
      password,
      options: {
        data: {
          role,
          full_name: fullName,
        },
      },
    });

    if (error) throw error;
    if (data.user) {
      const createdProfile = await upsertProfile({
        id: data.user.id,
        email,
        role,
        full_name: fullName,
        status: 'active',
      });

      if (role === roles.doctor) {
        await client.from('doctors').insert({
          user_id: data.user.id,
          specialization: 'General Medicine',
          verification_status: 'pending',
        });
      }

      setProfile(createdProfile);
    }

    return data;
  }

  async function signIn({ email, password }) {
    const { data, error } = await requireSupabase().auth.signInWithPassword({ email, password });
    if (error) throw error;
    if (data.user) await loadProfile(data.user);
    return data;
  }

  async function signOut() {
    await requireSupabase().auth.signOut();
    setSession(null);
    setProfile(null);
  }

  async function refreshProfile() {
    if (!session?.user) return null;
    return loadProfile(session.user);
  }

  const value = useMemo(
    () => ({
      session,
      user: session?.user ?? null,
      profile,
      loading,
      isConfigured: isSupabaseConfigured,
      signUp,
      signIn,
      signOut,
      refreshProfile,
      homePath: profile?.role ? dashboardPath[profile.role] : '/',
    }),
    [session, profile, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider');
  return value;
}
