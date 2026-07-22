// src/components/AdminView.jsx
import { useState, useEffect } from "react";
import { Users, DoorOpen, Clock, UserCheck, Plus } from "lucide-react";
import { getStudents, getRooms, allocateRoom, removeAllocation } from "../services/api";

export default function AdminView() {
  const [students, setStudents] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [studentsRes, roomsRes] = await Promise.all([
        getStudents(),
        getRooms()
      ]);
      setStudents(studentsRes.data || []);
      setRooms(roomsRes.data || []);
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAllocate = async (studentId, roomId) => {
    try {
      const response = await allocateRoom(studentId, roomId, 1);
      if (response.success) {
        setMessage({ type: 'success', text: response.message });
        await loadData();
      } else {
        setMessage({ type: 'error', text: response.message });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to allocate room' });
    }
  };

  const handleRemove = async (studentId) => {
    if (!window.confirm('Are you sure you want to remove this allocation?')) return;
    
    try {
      const response = await removeAllocation(studentId, 1);
      if (response.success) {
        setMessage({ type: 'success', text: response.message });
        await loadData();
      } else {
        setMessage({ type: 'error', text: response.message });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to remove allocation' });
    }
  };

  const allocatedStudents = students.filter(s => s.status === "allocated");
  const pendingStudents = students.filter(s => s.status === "pending");
  const unassignedStudents = students.filter(s => s.status === "unassigned");
  const availableRooms = rooms.filter(r => !r.maintenance && r.available > 0);

  if (loading) {
    return <div className="p-8 text-center text-gray-500">Loading admin dashboard...</div>;
  }

  return (
    <div className="p-6">
      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-[#141418] border border-white/5 rounded-xl p-4">
          <div className="flex items-center gap-2 text-emerald-400">
            <UserCheck size={18} />
            <span className="text-sm">Allocated</span>
          </div>
          <div className="text-2xl text-white font-semibold">{allocatedStudents.length}</div>
        </div>
        <div className="bg-[#141418] border border-white/5 rounded-xl p-4">
          <div className="flex items-center gap-2 text-amber-400">
            <Clock size={18} />
            <span className="text-sm">Pending</span>
          </div>
          <div className="text-2xl text-white font-semibold">{pendingStudents.length}</div>
        </div>
        <div className="bg-[#141418] border border-white/5 rounded-xl p-4">
          <div className="flex items-center gap-2 text-gray-400">
            <Users size={18} />
            <span className="text-sm">Unassigned</span>
          </div>
          <div className="text-2xl text-white font-semibold">{unassignedStudents.length}</div>
        </div>
        <div className="bg-[#141418] border border-white/5 rounded-xl p-4">
          <div className="flex items-center gap-2 text-blue-400">
            <DoorOpen size={18} />
            <span className="text-sm">Available Rooms</span>
          </div>
          <div className="text-2xl text-white font-semibold">{availableRooms.length}</div>
        </div>
      </div>

      {/* Message */}
      {message && (
        <div className={`mb-4 p-3 rounded-lg text-sm ${
          message.type === 'success' 
            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
            : 'bg-red-500/10 text-red-400 border border-red-500/20'
        }`}>
          {message.text}
        </div>
      )}

      {/* Pending Requests */}
      {pendingStudents.length > 0 && (
        <div className="bg-[#141418] border border-white/10 rounded-lg p-4 mb-6">
          <h3 className="text-white font-medium mb-3">Pending Requests</h3>
          <div className="space-y-2">
            {pendingStudents.map(student => (
              <div key={student.id} className="flex items-center justify-between p-3 bg-[#0d0d10] rounded-lg">
                <div>
                  <div className="text-white text-sm">{student.name}</div>
                  <div className="text-xs text-gray-500">{student.email}</div>
                  <div className="text-xs text-amber-400">Wants: {student.preferredType}</div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      const room = availableRooms[0];
                      if (room) handleAllocate(student.id, room.id);
                      else alert('No available rooms!');
                    }}
                    className="px-3 py-1 bg-emerald-500/20 text-emerald-400 rounded-lg text-xs hover:bg-emerald-500/30"
                  >
                    Allocate
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* All Students List */}
      <div className="bg-[#141418] border border-white/10 rounded-lg p-4">
        <h3 className="text-white font-medium mb-3">All Students</h3>
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {students.map(student => (
            <div key={student.id} className="flex items-center justify-between p-3 bg-[#0d0d10] rounded-lg">
              <div>
                <div className="text-white text-sm">{student.name}</div>
                <div className="text-xs text-gray-500">{student.email}</div>
                <div className="text-xs text-gray-500">Status: {student.status}</div>
                {student.roomId && (
                  <div className="text-xs text-emerald-400">Room: {student.roomId}</div>
                )}
              </div>
              <div className="flex gap-2">
                {student.status === 'allocated' && (
                  <button
                    onClick={() => handleRemove(student.id)}
                    className="px-3 py-1 bg-red-500/20 text-red-400 rounded-lg text-xs hover:bg-red-500/30"
                  >
                    Remove
                  </button>
                )}
                {student.status === 'unassigned' && availableRooms.length > 0 && (
                  <button
                    onClick={() => handleAllocate(student.id, availableRooms[0].id)}
                    className="px-3 py-1 bg-indigo-500/20 text-indigo-400 rounded-lg text-xs hover:bg-indigo-500/30"
                  >
                    Allocate
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}