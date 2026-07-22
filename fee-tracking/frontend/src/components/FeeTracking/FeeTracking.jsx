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
  Plus,
  X,
} from "lucide-react";
import "./FeeTracking.css";

const API_BASE = "http://localhost:5001/api";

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

const statusStyles = {
  paid: { label: "Paid", className: "badge-success" },
  pending: { label: "Pending", className: "badge-warning" },
  overdue: { label: "Overdue", className: "badge-danger" },
};

// Matches the DB's CHECK constraint on payment_method — must stay lowercase
const paymentMethods = [
  { value: "cash", label: "Cash" },
  { value: "card", label: "Card" },
  { value: "bank_transfer", label: "Bank Transfer" },
  { value: "online", label: "Online" },
];

function formatCurrency(value) {
  return `Rs ${Number(value).toLocaleString()}`;
}

export default function FeeTracking() {
  const [payments, setPayments] = useState([]);
  const [residents, setResidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [filterStatus, setFilterStatus] = useState("all");

  const [form, setForm] = useState({
    resident_id: "",
    fee_type: "hostel",
    amount: "",
    fine_amount: "0",
    payment_method: "cash",
    due_date: "",
    payment_date: "",
    status: "pending",
  });

  function loadPayments() {
    return fetch(`${API_BASE}/fees`)
      .then((res) => res.json())
      .then((data) => setPayments(data));
  }

  useEffect(() => {
    Promise.all([
      loadPayments(),
      fetch(`${API_BASE}/residents`)
        .then((res) => res.json())
        .then((data) => setResidents(data)),
    ])
      .then(() => setLoading(false))
      .catch((err) => {
        console.error("Failed to load fee data:", err);
        setError("Could not load fee data. Is the Flask backend running on port 5001?");
        setLoading(false);
      });
  }, []);

  const totalCollected = payments
    .filter((p) => p.status === "paid")
    .reduce((sum, p) => sum + Number(p.amount) + Number(p.fine_amount), 0);

  const totalPending = payments
    .filter((p) => p.status === "pending")
    .reduce((sum, p) => sum + Number(p.amount), 0);

  const totalOverdue = payments
    .filter((p) => p.status === "overdue")
    .reduce((sum, p) => sum + Number(p.amount) + Number(p.fine_amount), 0);

  const visiblePayments =
    filterStatus === "all"
      ? payments
      : payments.filter((p) => p.status === filterStatus);

  function handleFormChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function handleAddPayment(e) {
    e.preventDefault();
    if (!form.resident_id || !form.amount || !form.due_date) return;

    const payload = {
      resident_id: Number(form.resident_id),
      fee_type: form.fee_type,
      amount: Number(form.amount),
      fine_amount: Number(form.fine_amount || 0),
      payment_method: form.status === "paid" ? form.payment_method : null,
      due_date: form.due_date,
      payment_date: form.status === "paid" ? form.payment_date || null : null,
      status: form.status,
    };

    fetch(`${API_BASE}/fees`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
      .then((res) => res.json())
      .then(() => {
        loadPayments(); // refresh table with the newly added row
        setShowForm(false);
        setForm({
          resident_id: "",
          fee_type: "hostel",
          amount: "",
          fine_amount: "0",
          payment_method: "cash",
          due_date: "",
          payment_date: "",
          status: "pending",
        });
      })
      .catch((err) => console.error("Failed to add payment:", err));
  }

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
            const isActive = item.key === "fees";
            return (
              <button
                key={item.key}
                className={`hms-nav-item ${isActive ? "is-active" : ""}`}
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
          <div className="hms-page-header">
            <div>
              <h1>Fee Tracking</h1>
              <p>Manage hostel and mess fee payments, dues, and reminders.</p>
            </div>
            <button className="hms-btn-primary" onClick={() => setShowForm(true)}>
              <Plus size={16} strokeWidth={2} />
              Add payment
            </button>
          </div>

          {loading && <p className="hms-cell-muted">Loading fee data...</p>}
          {error && <p style={{ color: "#f08282" }}>{error}</p>}

          {!loading && !error && (
          <>
          <div className="hms-stats-row hms-stats-row-3">
            <div className="hms-stat-card">
              <div className="hms-stat-icon tint-green">
                <Wallet size={20} strokeWidth={1.8} />
              </div>
              <div className="hms-stat-text">
                <p className="hms-stat-value">{formatCurrency(totalCollected)}</p>
                <p className="hms-stat-label">Total collected</p>
              </div>
            </div>
            <div className="hms-stat-card">
              <div className="hms-stat-icon tint-amber">
                <Wallet size={20} strokeWidth={1.8} />
              </div>
              <div className="hms-stat-text">
                <p className="hms-stat-value">{formatCurrency(totalPending)}</p>
                <p className="hms-stat-label">Pending</p>
              </div>
            </div>
            <div className="hms-stat-card">
              <div className="hms-stat-icon tint-pink">
                <Wallet size={20} strokeWidth={1.8} />
              </div>
              <div className="hms-stat-text">
                <p className="hms-stat-value">{formatCurrency(totalOverdue)}</p>
                <p className="hms-stat-label">Overdue</p>
              </div>
            </div>
          </div>

          <div className="hms-panel hms-table-panel">
            <div className="hms-panel-header">
              <h2>Payment records</h2>
              <div className="hms-filter-group">
                {["all", "paid", "pending", "overdue"].map((s) => (
                  <button
                    key={s}
                    className={`hms-filter-chip ${
                      filterStatus === s ? "is-active" : ""
                    }`}
                    onClick={() => setFilterStatus(s)}
                  >
                    {s === "all" ? "All" : statusStyles[s].label}
                  </button>
                ))}
              </div>
            </div>

            <div className="hms-table-wrap">
              <table className="hms-table">
                <thead>
                  <tr>
                    <th>Resident</th>
                    <th>Fee type</th>
                    <th>Amount</th>
                    <th>Fine</th>
                    <th>Payment method</th>
                    <th>Due date</th>
                    <th>Payment date</th>
                    <th>Collected by</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {visiblePayments.map((p) => (
                    <tr key={p.payment_id}>
                      <td>{p.resident_name}</td>
                      <td className="hms-cell-muted">{p.fee_type}</td>
                      <td>{formatCurrency(p.amount)}</td>
                      <td className="hms-cell-muted">
                        {p.fine_amount ? formatCurrency(p.fine_amount) : "-"}
                      </td>
                      <td className="hms-cell-muted">
                        {p.payment_method || "-"}
                      </td>
                      <td className="hms-cell-muted">{p.due_date}</td>
                      <td className="hms-cell-muted">
                        {p.payment_date || "-"}
                      </td>
                      <td className="hms-cell-muted">
                        {p.collected_by_name || "-"}
                      </td>
                      <td>
                        <span
                          className={`hms-badge ${
                            statusStyles[p.status].className
                          }`}
                        >
                          {statusStyles[p.status].label}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {visiblePayments.length === 0 && (
                    <tr>
                      <td colSpan={9} className="hms-empty-row">
                        No records for this filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
          </>
          )}
        </section>
      </main>

      {showForm && (
        <div className="hms-modal-overlay" onClick={() => setShowForm(false)}>
          <div className="hms-modal" onClick={(e) => e.stopPropagation()}>
            <div className="hms-modal-header">
              <h2>Add fee payment</h2>
              <button
                className="hms-icon-btn"
                onClick={() => setShowForm(false)}
                aria-label="Close"
              >
                <X size={18} strokeWidth={1.8} />
              </button>
            </div>

            <form className="hms-form" onSubmit={handleAddPayment}>
              <label>
                Resident
                <select
                  name="resident_id"
                  value={form.resident_id}
                  onChange={handleFormChange}
                  required
                >
                  <option value="">Select resident</option>
                  {residents.map((r) => (
                    <option key={r.resident_id} value={r.resident_id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </label>

              <div className="hms-form-row">
                <label>
                  Fee type
                  <select
                    name="fee_type"
                    value={form.fee_type}
                    onChange={handleFormChange}
                  >
                    <option value="hostel">Hostel</option>
                    <option value="mess">Mess</option>
                  </select>
                </label>

                <label>
                  Status
                  <select
                    name="status"
                    value={form.status}
                    onChange={handleFormChange}
                  >
                    <option value="pending">Pending</option>
                    <option value="paid">Paid</option>
                    <option value="overdue">Overdue</option>
                  </select>
                </label>
              </div>

              <div className="hms-form-row">
                <label>
                  Amount (Rs)
                  <input
                    type="number"
                    name="amount"
                    value={form.amount}
                    onChange={handleFormChange}
                    placeholder="15000"
                    required
                  />
                </label>

                <label>
                  Fine (Rs)
                  <input
                    type="number"
                    name="fine_amount"
                    value={form.fine_amount}
                    onChange={handleFormChange}
                    placeholder="0"
                  />
                </label>
              </div>

              <div className="hms-form-row">
                <label>
                  Due date
                  <input
                    type="date"
                    name="due_date"
                    value={form.due_date}
                    onChange={handleFormChange}
                    required
                  />
                </label>

                <label>
                  Payment date
                  <input
                    type="date"
                    name="payment_date"
                    value={form.payment_date}
                    onChange={handleFormChange}
                    disabled={form.status !== "paid"}
                  />
                </label>
              </div>

              {form.status === "paid" && (
                <label>
                  Payment method
                  <select
                    name="payment_method"
                    value={form.payment_method}
                    onChange={handleFormChange}
                  >
                    {paymentMethods.map((m) => (
                      <option key={m.value} value={m.value}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              <button type="submit" className="hms-btn-primary hms-btn-full">
                Save payment
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}