import { CalendarDays, Clock, FileText, RotateCcw, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';

export default function AppointmentCard({ appointment, role, onCancel, onReschedule }) {
  const doctorName = appointment.doctor?.profile?.full_name;
  const patientName = appointment.patient?.full_name;

  return (
    <article className="panel p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-bold text-slate-900">
              {role === 'doctor' ? patientName || 'Patient' : `Dr. ${doctorName || 'Doctor'}`}
            </h3>
            <StatusBadge value={appointment.status} />
          </div>
          <p className="mt-1 text-sm text-slate-500">{appointment.reason || 'General consultation'}</p>
          <div className="mt-3 flex flex-wrap gap-3 text-sm text-slate-600">
            <span className="inline-flex items-center gap-1">
              <CalendarDays size={15} />
              {appointment.appointment_date}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock size={15} />
              {appointment.appointment_time}
            </span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to={`/${role}/appointments/${appointment.id}`} className="btn-secondary">
            <FileText size={16} />
            Details
          </Link>
          {role === 'patient' && appointment.status === 'booked' && (
            <>
              <button className="btn-secondary" onClick={() => onReschedule?.(appointment)}>
                <RotateCcw size={16} />
                Reschedule
              </button>
              <button className="btn-secondary text-rose-700" onClick={() => onCancel?.(appointment)}>
                <XCircle size={16} />
                Cancel
              </button>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
