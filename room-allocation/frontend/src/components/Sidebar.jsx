// src/components/Sidebar.jsx
import { NavLink } from "react-router-dom";
import {
  LayoutGrid, Users, DoorOpen, Wallet, CalendarCheck, UserCheck2,
  MessageSquare, Megaphone, BarChart3, Settings,
} from "lucide-react";

const navItems = [
  { icon: LayoutGrid, label: "Dashboard", to: "/" },
  { icon: Users, label: "Students", to: "/students" },
  { icon: DoorOpen, label: "Rooms", to: "/rooms" },
  { icon: Wallet, label: "Fees", to: "/fees" },
  { icon: CalendarCheck, label: "Attendance", to: "/attendance" },
  { icon: UserCheck2, label: "Visitors", to: "/visitors" },
  { icon: MessageSquare, label: "Complaints", to: "/complaints" },
  { icon: Megaphone, label: "Notice board", to: "/notice-board" },
  { icon: BarChart3, label: "Reports", to: "/reports" },
  { icon: Settings, label: "Settings", to: "/settings" },
];

export default function Sidebar() {
  return (
    <div className="w-64 shrink-0 bg-[#0a0a0c] border-r border-white/5 flex flex-col h-full">
      <div className="flex items-center gap-2 px-5 py-5">
        <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center font-semibold text-white">H</div>
        <span className="text-white font-medium">Hostel MS</span>
      </div>
      <div className="px-5 text-[11px] tracking-wider text-gray-500 font-medium mb-2">MAIN</div>
      <nav className="flex-1 px-3 space-y-0.5">
        {navItems.map(({ icon: Icon, label, to }) => (
          <NavLink
            key={label}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm cursor-pointer transition-colors ${
                isActive ? "bg-indigo-500 text-white" : "text-gray-400 hover:bg-white/5 hover:text-gray-200"
              }`
            }
          >
            <Icon size={17} />
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}