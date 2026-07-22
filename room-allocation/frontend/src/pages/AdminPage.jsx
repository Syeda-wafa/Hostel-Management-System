// src/pages/AdminPage.jsx
import AdminAllocation from '../components/AdminAllocation';

export default function AdminPage() {
    return (
        <div className="max-w-7xl mx-auto p-6">
            <h1 className="text-2xl text-white font-bold mb-6">🏠 Room Allocation Dashboard</h1>
            <AdminAllocation />
        </div>
    );
}