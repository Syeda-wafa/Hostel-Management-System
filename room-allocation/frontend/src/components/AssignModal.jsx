// src/components/AssignModal.jsx
import { useState } from "react";
import Modal from "./Modal";

export default function AssignModal({ student, rooms, onClose, onAssign }) {
  const [choice, setChoice] = useState("");
  const available = rooms.filter(r => !r.maintenance && (r.occupants?.length < r.capacity || r.id === student.roomId));
  
  return (
    <Modal onClose={onClose} title={`Allocate room · ${student.name}`}>
      <div className="text-xs text-gray-500 mb-3">{student.email} · prefers {student.preferredType}</div>
      <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
        {available.map(r => (
          <label
            key={r.id}
            className={`flex items-center justify-between px-3 py-2.5 rounded-lg border cursor-pointer text-sm ${
              choice === r.id ? "border-indigo-500 bg-indigo-500/10" : "border-white/10 hover:bg-white/5"
            }`}
          >
            <div>
              <span className="text-white font-medium">{r.id}</span>
              <span className="text-gray-500 ml-2">Block {r.block} · Floor {r.floor} · {r.type}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs text-gray-500">{r.occupants?.length || 0}/{r.capacity}</span>
              <input type="radio" checked={choice === r.id} onChange={() => setChoice(r.id)} className="accent-indigo-500" />
            </div>
          </label>
        ))}
      </div>
      <button
        disabled={!choice}
        onClick={() => onAssign(student, choice)}
        className="w-full mt-4 bg-indigo-500 disabled:bg-white/10 disabled:text-gray-500 hover:bg-indigo-600 text-white text-sm font-medium py-2 rounded-lg transition-colors"
      >
        Confirm allocation
      </button>
    </Modal>
  );
}