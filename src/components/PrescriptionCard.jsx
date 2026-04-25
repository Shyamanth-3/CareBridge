import { Download, Printer } from 'lucide-react';
import StatusBadge from './StatusBadge';

export default function PrescriptionCard({ prescription }) {
  const medicines = Array.isArray(prescription.medicines) ? prescription.medicines : [];

  return (
    <article className="panel p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Prescription #{prescription.id?.slice(0, 8)}</h3>
          <p className="text-sm text-slate-500">
            Dr. {prescription.doctor?.profile?.full_name || 'Doctor'} · {new Date(prescription.created_at).toLocaleDateString()}
          </p>
          <div className="mt-3">
            <StatusBadge value="completed" />
          </div>
        </div>
        <div className="flex gap-2">
          <button className="btn-secondary" onClick={() => window.print()}>
            <Printer size={16} />
            Print
          </button>
          <button className="btn-secondary" onClick={() => window.print()}>
            <Download size={16} />
            Save
          </button>
        </div>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <div>
          <p className="text-sm font-semibold text-slate-900">Diagnosis</p>
          <p className="mt-1 text-sm text-slate-600">{prescription.diagnosis}</p>
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-900">Advice</p>
          <p className="mt-1 text-sm text-slate-600">{prescription.advice || 'No additional advice added.'}</p>
        </div>
      </div>

      <div className="mt-5">
        <p className="text-sm font-semibold text-slate-900">Medicines</p>
        <div className="mt-2 overflow-hidden rounded-lg border border-slate-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-3 py-2">Medicine</th>
                <th className="px-3 py-2">Dosage</th>
                <th className="px-3 py-2">Duration</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {medicines.map((medicine, index) => (
                <tr key={`${medicine.name}-${index}`}>
                  <td className="px-3 py-2">{medicine.name}</td>
                  <td className="px-3 py-2">{medicine.dosage}</td>
                  <td className="px-3 py-2">{medicine.duration}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </article>
  );
}
