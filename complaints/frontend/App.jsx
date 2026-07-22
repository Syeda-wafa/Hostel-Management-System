import { useState, useRef, useCallback } from "react";
import "./App.css";

// Vite proxies /api to Flask during development. Set VITE_API_BASE_URL only
// when the deployed frontend and API live on different domains.
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

export default function App() {
  const [role, setRole] = useState("admin"); // 'admin' | 'resident'
  const [screen, setScreen] = useState("login");
  const [authToken, setAuthToken] = useState("");
  const [resident, setResident] = useState(null);
  const [form, setForm] = useState({ id: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState(
    "Login endpoint not connected yet — Flask wiring comes next"
  );
  const [statusOk, setStatusOk] = useState(false);
  const [complaintForm, setComplaintForm] = useState({
    room_number: "",
    floor_number: "",
    category: "Maintenance",
    priority: "Medium",
    description: "",
  });
  const [complaints, setComplaints] = useState([]);
  const [complaintStatus, setComplaintStatus] = useState("");
  const [complaintOk, setComplaintOk] = useState(false);
  const [complaintSubmitting, setComplaintSubmitting] = useState(false);

  const rootRef = useRef(null);

  const handleChange = (field) => (e) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleComplaintChange = (field) => (e) =>
    setComplaintForm((current) => ({ ...current, [field]: e.target.value }));

  const loadComplaints = async (token) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/complaints/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not load complaints");
      setComplaints(data.complaints);
    } catch (error) {
      setComplaintOk(false);
      setComplaintStatus(error.message);
    }
  };

  // ---- mouse parallax --------------------------------------------------
  const handleMouseMove = useCallback((e) => {
    const el = rootRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5; // -0.5 .. 0.5
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty("--mx", `${nx * 24}px`);
    el.style.setProperty("--my", `${ny * 24}px`);
  }, []);

  // ---- THIS is where the Flask connection happens -----------------------
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatusMsg("Signing in…");

    // Admin    -> POST /api/auth/staff-login
    // Resident -> POST /api/auth/resident-login
    const endpoint = role === "admin" ? "/api/auth/staff-login" : "/api/auth/resident-login";

    try {
      const res = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: form.id, password: form.password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Invalid credentials");
      }

      setStatusOk(true);
      setStatusMsg(`Signed in as ${role} ✓`);
      setAuthToken(data.token);

      if (role === "resident") {
        setResident(data.resident);
        setComplaintForm((current) => ({
          ...current,
          room_number: String(data.resident.room_number ?? ""),
          floor_number: String(data.resident.floor_number ?? ""),
        }));
        setScreen("complaints");
        loadComplaints(data.token);
      }
    } catch (err) {
      setStatusOk(false);
      setStatusMsg(err.message || "Could not reach the server");
    } finally {
      setSubmitting(false);
    }
  };

  const handleComplaintSubmit = async (e) => {
    e.preventDefault();
    setComplaintSubmitting(true);
    setComplaintOk(false);
    setComplaintStatus("Submitting your complaint...");

    try {
      const response = await fetch(`${API_BASE_URL}/api/complaints`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(complaintForm),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Complaint could not be submitted");

      setComplaints((current) => [data.complaint, ...current]);
      setComplaintForm((current) => ({ ...current, description: "" }));
      setComplaintOk(true);
      setComplaintStatus(`Complaint #${data.complaint.id} submitted successfully`);
    } catch (error) {
      setComplaintOk(false);
      setComplaintStatus(error.message || "Could not reach the server");
    } finally {
      setComplaintSubmitting(false);
    }
  };

  const logout = () => {
    setAuthToken("");
    setResident(null);
    setComplaints([]);
    setComplaintStatus("");
    setForm({ id: "", password: "" });
    setScreen("login");
  };

  const isAdmin = role === "admin";

  if (screen === "complaints" && resident) {
    return (
      <div className="hx-root hx-root--complaints">
        <div className="hx-ribbon-wrap" aria-hidden="true">
          <div className="hx-complaint-glow" />
          <div className="hx-grain" />
          <div className="hx-vignette" />
        </div>

        <main className="cp-shell">
          <header className="cp-header">
            <div className="hx-logo cp-logo">
              <div className="hx-logo-mark">H</div>
              <span className="hx-logo-word">Hostel MS</span>
            </div>
            <div className="cp-user">
              <div>
                <strong>{resident.name}</strong>
                <span>Room {resident.room_number} · Floor {resident.floor_number}</span>
              </div>
              <button className="cp-logout" type="button" onClick={logout}>Sign out</button>
            </div>
          </header>

          <section className="cp-intro">
            <span className="cp-kicker">Resident support</span>
            <h1>Submit a complaint</h1>
            <p>Tell the hostel team what happened. You can track progress below after submitting.</p>
          </section>

          <div className="cp-grid">
            <section className="cp-card cp-form-card">
              <form onSubmit={handleComplaintSubmit}>
                <div className="cp-two-col">
                  <div className="hx-field">
                    <label className="hx-label" htmlFor="room-number">Room number</label>
                    <div className="hx-input-row">
                      <input id="room-number" className="hx-input" value={complaintForm.room_number} onChange={handleComplaintChange("room_number")} required />
                    </div>
                  </div>
                  <div className="hx-field">
                    <label className="hx-label" htmlFor="floor-number">Floor number</label>
                    <div className="hx-input-row">
                      <input id="floor-number" className="hx-input" type="number" min="1" value={complaintForm.floor_number} onChange={handleComplaintChange("floor_number")} required />
                    </div>
                  </div>
                </div>

                <div className="cp-two-col">
                  <div className="hx-field">
                    <label className="hx-label" htmlFor="complaint-category">Category</label>
                    <div className="hx-input-row">
                      <select id="complaint-category" className="hx-input cp-select" value={complaintForm.category} onChange={handleComplaintChange("category")}>
                        {['Maintenance', 'Cleanliness', 'Mess', 'Noise', 'Wifi', 'Security', 'Other'].map((category) => (
                          <option key={category} value={category}>{category}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="hx-field">
                    <label className="hx-label" htmlFor="complaint-priority">Priority</label>
                    <div className="hx-input-row">
                      <select id="complaint-priority" className="hx-input cp-select" value={complaintForm.priority} onChange={handleComplaintChange("priority")}>
                        {['Low', 'Medium', 'High'].map((priority) => (
                          <option key={priority} value={priority}>{priority}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="hx-field">
                  <label className="hx-label" htmlFor="complaint-description">What is the issue?</label>
                  <div className="hx-input-row">
                    <textarea id="complaint-description" className="hx-input cp-textarea" minLength="10" maxLength="4000" placeholder="Describe the problem clearly, including where and when it happened..." value={complaintForm.description} onChange={handleComplaintChange("description")} required />
                  </div>
                  <span className="cp-count">{complaintForm.description.length}/4000</span>
                </div>

                <button type="submit" className="hx-submit" disabled={complaintSubmitting}>
                  {complaintSubmitting ? "Submitting..." : "Submit complaint"}
                </button>
                {complaintStatus && (
                  <div className={`cp-message ${complaintOk ? "cp-message--ok" : "cp-message--error"}`} role="status">
                    {complaintStatus}
                  </div>
                )}
              </form>
            </section>

            <section className="cp-card cp-history">
              <div className="cp-history-head">
                <div>
                  <span className="cp-kicker">Your requests</span>
                  <h2>Complaint history</h2>
                </div>
                <span className="cp-total">{complaints.length}</span>
              </div>
              <div className="cp-list">
                {complaints.length === 0 ? (
                  <div className="cp-empty">You have not submitted any complaints yet.</div>
                ) : complaints.map((complaint) => (
                  <article className="cp-item" key={complaint.id}>
                    <div className="cp-item-top">
                      <strong>{complaint.title || `Complaint #${complaint.id}`}</strong>
                      <span className={`cp-badge cp-badge--${complaint.status}`}>{complaint.status}</span>
                    </div>
                    <div className="cp-item-meta">
                      <span className="cp-tag">{complaint.category}</span>
                      <span className={`cp-tag cp-tag--priority-${(complaint.priority || 'medium').toLowerCase()}`}>{complaint.priority} priority</span>
                    </div>
                    <p>{complaint.description}</p>
                    <time>{new Date(complaint.submitted_at).toLocaleString()}</time>
                    {complaint.remarks && <small>Staff note: {complaint.remarks}</small>}
                  </article>
                ))}
              </div>
            </section>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="hx-root" ref={rootRef} onMouseMove={handleMouseMove}>
      <div className="hx-ribbon-wrap">
        <svg
          className="hx-ribbon-svg"
          viewBox="0 0 1400 500"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="hx-grad-1" x1="0%" y1="0%" x2="100%" y2="60%">
              <stop offset="0%" stopColor="#2f6e67" stopOpacity="0.9" />
              <stop offset="55%" stopColor="#1a1c22" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#d9714a" stopOpacity="0.8" />
            </linearGradient>
            <linearGradient id="hx-grad-2" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#f2eee7" stopOpacity="0" />
              <stop offset="50%" stopColor="#f2eee7" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#f2eee7" stopOpacity="0" />
            </linearGradient>
            <filter id="hx-blur-1"><feGaussianBlur stdDeviation="22" /></filter>
            <filter id="hx-blur-2"><feGaussianBlur stdDeviation="4" /></filter>
          </defs>

          <path
            d="M -100 300 C 250 180, 450 400, 750 260 C 1000 150, 1150 320, 1500 200"
            fill="none"
            stroke="url(#hx-grad-1)"
            strokeWidth="140"
            strokeLinecap="round"
            filter="url(#hx-blur-1)"
          />
          <path
            d="M -100 280 C 250 160, 450 380, 750 240 C 1000 130, 1150 300, 1500 180"
            fill="none"
            stroke="url(#hx-grad-2)"
            strokeWidth="3"
            filter="url(#hx-blur-2)"
          />
        </svg>

        {[...Array(14)].map((_, i) => (
          <span
            key={i}
            className="hx-particle"
            style={{
              left: `${6 + i * 6.8}%`,
              animationDuration: `${9 + (i % 5) * 2.4}s`,
              animationDelay: `${i * 0.9}s`,
            }}
          />
        ))}

        <div className="hx-grain" />
        <div className="hx-vignette" />
      </div>

      <div className="hx-content">
        {/* LEFT: hero */}
        <section className="hx-hero">
          <div className="hx-logo">
            <div className="hx-logo-mark">H</div>
            <span className="hx-logo-word">Hostel MS</span>
          </div>

          <h1 className="hx-headline">
            <span className="hx-word hx-word--1">Welcome</span>{" "}
            <span className="hx-word hx-word--2">to</span>{" "}
            <span className="hx-word hx-word--3">your</span>{" "}
            <br />
            <span className="hx-word hx-word--accent">Hostel</span>
          </h1>

          <p className="hx-hero-sub">
            Rooms, fees, complaints and inventory, kept in one place for
            wardens, admins and residents alike. Sign in to pick up where
            you left off.
          </p>

          <a
            className="hx-hero-link"
            href="#"
            onClick={(e) => e.preventDefault()}
          >
            Learn how it works →
          </a>

          <div className="hx-chip hx-chip--rooms">
            <div className="hx-chip-icon hx-chip-icon--teal">🛏</div>
            <div>
              <div className="hx-chip-num">120+</div>
              <div className="hx-chip-label">Rooms managed</div>
            </div>
          </div>

          <div className="hx-chip hx-chip--residents">
            <div className="hx-chip-icon hx-chip-icon--ember">👥</div>
            <div>
              <div className="hx-chip-num">500+</div>
              <div className="hx-chip-label">Residents</div>
            </div>
          </div>

          <div className="hx-chip hx-chip--status">
            <div className="hx-chip-icon hx-chip-icon--teal">⚡</div>
            <div>
              <div className="hx-chip-num">24/7</div>
              <div className="hx-chip-label">Live status</div>
            </div>
          </div>
        </section>

        {/* RIGHT: card */}
        <section className="hx-card">
          <h2 className="hx-card-title">Sign in</h2>
          <p className="hx-card-desc">
            {isAdmin
              ? "For admins and floor wardens."
              : "For registered hostel residents."}
          </p>

          <div className="hx-toggle" data-role={role} role="radiogroup" aria-label="Login as">
            <div className="hx-toggle-highlight" />
            <button
              type="button"
              role="radio"
              aria-checked={isAdmin}
              className={`hx-toggle-btn ${isAdmin ? "hx-toggle-btn--active" : ""}`}
              onClick={() => setRole("admin")}
            >
              Admin
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={!isAdmin}
              className={`hx-toggle-btn ${!isAdmin ? "hx-toggle-btn--active" : ""}`}
              onClick={() => setRole("resident")}
            >
              Resident
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="hx-field">
              <label className="hx-label" htmlFor="hx-id">
                {isAdmin ? "Username" : "Resident username"}
              </label>
              <div className="hx-input-row">
                <input
                  id="hx-id"
                  className="hx-input"
                  type="text"
                  placeholder={isAdmin ? "e.g. warden_f1" : "e.g. ali.raza"}
                  value={form.id}
                  onChange={handleChange("id")}
                  autoComplete="username"
                  required
                />
              </div>
            </div>

            <div className="hx-field">
              <label className="hx-label" htmlFor="hx-pass">Password</label>
              <div className="hx-input-row">
                <input
                  id="hx-pass"
                  className="hx-input"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={handleChange("password")}
                  autoComplete="current-password"
                  required
                />
                <button type="button" className="hx-eye" onClick={() => setShowPassword((s) => !s)}>
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <button type="submit" className="hx-submit" disabled={submitting}>
              {submitting ? "Signing in…" : `Continue as ${isAdmin ? "admin" : "resident"}`}
            </button>

            <div className="hx-helprow">
              <a className="hx-link" href="#" onClick={(e) => e.preventDefault()}>Forgot password?</a>
              <a className="hx-link" href="#" onClick={(e) => e.preventDefault()}>Need help?</a>
            </div>
          </form>

          <div className="hx-status">
            <span className={`hx-status-dot ${statusOk ? "hx-status-dot--ok" : "hx-status-dot--error"}`} />
            {statusMsg}
          </div>
        </section>
      </div>
    </div>
  );
}