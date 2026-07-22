// src/components/RoomTile.jsx
/*export default function RoomTile({ room, onClick }) {
  const full = room.occupants?.length >= room.capacity;
  const color = room.maintenance
    ? "border-orange-500/40 bg-orange-500/5"
    : full
    ? "border-indigo-500/40 bg-indigo-500/5"
    : "border-emerald-500/40 bg-emerald-500/5";
  const label = room.maintenance ? "Maintenance" : full ? "Full" : "Available";
  const labelColor = room.maintenance ? "text-orange-400" : full ? "text-indigo-400" : "text-emerald-400";

  const beds = Array.from({ length: room.capacity || 0 }, (_, i) => ({
    bedNumber: i + 1,
    studentId: room.occupants?.[i] || null,
  }));

  return (
    <button
      onClick={() => onClick(room)}
      className={`text-left rounded-xl border ${color} p-4 hover:brightness-125 transition w-full`}
    >
      <div className="flex items-center justify-between mb-2">
        <span className="text-white font-semibold">{room.id || room.roomNumber}</span>
        <span className={`text-[11px] font-medium ${labelColor}`}>{label}</span>
      </div>
      <div className="text-xs text-gray-500 mb-1">
        Block {room.block} · Floor {room.floor} · {room.type}
      </div>
      <div className="text-xs text-gray-400 mb-2">
        {room.occupants?.length || 0}/{room.capacity} occupied · {room.capacity - (room.occupants?.length || 0)} available
      </div>
      <div className="space-y-0.5 border-t border-white/5 pt-2">
        {beds.map(bed => (
          <div key={bed.bedNumber} className="flex items-center justify-between text-[11px]">
            <span className="text-gray-500">Bed {bed.bedNumber}</span>
            <span className={bed.studentId ? "text-gray-300" : "text-gray-600"}>
              {bed.studentId || "Empty"}
            </span>
          </div>
        ))}
      </div>
    </button>
  );
}*/
// src/components/RoomTile.jsx
/*export default function RoomTile({ room, onClick }) {
  const full = room.occupants?.length >= room.capacity;
  const color = room.maintenance
    ? "border-orange-500/40 bg-orange-500/5"
    : full
    ? "border-indigo-500/40 bg-indigo-500/5"
    : "border-emerald-500/40 bg-emerald-500/5";
  const label = room.maintenance ? "Maintenance" : full ? "Full" : "Available";
  const labelColor = room.maintenance ? "text-orange-400" : full ? "text-indigo-400" : "text-emerald-400";

  // Create bed array with student names
  const beds = Array.from({ length: room.capacity || 0 }, (_, i) => {
    const bedNumber = i + 1;
    // Find student ID for this bed position
    const studentId = room.occupants?.[i] || null;
    // Find student name from room's occupantNames or from students list
    const studentName = room.occupantNames?.[i] || studentId || "Empty";
    return { bedNumber, studentId, studentName };
  });

  return (
    <button
      onClick={() => onClick(room)}
      className={`text-left rounded-xl border ${color} p-4 hover:brightness-125 transition w-full`}
    >
      <div className="flex items-center justify-between mb-2">
        <span className="text-white font-semibold">{room.id || room.roomNumber}</span>
        <span className={`text-[11px] font-medium ${labelColor}`}>{label}</span>
      </div>
      <div className="text-xs text-gray-500 mb-1">
        Block {room.block} · Floor {room.floor} · {room.type}
      </div>
      <div className="text-xs text-gray-400 mb-2">
        {room.occupants?.length || 0}/{room.capacity} occupied · {room.capacity - (room.occupants?.length || 0)} available
      </div>
      <div className="space-y-0.5 border-t border-white/5 pt-2">
        {beds.map(bed => (
          <div key={bed.bedNumber} className="flex items-center justify-between text-[11px]">
            <span className="text-gray-500">Bed {bed.bedNumber}</span>
            <span className={bed.studentId ? "text-gray-300" : "text-gray-600"}>
              {bed.studentName}
            </span>
          </div>
        ))}
      </div>
    </button>
  );
}*/
// src/components/RoomTile.jsx
export default function RoomTile({ room, onClick }) {
  const full = room.occupants?.length >= room.capacity;
  const color = room.maintenance
    ? "border-orange-500/40 bg-orange-500/5"
    : full
    ? "border-indigo-500/40 bg-indigo-500/5"
    : "border-emerald-500/40 bg-emerald-500/5";
  const label = room.maintenance ? "Maintenance" : full ? "Full" : "Available";
  const labelColor = room.maintenance ? "text-orange-400" : full ? "text-indigo-400" : "text-emerald-400";

  const beds = Array.from({ length: room.capacity || 0 }, (_, i) => {
    const bedNumber = i + 1;
    const studentId = room.occupants?.[i] || null;
    const studentName = room.occupantNames?.[i] || studentId || "Empty";
    return { bedNumber, studentId, studentName };
  });

  return (
    <button
      onClick={() => onClick(room)}
      className={`text-left rounded-xl border ${color} p-4 hover:brightness-125 transition w-full`}
    >
      <div className="flex items-center justify-between mb-2">
        {/* ✅ Room Number is shown here */}
        <span className="text-white font-semibold">{room.id || room.roomNumber}</span>
        <span className={`text-[11px] font-medium ${labelColor}`}>{label}</span>
      </div>
      <div className="text-xs text-gray-500 mb-1">
        Block {room.block} · Floor {room.floor} · {room.type}
      </div>
      <div className="text-xs text-gray-400 mb-2">
        {room.occupants?.length || 0}/{room.capacity} occupied · {room.capacity - (room.occupants?.length || 0)} available
      </div>
      <div className="space-y-0.5 border-t border-white/5 pt-2">
        {beds.map(bed => (
          <div key={bed.bedNumber} className="flex items-center justify-between text-[11px]">
            <span className="text-gray-500">Bed {bed.bedNumber}</span>
            <span className={bed.studentId ? "text-gray-300" : "text-gray-600"}>
              {bed.studentName}
            </span>
          </div>
        ))}
      </div>
    </button>
  );
}