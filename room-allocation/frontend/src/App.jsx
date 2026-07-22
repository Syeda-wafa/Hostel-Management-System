// src/App.jsx
/*import StudentView from './components/StudentView';

function App() {
    return (
        <div className="min-h-screen bg-[#0d0d10]">
            <nav className="bg-[#141418] border-b border-white/5 p-4">
                <div className="max-w-7xl mx-auto">
                    <h1 className="text-white font-bold text-xl">🏠 Hostel Management System</h1>
                </div>
            </nav>
            <StudentView />
        </div>
    );
}

export default App;*/
// src/App.jsx
// src/App.jsx
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import Students from "./pages/Students";
import Rooms from "./pages/Rooms";
import Fees from "./pages/Fees";
import Attendance from "./pages/Attendance";
import Visitors from "./pages/Visitors";
import Complaints from "./pages/Complaints";
import NoticeBoard from "./pages/NoticeBoard";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";

function App() {
  return (
    <Router>
      <div className="flex h-screen bg-[#0d0d10]">
        <Sidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/students" element={<Students />} />
              <Route path="/rooms" element={<Rooms />} />
              <Route path="/fees" element={<Fees />} />
              <Route path="/attendance" element={<Attendance />} />
              <Route path="/visitors" element={<Visitors />} />
              <Route path="/complaints" element={<Complaints />} />
              <Route path="/notice-board" element={<NoticeBoard />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/settings" element={<Settings />} />
            </Routes>
          </div>
        </div>
      </div>
    </Router>
  );
}

export default App;