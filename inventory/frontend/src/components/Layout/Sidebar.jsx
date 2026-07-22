import React, { useState } from "react";
import {
  LayoutDashboard,
  Users,
  DoorOpen,
  Wallet,
  CalendarCheck,
  UserCheck,
  MessageSquareWarning,
  Megaphone,
  BarChart3,
  Settings,
  Package,
} from "lucide-react";
import "./Layout.css";

const menuItems = [
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { key: "students", label: "Students", icon: Users },
  { key: "rooms", label: "Rooms", icon: DoorOpen },
  { key: "fees", label: "Fees", icon: Wallet },
  { key: "inventory", label: "Inventory", icon: Package },
  { key: "attendance", label: "Attendance", icon: CalendarCheck },
  { key: "visitors", label: "Visitors", icon: UserCheck },
  { key: "complaints", label: "Complaints", icon: MessageSquareWarning },
  { key: "notices", label: "Notice board", icon: Megaphone },
  { key: "reports", label: "Reports", icon: BarChart3 },
  { key: "settings", label: "Settings", icon: Settings },
];

function Sidebar() {
  const [active, setActive] = useState("inventory");

  return (
    <aside className="hms-sidebar">
      <div className="hms-brand">
        <div className="hms-brand-mark">H</div>
        <span>Hostel MS</span>
      </div>

      <nav className="hms-nav">
        <p className="hms-nav-label">Main Menu</p>

        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.key}
              className={`hms-nav-item ${
                active === item.key ? "is-active" : ""
              }`}
              onClick={() => setActive(item.key)}
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
}

export default Sidebar;
