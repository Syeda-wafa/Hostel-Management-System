import { useState } from "react";
import { Building2, UserCheck2, DoorOpen, Clock, Plus } from "lucide-react";
import StatCard from "../../components/StatCard";
import StatusPill from "../../components/StatusPill";
import Modal from "../../components/Modal";
import RoomTile from "./RoomTile";
import AssignModal from "./AssignModal";
import { useRoomAllocationActions } from "./useRoomAllocationActions";

export default function AdminView() {
  const { state, assignRoom, rejectRequest, addStudent } = useRoomAllocationActions();
  const { students, rooms } = state;

  const [tab, setTab] = useState("grid"); // grid | requests | students
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [assignModal, setAssignModal] = useState(null); // { student }
  const [addOpen, setAddOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newType, setNewType] = useState("Double");

  const pendingRequests = students.filter(s => s.status === "pending");
  const allocatedCount = students.filter(s => s.status === "allocated").length;
  const availableRooms = rooms.filter(r => !r.maintenance && r.occupants.length < r.capacity);

  function handleAssign(student, roomId) {
    assignRoom(student, roomId);
    setAssignModal(null);
    setSelectedRoom(null);
  }

  function handleAddStudent() {
    if (!newName.trim() || !newEmail.trim()) return;
    addStudent({ name: newName, email: newEmail, preferredType: newType });
    setNewName("");
    setNewEmail("");
    setAddOpen(false);
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-4 gap-4">
        <StatCard icon={Building2} label="Total rooms" value={rooms.length} tint="bg-indigo-500/15 text-indigo-400" />
        <StatCard icon={UserCheck2} label="Allocated students" value={allocatedCount} tint="bg-emerald-500/15 text-emerald-400" />
        <StatCard icon={DoorOpen} label="Available rooms" value={availableRooms.length} tint="bg-blue-500/15 text-blue-400" />
        <StatCard icon={Clock} label="Pending requests" value={pendingRequests.length} tint="bg-amber-500/15 text-amber-400" />
      </div>

      <div className="flex items-center gap-2 border-b border-white/5">
        {[
          ["grid", "Room grid"],
          ["requests", `Allocation requests${pendingRequests.length ? ` (${pendingRequests.length})` : ""}`],
          ["students", "All students"],
        ].map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors ${
              tab === key ? "border-indigo-500 text-white" : "border-transparent text-gray-500 hover:text-gray-300"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "grid" && (
        <div className="grid grid-cols-4 gap-4">
          {rooms.map(room => (
            <RoomTile key={room.id} room={room} onClick={setSelectedRoom} />
          ))}
        </div>
      )}

      {tab === "requests" && (
        <div className="bg-[#141418] border border-white/5 rounded-xl overflow-hidden">
          {pendingRequests.length === 0 ? (
            <div className="p-8 text-center text-gray-500 text-sm">No pending allocation requests.</div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 border-b border-white/5">
                  <th className="px-5 py-3 font-medium">Student</th>
                  <th className="px-5 py-3 font-medium">Email</th>
                  <th className="px-5 py-3 font-medium">Preferred type</th>
                  <th className="px-5 py-3 font-medium">Requested on</th>
                  <th className="px-5 py-3 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {pendingRequests.map(s => (
                  <tr key={s.id} className="border-b border-white/5 last:border-0">
                    <td className="px-5 py-3 text-white">{s.name}</td>
                    <td className="px-5 py-3 text-gray-400">{s.email}</td>
                    <td className="px-5 py-3 text-gray-400">{s.preferredType}</td>
                    <td className="px-5 py-3 text-gray-400">{s.requestedOn}</td>
                    <td className="px-5 py-3 text-right space-x-2">
                      <button
                        onClick={() => setAssignModal({ student: s })}
                        className="px-3 py-1.5 rounded-lg bg-indigo-500 text-white text-xs font-medium hover:bg-indigo-600"
                      >
                        Allocate room
                      </button>
                      <button
                        onClick={() => rejectRequest(s)}
                        className="px-3 py-1.5 rounded-lg bg-white/5 text-gray-300 text-xs font-medium hover:bg-white/10"
                      >
                        Reject
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {tab === "students" && (
        <div className="bg-[#141418] border border-white/5 rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3 border-b border-white/5">
            <span className="text-sm text-gray-400">{students.length} students</span>
            <button
              onClick={() => setAddOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-500 text-white text-xs font-medium hover:bg-indigo-600"
            >
              <Plus size={14} /> Add student
            </button>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b border-white/5">
                <th className="px-5 py-3 font-medium">Student</th>
                <th className="px-5 py-3 font-medium">Email</th>
                <th className="px-5 py-3 font-medium">Room</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {students.map(s => (
                <tr key={s.id} className="border-b border-white/5 last:border-0">
                  <td className="px-5 py-3 text-white">{s.name}</td>
                  <td className="px-5 py-3 text-gray-400">{s.email}</td>
                  <td className="px-5 py-3 text-gray-400">{s.roomId || "—"}</td>
                  <td className="px-5 py-3"><StatusPill status={s.status} /></td>
                  <td className="px-5 py-3 text-right">
                    <button
                      onClick={() => setAssignModal({ student: s })}
                      className="px-3 py-1.5 rounded-lg bg-white/5 text-gray-200 text-xs font-medium hover:bg-white/10"
                    >
                      {s.status === "allocated" ? "Reassign" : "Allocate"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Room detail modal */}
      {selectedRoom && (
        <Modal onClose={() => setSelectedRoom(null)} title={`Room ${selectedRoom.id}`}>
          <div className="text-sm text-gray-400 mb-4">
            Floor {selectedRoom.floor} · {selectedRoom.type} · {selectedRoom.occupants.length}/{selectedRoom.capacity} occupied
            {selectedRoom.maintenance && <span className="ml-2 text-orange-400">(Under maintenance)</span>}
          </div>
          <div className="space-y-2">
            {selectedRoom.occupants.length === 0 && (
              <div className="text-sm text-gray-500">No students assigned to this room yet.</div>
            )}
            {selectedRoom.occupants.map(sid => {
              const st = students.find(s => s.id === sid);
              return (
                <div key={sid} className="flex items-center justify-between bg-white/5 rounded-lg px-3 py-2">
                  <div>
                    <div className="text-white text-sm">{st?.name}</div>
                    <div className="text-xs text-gray-500">{st?.email}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </Modal>
      )}

      {/* Assign modal */}
      {assignModal && (
        <AssignModal
          student={assignModal.student}
          rooms={rooms}
          onClose={() => setAssignModal(null)}
          onAssign={handleAssign}
        />
      )}

      {/* Add student modal */}
      {addOpen && (
        <Modal onClose={() => setAddOpen(false)} title="Add student">
          <div className="space-y-3">
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Full name</label>
              <input
                value={newName}
                onChange={e => setNewName(e.target.value)}
                className="w-full bg-[#0d0d10] border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-indigo-500"
                placeholder="e.g. Hamza Tariq"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Email</label>
              <input
                value={newEmail}
                onChange={e => setNewEmail(e.target.value)}
                className="w-full bg-[#0d0d10] border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-indigo-500"
                placeholder="student@safex.edu.pk"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Preferred room type</label>
              <select
                value={newType}
                onChange={e => setNewType(e.target.value)}
                className="w-full bg-[#0d0d10] border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-indigo-500"
              >
                <option>Single</option>
                <option>Double</option>
                <option>Triple</option>
              </select>
            </div>
            <button
              onClick={handleAddStudent}
              className="w-full mt-2 bg-indigo-500 hover:bg-indigo-600 text-white text-sm font-medium py-2 rounded-lg"
            >
              Add student
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
