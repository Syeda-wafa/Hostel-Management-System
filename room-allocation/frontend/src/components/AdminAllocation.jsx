// src/components/AdminAllocation.jsx
import { useState, useEffect } from 'react';
import { getStudents, getAvailableRooms, allocateRoom, removeAllocation, getPendingRequests, approveRequest } from '../services/api';

export default function AdminAllocation() {
    const [students, setStudents] = useState([]);
    const [availableRooms, setAvailableRooms] = useState([]);
    const [pendingRequests, setPendingRequests] = useState([]);
    const [selectedStudent, setSelectedStudent] = useState('');
    const [selectedRoom, setSelectedRoom] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    // Load data on mount
    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        try {
            const [studentsRes, roomsRes, pendingRes] = await Promise.all([
                getStudents(),
                getAvailableRooms(),
                getPendingRequests()
            ]);
            
            setStudents(studentsRes.data || []);
            setAvailableRooms(roomsRes.data || []);
            setPendingRequests(pendingRes.data || []);
        } catch (error) {
            console.error('Error loading data:', error);
        } finally {
            setLoading(false);
        }
    };

    // Handle room allocation
    const handleAllocate = async (e) => {
        e.preventDefault();
        if (!selectedStudent || !selectedRoom) {
            setMessage({ type: 'error', text: 'Please select a student and a room' });
            return;
        }

        setLoading(true);
        try {
            const response = await allocateRoom(
                parseInt(selectedStudent),
                parseInt(selectedRoom),
                1 // Admin user ID (you should get this from auth)
            );

            if (response.success) {
                setMessage({ type: 'success', text: response.message });
                loadData(); // Reload data
                setSelectedStudent('');
                setSelectedRoom('');
            } else {
                setMessage({ type: 'error', text: response.message });
            }
        } catch (error) {
            setMessage({ type: 'error', text: 'Failed to allocate room' });
        } finally {
            setLoading(false);
        }
    };

    // Handle removing allocation
    const handleRemoveAllocation = async (studentId) => {
        if (!window.confirm('Are you sure you want to remove this allocation?')) return;

        setLoading(true);
        try {
            const response = await removeAllocation(studentId, 1); // Admin ID 1
            
            if (response.success) {
                setMessage({ type: 'success', text: response.message });
                loadData();
            } else {
                setMessage({ type: 'error', text: response.message });
            }
        } catch (error) {
            setMessage({ type: 'error', text: 'Failed to remove allocation' });
        } finally {
            setLoading(false);
        }
    };

    // Handle approving/rejecting request
    const handleApproveRequest = async (requestId, status) => {
        setLoading(true);
        try {
            const response = await approveRequest(requestId, status);
            
            if (response.success) {
                setMessage({ type: 'success', text: response.message });
                loadData();
            } else {
                setMessage({ type: 'error', text: response.message });
            }
        } catch (error) {
            setMessage({ type: 'error', text: 'Failed to process request' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-6">
            <h2 className="text-white text-xl font-semibold mb-4">Admin - Room Allocation</h2>

            {/* Messages */}
            {message && (
                <div className={`mb-4 p-3 rounded-lg text-sm ${
                    message.type === 'success' 
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                        : 'bg-red-500/10 text-red-400 border border-red-500/20'
                }`}>
                    {message.text}
                </div>
            )}

            {/* Allocate Room Form */}
            <div className="bg-[#141418] border border-white/10 rounded-lg p-4 mb-6">
                <h3 className="text-white font-medium mb-3">Allocate Room</h3>
                
                <form onSubmit={handleAllocate} className="space-y-3">
                    <div>
                        <label className="text-xs text-gray-500 mb-1 block">Select Student</label>
                        <select
                            value={selectedStudent}
                            onChange={(e) => setSelectedStudent(e.target.value)}
                            className="w-full bg-[#0d0d10] border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-indigo-500"
                            disabled={loading}
                        >
                            <option value="">Select a student...</option>
                            {students
                                .filter(s => s.status === 'pending' || s.status === 'unassigned')
                                .map(student => (
                                    <option key={student.id} value={student.id}>
                                        {student.name} ({student.status})
                                    </option>
                                ))}
                        </select>
                    </div>

                    <div>
                        <label className="text-xs text-gray-500 mb-1 block">Select Room</label>
                        <select
                            value={selectedRoom}
                            onChange={(e) => setSelectedRoom(e.target.value)}
                            className="w-full bg-[#0d0d10] border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-indigo-500"
                            disabled={loading}
                        >
                            <option value="">Select a room...</option>
                            {availableRooms.map(room => (
                                <option key={room.id} value={room.id}>
                                    {room.id} ({room.type}) - {room.available} beds available
                                </option>
                            ))}
                        </select>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-indigo-500 hover:bg-indigo-600 disabled:bg-white/10 disabled:text-gray-500 text-white text-sm font-medium py-2 rounded-lg transition-colors"
                    >
                        {loading ? 'Allocating...' : 'Allocate Room'}
                    </button>
                </form>
            </div>

            {/* Pending Requests */}
            <div className="bg-[#141418] border border-white/10 rounded-lg p-4 mb-6">
                <h3 className="text-white font-medium mb-3">Pending Requests ({pendingRequests.length})</h3>
                
                {pendingRequests.length === 0 ? (
                    <p className="text-gray-500 text-sm">No pending requests</p>
                ) : (
                    <div className="space-y-2">
                        {pendingRequests.map(request => (
                            <div key={request.request_id} className="flex items-center justify-between p-3 bg-[#0d0d10] rounded-lg">
                                <div>
                                    <div className="text-white text-sm font-medium">{request.name}</div>
                                    <div className="text-xs text-gray-500">{request.email}</div>
                                    <div className="text-xs text-gray-500">Preferred: {request.preferred_type}</div>
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => handleApproveRequest(request.request_id, 'approved')}
                                        className="px-3 py-1 bg-emerald-500/20 text-emerald-400 rounded-lg text-xs hover:bg-emerald-500/30 transition-colors"
                                    >
                                        Approve
                                    </button>
                                    <button
                                        onClick={() => handleApproveRequest(request.request_id, 'rejected')}
                                        className="px-3 py-1 bg-red-500/20 text-red-400 rounded-lg text-xs hover:bg-red-500/30 transition-colors"
                                    >
                                        Reject
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Students List */}
            <div className="bg-[#141418] border border-white/10 rounded-lg p-4">
                <h3 className="text-white font-medium mb-3">Students</h3>
                
                <div className="space-y-2 max-h-60 overflow-y-auto">
                    {students.map(student => (
                        <div key={student.id} className="flex items-center justify-between p-3 bg-[#0d0d10] rounded-lg">
                            <div>
                                <div className="text-white text-sm font-medium">{student.name}</div>
                                <div className="text-xs text-gray-500">{student.email}</div>
                                <div className="text-xs text-gray-500">Status: {student.status}</div>
                                {student.roomId && (
                                    <div className="text-xs text-emerald-400">Room: {student.roomId}</div>
                                )}
                            </div>
                            {student.status === 'allocated' && (
                                <button
                                    onClick={() => handleRemoveAllocation(student.id)}
                                    className="px-3 py-1 bg-red-500/20 text-red-400 rounded-lg text-xs hover:bg-red-500/30 transition-colors"
                                    disabled={loading}
                                >
                                    Remove
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}