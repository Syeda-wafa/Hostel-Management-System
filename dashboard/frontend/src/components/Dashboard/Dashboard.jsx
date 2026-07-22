import React, { useState, useEffect } from "react";
import {
  LayoutDashboard,
  Users,
  DoorOpen,
  Wallet,
  Package,
  CalendarCheck,
  UserCheck,
  MessageSquareWarning,
  Megaphone,
  BarChart3,
  Settings,
  Search,
  Bell,
  Moon,
  ChevronDown,
  BedDouble,
  GraduationCap,
  Banknote,
  Clock,
  MessageSquareText,
} from "lucide-react";
import "./Dashboard.css";

const API_BASE = "http://localhost:5000/api/dashboard";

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

const roomColors = ["#8B7CF6", "#3DDC97"];

function formatCurrency(value) {
  return `Rs ${Number(value).toLocaleString()}`;
}

function formatTime(isoString) {
  if (!isoString) return "";
  const d = new Date(isoString);
  if (isNaN(d.getTime())) return isoString;
  return d.toLocaleString("en-US", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export default function Dashboard() {
  const [active, setActive] = useState("dashboard");

  const [summary, setSummary] = useState(null);
  const [activities, setActivities] = useState([]);
  const [feeChartData, setFeeChartData] = useState([]);
  const [roomData, setRoomData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    Promise.all([
      fetch(`${API_BASE}/summary`).then((res) => res.json()),
      fetch(`${API_BASE}/activities`).then((res) => res.json()),
      fetch(`${API_BASE}/fee-overview`).then((res) => res.json()),
      fetch(`${API_BASE}/rooms-overview`).then((res) => res.json()),
    ])
      .then(([summaryData, activitiesData, feeData, roomsData]) => {
        setSummary(summaryData);
        setActivities(activitiesData);
        setFeeChartData(feeData);
        setRoomData([
          { name: "Occupied", value: roomsData.occupied },
          { name: "Available", value: roomsData.available },
        ]);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to load dashboard data:", err);
        setError("Could not load dashboard data. Is the Flask backend running on port 5000?");
        setLoading(false);
      });
  }, []);

  const statCards = summary
    ? [
        {
          label: "Total rooms",
          value: summary.total_rooms,
          icon: DoorOpen,
          tint: "tint-purple",
        },
        {
          label: "Total students",
          value: summary.total_students,
          icon: GraduationCap,
          tint: "tint-blue",
        },
        {
          label: "Fee collected",
          value: formatCurrency(summary.fee_collected),
          icon: Banknote,
          tint: "tint-green",
        },
        {
          label: "Fee pending",
          value: formatCurrency(summary.fee_pending),
          icon: Wallet,
          tint: "tint-amber",
        },
        {
          label: "Total complaints",
          value: summary.total_complaints,
          icon: MessageSquareWarning,
          tint: "tint-pink",
        },
      ]
    : [];

  const maxChartValue = feeChartData.length
    ? Math.max(...feeChartData.map((d) => Math.max(d.collected, d.pending)), 1)
    : 1;

  return (
    <div className="hms-shell">
      <aside className="hms-sidebar">
        <div className="hms-brand">
          <div className="hms-brand-mark">H</div>
          <span>Hostel MS</span>
        </div>

        <nav className="hms-nav">
          <p className="hms-nav-label">Main</p>
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = active === item.key;
            return (
              <button
                key={item.key}
                className={`hms-nav-item ${isActive ? "is-active" : ""}`}
                onClick={() => setActive(item.key)}
              >
                <Icon size={18} strokeWidth={1.8} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      <main className="hms-main">
        <header className="hms-topbar">
          <div className="hms-search">
            <Search size={16} strokeWidth={1.8} />
            <input placeholder="Search students, rooms, complaints..." />
          </div>

          <div className="hms-topbar-actions">
            <button className="hms-icon-btn" aria-label="Toggle theme">
              <Moon size={18} strokeWidth={1.8} />
            </button>
            <button className="hms-icon-btn" aria-label="Notifications">
              <Bell size={18} strokeWidth={1.8} />
            </button>
            <div className="hms-profile">
              <div className="hms-avatar">A</div>
              <div className="hms-profile-text">
                <span className="hms-profile-name">Admin</span>
                <span className="hms-profile-role">Warden</span>
              </div>
              <ChevronDown size={16} strokeWidth={1.8} />
            </div>
          </div>
        </header>

        <section className="hms-content">
          <div className="hms-welcome">
            <h1>Welcome back, Admin</h1>
            <p>Here's what's happening across the hostel today.</p>
          </div>

          {loading && <p className="hms-cell-muted">Loading dashboard data...</p>}
          {error && <p style={{ color: "#f08282" }}>{error}</p>}

          {!loading && !error && (
          <>
          <div className="hms-stats-row">
            {statCards.map((card) => {
              const Icon = card.icon;
              return (
                <div className="hms-stat-card" key={card.label}>
                  <div className={`hms-stat-icon ${card.tint}`}>
                    <Icon size={20} strokeWidth={1.8} />
                  </div>
                  <div className="hms-stat-text">
                    <p className="hms-stat-value">{card.value}</p>
                    <p className="hms-stat-label">{card.label}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="hms-overview-row">
            <div className="hms-panel hms-activities">
              <div className="hms-panel-header">
                <h2>Recent activities</h2>
              </div>
              <ul className="hms-activity-list">
                {activities.map((a, i) => (
                  <li key={i}>
                    <span className="hms-activity-dot" />
                    <div>
                      <p className="hms-activity-text">{a.activity_text}</p>
                      <span className="hms-activity-time">
                        <Clock size={12} strokeWidth={1.8} /> {formatTime(a.activity_time)}
                      </span>
                    </div>
                  </li>
                ))}
                {activities.length === 0 && (
                  <li className="hms-cell-muted">No recent activity yet.</li>
                )}
              </ul>
            </div>

            <div className="hms-panel hms-fee-chart">
              <div className="hms-panel-header">
                <h2>Fee collection overview</h2>
                <span className="hms-panel-tag">By due date</span>
              </div>
              <div style={{ width: "100%", height: 220 }}>
                <svg viewBox="0 0 700 220" width="100%" height="100%" preserveAspectRatio="none">
                  {feeChartData.map((d, i) => {
                    const barWidth = 28;
                    const gap = 700 / feeChartData.length;
                    const x = i * gap + gap / 2 - barWidth;
                    const collectedH = (d.collected / maxChartValue) * 160;
                    const pendingH = (d.pending / maxChartValue) * 160;
                    return (
                      <g key={d.day}>
                        <rect
                          x={x}
                          y={180 - collectedH}
                          width={barWidth}
                          height={collectedH}
                          rx="3"
                          fill="#8B7CF6"
                        />
                        <rect
                          x={x + barWidth + 4}
                          y={180 - pendingH}
                          width={barWidth}
                          height={pendingH}
                          rx="3"
                          fill="#E8845F"
                        />
                        <text
                          x={x + barWidth}
                          y={200}
                          fontSize="11"
                          fill="#8a8a94"
                          textAnchor="middle"
                        >
                          {d.day}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
              <div className="hms-chart-legend">
                <span><i className="hms-legend-dot" style={{ background: "#8B7CF6" }} />Collected</span>
                <span><i className="hms-legend-dot" style={{ background: "#E8845F" }} />Pending</span>
              </div>
            </div>

            <div className="hms-panel hms-room-overview">
              <div className="hms-panel-header">
                <h2>Rooms overview</h2>
              </div>
              <div style={{ width: "100%", height: 180, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <svg viewBox="0 0 160 160" width="140" height="140">
                  {(() => {
                    const total = roomData.reduce((s, r) => s + r.value, 0) || 1;
                    const radius = 60;
                    const circumference = 2 * Math.PI * radius;
                    let offsetAcc = 0;
                    return roomData.map((entry, index) => {
                      const fraction = entry.value / total;
                      const dash = fraction * circumference;
                      const gapLen = circumference - dash;
                      const rotation = (offsetAcc / total) * 360 - 90;
                      offsetAcc += entry.value;
                      return (
                        <circle
                          key={entry.name}
                          cx="80"
                          cy="80"
                          r={radius}
                          fill="none"
                          stroke={roomColors[index]}
                          strokeWidth="20"
                          strokeDasharray={`${dash} ${gapLen}`}
                          transform={`rotate(${rotation} 80 80)`}
                        />
                      );
                    });
                  })()}
                </svg>
              </div>
              <div className="hms-room-legend">
                {roomData.map((entry, index) => (
                  <div className="hms-legend-item" key={entry.name}>
                    <span
                      className="hms-legend-dot"
                      style={{ background: roomColors[index] }}
                    />
                    <span>{entry.name}</span>
                    <strong>{entry.value}</strong>
                  </div>
                ))}
              </div>
            </div>
          </div>
          </>
          )}
        </section>
      </main>
    </div>
  );
}