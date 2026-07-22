import { useHostelData } from "../../context/HostelDataContext";

// Centralizes every mutation used by both the Rooms page and the Students
// page so allocations made from either place update the same shared state.
export function useRoomAllocationActions() {
  const { state, setState } = useHostelData();

  function assignRoom(student, roomId) {
    setState(prev => {
      const rooms = prev.rooms.map(r => {
        if (r.id === roomId) return { ...r, occupants: [...r.occupants, student.id] };
        if (r.id === student.roomId) return { ...r, occupants: r.occupants.filter(id => id !== student.id) };
        return r;
      });
      const students = prev.students.map(s =>
        s.id === student.id ? { ...s, roomId, status: "allocated" } : s
      );
      return { rooms, students };
    });
  }

  function rejectRequest(student) {
    setState(prev => ({
      ...prev,
      students: prev.students.map(s => (s.id === student.id ? { ...s, status: "unassigned", requestedOn: null } : s)),
    }));
  }

  function addStudent({ name, email, preferredType }) {
    if (!name.trim() || !email.trim()) return;
    const id = "S" + Math.floor(100000 + Math.random() * 900000);
    setState(prev => ({
      ...prev,
      students: [
        ...prev.students,
        { id, name: name.trim(), email: email.trim(), roomId: null, status: "unassigned", preferredType, requestedOn: null },
      ],
    }));
  }

  function requestAllocation(student, preferredType) {
    setState(prev => ({
      ...prev,
      students: prev.students.map(s =>
        s.id === student.id
          ? { ...s, status: "pending", preferredType, requestedOn: new Date().toISOString().slice(0, 10) }
          : s
      ),
    }));
  }

  return { state, assignRoom, rejectRequest, addStudent, requestAllocation };
}
