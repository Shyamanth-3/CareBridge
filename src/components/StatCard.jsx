export default function StatCard({ label, value, icon: Icon }) {
  return (
    <div className="panel p-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">{value}</p>
        </div>
        {Icon && (
          <div className="rounded-lg bg-brand-50 p-3 text-brand-700">
            <Icon size={24} />
          </div>
        )}
      </div>
    </div>
  );
}
