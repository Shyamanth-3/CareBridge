import { requireSupabase } from './supabase';

export async function getProfile(userId) {
  const { data, error } = await requireSupabase()
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function upsertProfile(profile) {
  const { data, error } = await requireSupabase().from('profiles').upsert(profile).select().single();
  if (error) throw error;
  return data;
}

export async function getDoctorByUser(userId) {
  const { data, error } = await requireSupabase()
    .from('doctors')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function upsertDoctorProfile(doctor) {
  const { data, error } = await requireSupabase().from('doctors').upsert(doctor).select().single();
  if (error) throw error;
  return data;
}

export async function listApprovedDoctors(filters = {}) {
  let query = requireSupabase()
    .from('doctors')
    .select('*, profile:profiles(full_name, email, phone, location, avatar_url, status)')
    .eq('verification_status', 'approved')
    .order('created_at', { ascending: false });

  if (filters.specialization) query = query.ilike('specialization', `%${filters.specialization}%`);
  if (filters.location) query = query.ilike('location', `%${filters.location}%`);
  if (filters.name) query = query.ilike('profiles.full_name', `%${filters.name}%`);

  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

export async function getDoctorDetails(doctorId) {
  const { data, error } = await requireSupabase()
    .from('doctors')
    .select('*, profile:profiles(full_name, email, phone, location, avatar_url, status), availability:doctor_availability(*)')
    .eq('id', doctorId)
    .single();

  if (error) throw error;
  return data;
}

export async function createAppointment(appointment) {
  const { data, error } = await requireSupabase().from('appointments').insert(appointment).select().single();
  if (error) throw error;
  await writeActivity('appointment_booked', `Appointment booked for ${appointment.appointment_date}`);
  return data;
}

export async function updateAppointment(id, values) {
  const { data, error } = await requireSupabase()
    .from('appointments')
    .update(values)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function listAppointmentsForRole(role, userId) {
  let query = requireSupabase()
    .from('appointments')
    .select(
      '*, patient:profiles!appointments_patient_id_fkey(full_name, email, phone, location), doctor:doctors!appointments_doctor_id_fkey(*, profile:profiles(full_name, email, phone, location)), prescription:prescriptions(*)',
    )
    .order('appointment_date', { ascending: true })
    .order('appointment_time', { ascending: true });

  if (role === 'patient') query = query.eq('patient_id', userId);
  if (role === 'doctor') {
    const doctor = await getDoctorByUser(userId);
    if (!doctor) return [];
    query = query.eq('doctor_id', doctor.id);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

export async function getAppointment(id) {
  const { data, error } = await requireSupabase()
    .from('appointments')
    .select(
      '*, patient:profiles!appointments_patient_id_fkey(*), doctor:doctors!appointments_doctor_id_fkey(*, profile:profiles(*)), prescription:prescriptions(*)',
    )
    .eq('id', id)
    .single();

  if (error) throw error;
  return data;
}

export async function savePrescription(prescription) {
  const { data, error } = await requireSupabase()
    .from('prescriptions')
    .upsert(prescription, { onConflict: 'appointment_id' })
    .select()
    .single();

  if (error) throw error;
  await updateAppointment(prescription.appointment_id, { status: 'completed' });
  await writeActivity('prescription_issued', 'A digital prescription was issued');
  return data;
}

export async function listPrescriptionsForRole(role, userId) {
  let query = requireSupabase()
    .from('prescriptions')
    .select(
      '*, appointment:appointments(*), patient:profiles!prescriptions_patient_id_fkey(full_name, email), doctor:doctors!prescriptions_doctor_id_fkey(*, profile:profiles(full_name, email))',
    )
    .order('created_at', { ascending: false });

  if (role === 'patient') query = query.eq('patient_id', userId);
  if (role === 'doctor') {
    const doctor = await getDoctorByUser(userId);
    if (!doctor) return [];
    query = query.eq('doctor_id', doctor.id);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

export async function listAvailability(doctorId) {
  const { data, error } = await requireSupabase()
    .from('doctor_availability')
    .select('*')
    .eq('doctor_id', doctorId)
    .eq('is_active', true)
    .order('weekday');

  if (error) throw error;
  return data ?? [];
}

export async function replaceAvailability(doctorId, rows) {
  const client = requireSupabase();
  const { error: deleteError } = await client.from('doctor_availability').delete().eq('doctor_id', doctorId);
  if (deleteError) throw deleteError;

  if (!rows.length) return [];

  const { data, error } = await client
    .from('doctor_availability')
    .insert(rows.map((row) => ({ ...row, doctor_id: doctorId })))
    .select();

  if (error) throw error;
  return data ?? [];
}

export async function adminSummary() {
  const client = requireSupabase();
  const [profiles, doctors, appointments, prescriptions, logs] = await Promise.all([
    client.from('profiles').select('*').order('created_at', { ascending: false }),
    client.from('doctors').select('*, profile:profiles(full_name, email, status)').order('created_at', { ascending: false }),
    client.from('appointments').select('*, patient:profiles!appointments_patient_id_fkey(full_name), doctor:doctors!appointments_doctor_id_fkey(profile:profiles(full_name))').order('created_at', { ascending: false }),
    client.from('prescriptions').select('*, patient:profiles!prescriptions_patient_id_fkey(full_name), doctor:doctors!prescriptions_doctor_id_fkey(profile:profiles(full_name))').order('created_at', { ascending: false }),
    client.from('activity_logs').select('*').order('created_at', { ascending: false }).limit(20),
  ]);

  for (const result of [profiles, doctors, appointments, prescriptions, logs]) {
    if (result.error) throw result.error;
  }

  return {
    profiles: profiles.data ?? [],
    doctors: doctors.data ?? [],
    appointments: appointments.data ?? [],
    prescriptions: prescriptions.data ?? [],
    logs: logs.data ?? [],
  };
}

export async function setDoctorVerification(id, verificationStatus) {
  const { data, error } = await requireSupabase()
    .from('doctors')
    .update({ verification_status: verificationStatus })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  await writeActivity('doctor_reviewed', `Doctor marked ${verificationStatus}`);
  return data;
}

export async function setUserStatus(id, status) {
  const { data, error } = await requireSupabase()
    .from('profiles')
    .update({ status })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function writeActivity(action, description) {
  try {
    await requireSupabase().from('activity_logs').insert({ action, description });
  } catch {
    // Activity logs should not block the main demo flow.
  }
}
