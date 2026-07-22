// src/pages/Rooms.jsx
/*import { useState, useEffect } from "react";
import Topbar from "../components/Topbar";
import AssignModal from "../components/AssignModal";
import RoomTile from "../components/RoomTile";

import { getRooms, getStudents, allocateRoom } from "../services/api";


export default function Rooms() {
  const [rooms, setRooms] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [roomsRes, studentsRes] = await Promise.all([
        getRooms(),
        getStudents()
      ]);
      setRooms(roomsRes.data || []);
      setStudents(studentsRes.data || []);
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleRoomClick = (room) => {
    setSelectedRoom(room);
  };

  const handleAssign = async (student, roomId) => {
    try {
      await allocateRoom(student.id, roomId, 1);
      await loadData();
      setSelectedRoom(null);
    } catch (error) {
      alert("Failed to allocate room: " + error.message);
    }
  };

  // Format rooms with occupants
  const formattedRooms = rooms.map(room => ({
    ...room,
    occupants: students.filter(s => s.roomId === room.id).map(s => s.id)
  }));

  // Students available for allocation
  const unallocatedStudents = students.filter(s => s.status === "unassigned" || s.status === "pending");

  if (loading) {
    return (
      <>
        <Topbar title="Rooms" subtitle="Loading..." />
        <div className="p-8 text-center text-gray-500">Loading rooms...</div>
      </>
    );
  }

  return (
    <>
      <Topbar title="Rooms" subtitle="Room occupancy and bed management" />
      <div className="p-8">
        <div className="grid grid-cols-3 gap-4">
          {formattedRooms.map(room => (
            <RoomTile key={room.id} room={room} onClick={handleRoomClick} />
          ))}
        </div>
      </div>

      {selectedRoom && (
        <AssignModal
          student={unallocatedStudents[0] || { id: 0, name: "No students available", email: "", preferredType: "" }}
          rooms={formattedRooms}
          onClose={() => setSelectedRoom(null)}
          onAssign={handleAssign}
        />
      )}
    </>
  );
}*/
// src/pages/Rooms.jsx
/*import { useState, useEffect } from "react";
import Topbar from "../components/Topbar";
import RoomTile from "../components/RoomTile";
import AssignModal from "../components/AssignModal";
import { getRooms, getStudents, allocateRoom } from "../services/api";

export default function Rooms() {
  const [rooms, setRooms] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [roomsRes, studentsRes] = await Promise.all([
        getRooms(),
        getStudents()
      ]);
      setRooms(roomsRes.data || []);
      setStudents(studentsRes.data || []);
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleRoomClick = (room) => {
    setSelectedRoom(room);
  };

  const handleAssign = async (student, roomId) => {
    try {
      await allocateRoom(student.id, roomId, 1);
      await loadData();
      setSelectedRoom(null);
    } catch (error) {
      alert("Failed to allocate room: " + error.message);
    }
  };

  // Format rooms with occupant data
  const formattedRooms = rooms.map(room => {
    // Find students in this room
    const roomStudents = students.filter(s => s.roomId === room.id);
    // Get student names for each bed position
    const occupantNames = roomStudents.map(s => s.name);
    // Get student IDs for each bed position
    const occupants = roomStudents.map(s => s.id);
    
    return {
      ...room,
      occupants: occupants,
      occupantNames: occupantNames
    };
  });

  const unallocatedStudents = students.filter(s => s.status === "unassigned" || s.status === "pending");

  if (loading) {
    return (
      <>
        <Topbar title="Rooms" subtitle="Loading..." />
        <div className="p-8 text-center text-gray-500">Loading rooms...</div>
      </>
    );
  }

  return (
    <>
      <Topbar title="Rooms" subtitle="Room occupancy and bed management" />
      <div className="p-8">
        <div className="grid grid-cols-3 gap-4">
          {formattedRooms.map(room => (
            <RoomTile key={room.id} room={room} onClick={handleRoomClick} />
          ))}
        </div>
      </div>

      {selectedRoom && (
        <AssignModal
          student={unallocatedStudents[0] || { id: 0, name: "No students available", email: "", preferredType: "" }}
          rooms={formattedRooms}
          onClose={() => setSelectedRoom(null)}
          onAssign={handleAssign}
        />
      )}
    </>
  );
}
*/


//new addtion at 11:33
/*const formattedRooms = rooms.map(room => {
  const roomStudents = students.filter(s => s.roomId === room.id);
  const occupantNames = roomStudents.map(s => s.name);
  const occupants = roomStudents.map(s => s.id);
  
  return {
    ...room,
    id: room.id || room.roomNumber,  // ✅ Use roomNumber as fallback
    occupants: occupants,
    occupantNames: occupantNames
  };
});*/

// src/pages/Rooms.jsx
/*import { useState, useEffect } from "react";
import Topbar from "../components/Topbar";
import RoomTile from "../components/RoomTile";
import AssignModal from "../components/AssignModal";
import { getRooms, getStudents, allocateRoom } from "../services/api";

export default function Rooms() {
  const [rooms, setRooms] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [roomsRes, studentsRes] = await Promise.all([
        getRooms(),
        getStudents()
      ]);
      setRooms(roomsRes.data || []);
      setStudents(studentsRes.data || []);
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleRoomClick = (room) => {
    setSelectedRoom(room);
  };

  const handleAssign = async (student, roomId) => {
    try {
      await allocateRoom(student.id, roomId, 1);
      await loadData();
      setSelectedRoom(null);
    } catch (error) {
      alert("Failed to allocate room: " + error.message);
    }
  };

  // Format rooms with occupant data
  const formattedRooms = rooms.map(room => {
    const roomStudents = students.filter(s => s.roomId === room.id);
    const occupantNames = roomStudents.map(s => s.name);
    const occupants = roomStudents.map(s => s.id);
    return {
      ...room,
      occupants: occupants,
      occupantNames: occupantNames
    };
  });

  const unallocatedStudents = students.filter(s => s.status === "unassigned" || s.status === "pending");

  if (loading) {
    return (
      <>
        <Topbar title="Rooms" subtitle="Loading..." />
        <div className="p-8 text-center text-gray-500">Loading rooms...</div>
      </>
    );
  }

  return (
    <>
      <Topbar title="Rooms" subtitle="Room occupancy and bed management" />
      <div className="p-8">
        <div className="grid grid-cols-3 gap-4">
          {formattedRooms.map(room => (
            <RoomTile key={room.id} room={room} onClick={handleRoomClick} />
          ))}
        </div>
      </div>

      {selectedRoom && (
        <AssignModal
          student={unallocatedStudents[0] || { id: 0, name: "No students available", email: "", preferredType: "" }}
          rooms={formattedRooms}
          onClose={() => setSelectedRoom(null)}
          onAssign={handleAssign}
        />
      )}
    </>
  );
}*/


//test for admin view
// src/pages/Rooms.jsx
/*import { useState } from "react";
import Topbar from "../components/Topbar";
import RoomTile from "../components/RoomTile";
import AssignModal from "../components/AssignModal";
import AdminView from "../components/AdminView";
import { useHostelData } from "../context/HostelDataContext";

export default function Rooms() {
  const [role, setRole] = useState("admin");
  const { state } = useHostelData();
  const { rooms, students } = state;

  const [selectedRoom, setSelectedRoom] = useState(null);

  const handleRoomClick = (room) => {
    setSelectedRoom(room);
  };

  const handleAssign = (student, roomId) => {
    // Handle allocation
    setSelectedRoom(null);
  };

  const formattedRooms = rooms.map(room => ({
    ...room,
    occupants: students.filter(s => s.roomId === room.id).map(s => s.id)
  }));

  return (
    <>
      <Topbar 
        title="Rooms" 
        subtitle="Room occupancy and bed management"
        role={role}
        onRoleChange={setRole}
        showRoleSwitch={true}
      />
      
      {role === "admin" ? (
        <AdminView />
      ) : (
        <div className="p-8">
          <div className="grid grid-cols-3 gap-4">
            {formattedRooms.map(room => (
              <RoomTile key={room.id} room={room} onClick={handleRoomClick} />
            ))}
          </div>
          {selectedRoom && (
            <AssignModal
              student={{ id: 0, name: "Select Student", email: "", preferredType: "" }}
              rooms={formattedRooms}
              onClose={() => setSelectedRoom(null)}
              onAssign={handleAssign}
            />
          )}
        </div>
      )}
    </>
  );
}*/

//changes at 11:53
// src/pages/Rooms.jsx
/*import { useState } from "react";
import Topbar from "../components/Topbar";
import RoomTile from "../components/RoomTile";
import AssignModal from "../components/AssignModal";
import AdminView from "../components/AdminView";
import { useHostelData } from "../context/HostelDataContext";

export default function Rooms() {
  const [role, setRole] = useState("admin");
  const { state } = useHostelData();
  const { rooms, students } = state;

  const [selectedRoom, setSelectedRoom] = useState(null);

  const handleRoomClick = (room) => {
    setSelectedRoom(room);
  };

  const handleAssign = (student, roomId) => {
    // Handle allocation
    setSelectedRoom(null);
  };

  const formattedRooms = rooms.map(room => ({
    ...room,
    occupants: students.filter(s => s.roomId === room.id).map(s => s.id)
  }));

  return (
    <>
      <Topbar 
        title="Rooms" 
        subtitle="Room occupancy and bed management"
        role={role}
        onRoleChange={setRole}
        showRoleSwitch={true}
      />
      
      {role === "admin" ? (
        <AdminView />
      ) : (
        <div className="p-8">
          <div className="grid grid-cols-3 gap-4">
            {formattedRooms.map(room => (
              <RoomTile key={room.id} room={room} onClick={handleRoomClick} />
            ))}
          </div>
          {selectedRoom && (
            <AssignModal
              student={{ id: 0, name: "Select Student", email: "", preferredType: "" }}
              rooms={formattedRooms}
              onClose={() => setSelectedRoom(null)}
              onAssign={handleAssign}
            />
          )}
        </div>
      )}
    </>
  );
}*/
// changes at 12:00

// src/pages/Rooms.jsx
import { useState, useEffect } from "react";
import Topbar from "../components/Topbar";
import RoomTile from "../components/RoomTile";
import AssignModal from "../components/AssignModal";
import { getRooms, getStudents, allocateRoom } from "../services/api";

export default function Rooms() {
  const [rooms, setRooms] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [roomsRes, studentsRes] = await Promise.all([
        getRooms(),
        getStudents()
      ]);
      setRooms(roomsRes.data || []);
      setStudents(studentsRes.data || []);
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleRoomClick = (room) => {
    setSelectedRoom(room);
  };

  const handleAssign = async (student, roomId) => {
    try {
      await allocateRoom(student.id, roomId, 1);
      await loadData();
      setSelectedRoom(null);
    } catch (error) {
      alert("Failed to allocate room: " + error.message);
    }
  };

  // Format rooms with occupant names
  const formattedRooms = rooms.map(room => {
    // Find students in this room
    const roomStudents = students.filter(s => s.roomId === room.id);
    // Get student names for each bed position
    const occupantNames = roomStudents.map(s => s.name);
    // Get student IDs for each bed position
    const occupants = roomStudents.map(s => s.id);
    
    return {
      ...room,
      occupants: occupants,
      occupantNames: occupantNames
    };
  });

  const unallocatedStudents = students.filter(s => s.status === "unassigned" || s.status === "pending");

  if (loading) {
    return (
      <>
        <Topbar title="Rooms" subtitle="Loading..." />
        <div className="p-8 text-center text-gray-500">Loading rooms...</div>
      </>
    );
  }

  return (
    <>
      <Topbar title="Rooms" subtitle="Room occupancy and bed management" />
      <div className="p-8">
        <div className="grid grid-cols-3 gap-4">
          {formattedRooms.map(room => (
            <RoomTile key={room.id} room={room} onClick={handleRoomClick} />
          ))}
        </div>
      </div>

      {selectedRoom && (
        <AssignModal
          student={unallocatedStudents[0] || { id: 0, name: "No students available", email: "", preferredType: "" }}
          rooms={formattedRooms}
          onClose={() => setSelectedRoom(null)}
          onAssign={handleAssign}
        />
      )}
    </>
  );
}