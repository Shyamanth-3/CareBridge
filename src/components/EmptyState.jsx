import { ClipboardList } from 'lucide-react';

export default function EmptyState({ title, message }) {
  return (
    <div className="panel flex flex-col items-center justify-center px-6 py-12 text-center">
      <div className="mb-4 rounded-full bg-brand-50 p-3 text-brand-700">
        <ClipboardList size={28} />
      </div>
      <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-slate-500">{message}</p>
    </div>
  );
}
