import React from "react";
import { Search, Bell, Moon, ChevronDown } from "lucide-react";
import "./Layout.css";

function Topbar() {
  return (
    <header className="hms-topbar">
      <div className="hms-search">
        <Search size={16} />
        <input type="text" placeholder="Search inventory..." />
      </div>

      <div className="hms-topbar-actions">
        <button className="hms-icon-btn">
          <Moon size={18} />
        </button>

        <button className="hms-icon-btn">
          <Bell size={18} />
        </button>

        <div className="hms-profile">
          <div className="hms-avatar">A</div>

          <div className="hms-profile-text">
            <span className="hms-profile-name">Admin</span>

            <span className="hms-profile-role">Hostel Manager</span>
          </div>

          <ChevronDown size={16} />
        </div>
      </div>
    </header>
  );
}

export default Topbar;
