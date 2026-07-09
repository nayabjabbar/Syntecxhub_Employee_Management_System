export default function StatCard({ label, value, accent = "teal" }) {
  const accents = {
    teal: "text-teal-700 bg-teal-50",
    navy: "text-slate-900 bg-slate-100",
    amber: "text-amber-700 bg-amber-50",
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
        {label}
      </p>
      <p
        className={`mt-3 inline-flex items-baseline text-3xl font-extrabold px-2 py-0.5 -mx-2 rounded-lg ${accents[accent]}`}
      >
        {value}
      </p>
    </div>
  );
}
