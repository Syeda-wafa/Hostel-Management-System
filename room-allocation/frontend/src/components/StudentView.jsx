// src/components/StudentView.jsx
import { useState, useEffect } from "react";
import { DoorOpen, Mail, Clock } from "lucide-react";
import StatusPill from "./StatusPill";
import { getStudents, requestAllocation } from "../services/api";

export default function StudentView() {
  const [students, setStudents] = useState([]);
  const [email, setEmail] = useState("");
  const [found, setFound] = useState(null);
  const [error, setError] = useState("");
  const [preferredType, setPreferredType] = useState("Double");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const response = await getStudents();
      if (response.success) {
        setStudents(response.data);
      }
    } catch (error) {
      console.error("Error loading data:", error);
    }
  };

  async function lookup() {
    if (!email.trim()) {
      setError("Please enter an email address");
      return;
    }

    setLoading(true);
    setError("");
    setMessage(null);
    
    try {
      const match = students.find(s => s.email.toLowerCase() === email.trim().toLowerCase());
      if (!match) {
        setError("No student found with that email. Check with your admin.");
        setFound(null);
        return;
      }
      setFound(match.id);
    } catch (error) {
      setError("An error occurred. Please try again.");
      setFound(null);
    } finally {
      setLoading(false);
    }
  }

  const student = found ? students.find(s => s.id === found) : null;

  async function handleRequestAllocation() {
    if (!student) return;
    
    try {
      setLoading(true);
      setMessage(null);
      const response = await requestAllocation(student.id, preferredType);
      
      if (response.success) {
        setMessage({ type: 'success', text: response.message });
        await loadData();
        setFound(student.id);
      } else {
        setMessage({ type: 'error', text: response.message });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to submit request' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-xl mx-auto mt-10">
      <div className="text-center mb-6">
        <div className="w-12 h-12 rounded-xl bg-indigo-500/15 text-indigo-400 flex items-center justify-center mx-auto mb-3">
          <DoorOpen size={22} />
        </div>
        <h2 className="text-white text-lg font-semibold">Check your room allocation</h2>
        <p className="text-gray-500 text-sm mt-1">Enter your registered email to view or request your room.</p>
      </div>

      <div className="flex gap-2">
        <div className="flex-1 flex items-center gap-2 bg-[#141418] border border-white/10 rounded-lg px-3">
          <Mail size={15} className="text-gray-500" />
          <input
            value={email}
            onChange={e => setEmail(e.target.value)}
            onKeyDown={e => e.key === "Enter" && lookup()}
            placeholder="you@safex.edu.pk"
            className="w-full bg-transparent py-2.5 text-sm text-white outline-none"
            disabled={loading}
          />
        </div>
        <button 
          onClick={lookup} 
          disabled={loading}
          className="px-4 rounded-lg bg-indigo-500 hover:bg-indigo-600 text-white text-sm font-medium disabled:opacity-50"
        >
          {loading ? 'Checking...' : 'Check'}
        </button>
      </div>
      {error && <div className="text-xs text-red-400 mt-2">{error}</div>}
      {message && (
        <div className={`mt-3 p-2 rounded-lg text-sm ${
          message.type === 'success' 
            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
            : 'bg-red-500/10 text-red-400 border border-red-500/20'
        }`}>
          {message.text}
        </div>
      )}

      {student && (
        <div className="mt-6 bg-[#141418] border border-white/5 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-white font-medium">{student.name}</div>
              <div className="text-xs text-gray-500">{student.email}</div>
            </div>
            <StatusPill status={student.status} />
          </div>

          {student.status === "allocated" && (
            <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-4 flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
                <DoorOpen size={18} />
              </div>
              <div>
                <div className="text-white font-semibold">Room {student.roomId}</div>
                <div className="text-xs text-gray-400">Occupied · {student.preferredType || 'Double'} Room</div>
              </div>
            </div>
          )}

          {student.status === "pending" && (
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-4 flex items-center gap-3">
              <Clock size={18} className="text-amber-400" />
              <div className="text-sm text-amber-300">
                Your request for a {student.preferredType} room is awaiting admin approval.
              </div>
            </div>
          )}

          {student.status === "unassigned" && (
            <div className="space-y-3">
              <div className="text-sm text-gray-400">You don't have a room yet. Submit a request and the admin will allocate one.</div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Preferred room type</label>
                <select
                  value={preferredType}
                  onChange={e => setPreferredType(e.target.value)}
                  className="w-full bg-[#0d0d10] border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-indigo-500"
                  disabled={loading}
                >
                  <option value="Single">Single</option>
                  <option value="Double">Double</option>
                  <option value="Triple">Triple</option>
                </select>
              </div>
              <button
                onClick={handleRequestAllocation}
                disabled={loading}
                className="w-full bg-indigo-500 hover:bg-indigo-600 disabled:bg-white/10 disabled:text-gray-500 text-white text-sm font-medium py-2 rounded-lg transition-colors"
              >
                {loading ? 'Submitting...' : 'Request room allocation'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}