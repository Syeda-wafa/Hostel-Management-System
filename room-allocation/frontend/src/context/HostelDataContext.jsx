import { createContext, useContext, useState, useEffect } from "react";
import { getStudents, getRooms } from "../services/api";

const HostelDataContext = createContext(null);

export function HostelDataProvider({ children }) {
  const [state, setState] = useState({ students: [], rooms: [] });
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
      setState({
        students: studentsRes.data || [],
        rooms: roomsRes.data || []
      });
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <HostelDataContext.Provider value={{ state, setState, loading, loadData }}>
      {children}
    </HostelDataContext.Provider>
  );
}

export function useHostelData() {
  const ctx = useContext(HostelDataContext);
  if (!ctx) {
    throw new Error("useHostelData must be used within a HostelDataProvider");
  }
  return ctx;
}