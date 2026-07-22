export default function StatCard({ icon: Icon, label, value, tint }) {
  return (
    <div className="bg-[#141418] border border-white/5 rounded-xl px-5 py-4 flex items-center gap-4">
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${tint}`}>
        <Icon size={18} />
      </div>
      <div>
        <div className="text-xl font-semibold text-white leading-tight">{value}</div>
        <div className="text-xs text-gray-500">{label}</div>
      </div>
    </div>
  );
}
