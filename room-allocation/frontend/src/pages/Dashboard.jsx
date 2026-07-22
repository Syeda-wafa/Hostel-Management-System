// src/pages/Dashboard.jsx
/*import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Building2, UserCheck2, DoorOpen, Clock, ArrowRight } from "lucide-react";
import Topbar from "../components/Topbar";
import StatCard from "../components/StatCard";
import StatusPill from "../components/StatusPill";
import { getStudents, getRooms } from "../services/api";


export default function Dashboard() {
  const [students, setStudents] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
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

  const allocatedCount = students.filter(s => s.status === "allocated").length;
  const pendingRequests = students.filter(s => s.status === "pending");
  const availableRooms = rooms.filter(r => !r.maintenance && r.available > 0);
  const recentStudents = [...students].slice(-5).reverse();

  if (loading) {
    return (
      <>
        <Topbar title="Dashboard" subtitle="Loading..." />
        <div className="p-8 text-center text-gray-500">Loading dashboard...</div>
      </>
    );
  }

  return (
    <>
      <Topbar title="Dashboard" subtitle="Overview of the hostel, live from the Room Allocation module" />
      <div className="p-8 space-y-6">
        <div className="grid grid-cols-4 gap-4">
          <StatCard icon={Building2} label="Total rooms" value={rooms.length} tint="bg-indigo-500/15 text-indigo-400" />
          <StatCard icon={UserCheck2} label="Allocated students" value={allocatedCount} tint="bg-emerald-500/15 text-emerald-400" />
          <StatCard icon={DoorOpen} label="Available rooms" value={availableRooms.length} tint="bg-blue-500/15 text-blue-400" />
          <StatCard icon={Clock} label="Pending requests" value={pendingRequests.length} tint="bg-amber-500/15 text-amber-400" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-[#141418] border border-white/5 rounded-xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3 border-b border-white/5">
              <span className="text-sm text-white font-medium">Pending allocation requests</span>
              <Link to="/rooms" className="flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300">
                Review in Rooms <ArrowRight size={13} />
              </Link>
            </div>
            {pendingRequests.length === 0 ? (
              <div className="p-6 text-center text-gray-500 text-sm">No pending requests. Everything's allocated.</div>
            ) : (
              <div className="divide-y divide-white/5">
                {pendingRequests.map(s => (
                  <div key={s.id} className="flex items-center justify-between px-5 py-3">
                    <div>
                      <div className="text-sm text-white">{s.name}</div>
                      <div className="text-xs text-gray-500">wants {s.preferredType} · requested {s.requestedOn}</div>
                    </div>
                    <StatusPill status={s.status} />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-[#141418] border border-white/5 rounded-xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3 border-b border-white/5">
              <span className="text-sm text-white font-medium">Recently added students</span>
              <Link to="/students" className="flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300">
                View all students <ArrowRight size={13} />
              </Link>
            </div>
            <div className="divide-y divide-white/5">
              {recentStudents.map(s => (
                <div key={s.id} className="flex items-center justify-between px-5 py-3">
                  <div>
                    <div className="text-sm text-white">{s.name}</div>
                    <div className="text-xs text-gray-500">{s.email}</div>
                  </div>
                  <StatusPill status={s.status} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}*/

// test for admin in case of failure activate the above one

// src/pages/Dashboard.jsx
import { useState } from "react";
import Topbar from "../components/Topbar";
import AdminView from "../components/AdminView";
import StudentView from "../components/StudentView";

export default function Dashboard() {
  const [role, setRole] = useState("admin");

  return (
    <>
      <Topbar 
        title="Dashboard" 
        subtitle="Overview of the hostel"
        role={role}
        onRoleChange={setRole}
        showRoleSwitch={true}
      />
      <div className="p-8">
        {role === "admin" ? <AdminView /> : <StudentView />}
      </div>
    </>
  );
}