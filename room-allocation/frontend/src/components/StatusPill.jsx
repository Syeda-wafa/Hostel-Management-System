// src/components/StatusPill.jsx
export default function StatusPill({ status }) {
  const statusConfig = {
    allocated: { label: 'Allocated', className: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' },
    pending: { label: 'Pending', className: 'bg-amber-500/20 text-amber-400 border-amber-500/30' },
    unassigned: { label: 'Unassigned', className: 'bg-gray-500/20 text-gray-400 border-gray-500/30' },
    vacated: { label: 'Vacated', className: 'bg-red-500/20 text-red-400 border-red-500/30' },
    active: { label: 'Active', className: 'bg-blue-500/20 text-blue-400 border-blue-500/30' }
  };

  const config = statusConfig[status] || statusConfig.unassigned;
  return (
    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${config.className}`}>
      {config.label}
    </span>
  );
}