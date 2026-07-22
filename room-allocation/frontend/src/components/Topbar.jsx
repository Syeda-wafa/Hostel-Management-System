/*import { Bell, ShieldCheck, Users } from "lucide-react";

export default function Topbar({ title, subtitle, role, onRoleChange, showRoleSwitch = false }) {
  return (
    <div className="flex items-center justify-between px-8 py-5 border-b border-white/5">
      <div>
        <h1 className="text-white text-lg font-semibold">{title}</h1>
        {subtitle && <p className="text-xs text-gray-500">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-3">
        {showRoleSwitch && (
          <div className="flex bg-[#141418] border border-white/10 rounded-lg p-1">
            <button
              onClick={() => onRoleChange("admin")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                role === "admin" ? "bg-indigo-500 text-white" : "text-gray-400"
              }`}
            >
              <ShieldCheck size={14} /> Admin
            </button>
            <button
              onClick={() => onRoleChange("student")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                role === "student" ? "bg-indigo-500 text-white" : "text-gray-400"
              }`}
            >
              <Users size={14} /> Student
            </button>
          </div>
        )}
        <button className="w-9 h-9 rounded-lg bg-[#141418] border border-white/10 flex items-center justify-center text-gray-400">
          <Bell size={16} />
        </button>
      </div>
    </div>
  );
}*/



// new additon at 11:40

// src/components/Topbar.jsx
import { Bell, ShieldCheck, Users } from "lucide-react";

export default function Topbar({ 
  title, 
  subtitle, 
  role, 
  onRoleChange, 
  showRoleSwitch = false 
}) {
  return (
    <div className="flex items-center justify-between px-8 py-5 border-b border-white/5">
      <div>
        <h1 className="text-white text-lg font-semibold">{title}</h1>
        {subtitle && <p className="text-xs text-gray-500">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-3">
        {showRoleSwitch && (
          <div className="flex bg-[#141418] border border-white/10 rounded-lg p-1">
            <button
              onClick={() => onRoleChange("admin")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                role === "admin" ? "bg-indigo-500 text-white" : "text-gray-400 hover:text-white"
              }`}
            >
              <ShieldCheck size={14} /> Admin
            </button>
            <button
              onClick={() => onRoleChange("student")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                role === "student" ? "bg-indigo-500 text-white" : "text-gray-400 hover:text-white"
              }`}
            >
              <Users size={14} /> Student
            </button>
          </div>
        )}
        <button className="w-9 h-9 rounded-lg bg-[#141418] border border-white/10 flex items-center justify-center text-gray-400">
          <Bell size={16} />
        </button>
      </div>
    </div>
  );
}
