import { CalendarPlus, MapPin, ShieldCheck, Stethoscope } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function DoctorCard({ doctor }) {
  return (
    <article className="panel flex h-full flex-col p-5">
      <div className="flex items-start gap-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
          <Stethoscope size={28} />
        </div>
        <div className="min-w-0">
          <h3 className="truncate text-lg font-bold text-slate-900">Dr. {doctor.profile?.full_name || 'Doctor'}</h3>
          <p className="text-sm font-medium text-brand-700">{doctor.specialization}</p>
          <p className="mt-1 flex items-center gap-1 text-sm text-slate-500">
            <MapPin size={14} />
            {doctor.location || doctor.profile?.location || 'Location not added'}
          </p>
        </div>
      </div>

      <p className="mt-4 line-clamp-3 text-sm text-slate-600">{doctor.bio || 'Experienced healthcare professional available for online consultation.'}</p>

      <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-lg bg-slate-50 p-3">
          <p className="text-slate-500">Experience</p>
          <p className="font-semibold text-slate-900">{doctor.experience_years || 0}+ years</p>
        </div>
        <div className="rounded-lg bg-slate-50 p-3">
          <p className="text-slate-500">Fee</p>
          <p className="font-semibold text-slate-900">₹{doctor.consultation_fee || 500}</p>
        </div>
      </div>

      <div className="mt-auto flex items-center justify-between gap-3 pt-5">
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
          <ShieldCheck size={14} />
          Verified
        </span>
        <Link to={`/patient/book/${doctor.id}`} className="btn-primary">
          <CalendarPlus size={16} />
          Book
        </Link>
      </div>
    </article>
  );
}
