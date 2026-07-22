// src/components/StudentRequest.jsx
import { useState } from 'react';
import { requestAllocation } from '../services/api';

export default function StudentRequest({ student, onSuccess }) {
    const [preferredType, setPreferredType] = useState('Double');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage(null);

        try {
            const response = await requestAllocation(student.id, preferredType);
            
            if (response.success) {
                setMessage({ type: 'success', text: response.message });
                if (onSuccess) onSuccess();
            } else {
                setMessage({ type: 'error', text: response.message });
            }
        } catch (error) {
            setMessage({ type: 'error', text: 'Failed to submit request. Please try again.' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-3">
            <div className="text-sm text-gray-400">You don't have a room yet. Submit a request and the admin will allocate one.</div>
            
            <form onSubmit={handleSubmit}>
                <div className="mb-3">
                    <label className="text-xs text-gray-500 mb-1 block">Preferred room type</label>
                    <select
                        value={preferredType}
                        onChange={(e) => setPreferredType(e.target.value)}
                        className="w-full bg-[#0d0d10] border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-indigo-500"
                        disabled={loading}
                    >
                        <option value="Single">Single</option>
                        <option value="Double">Double</option>
                        <option value="Triple">Triple</option>
                    </select>
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-indigo-500 hover:bg-indigo-600 disabled:bg-white/10 disabled:text-gray-500 text-white text-sm font-medium py-2 rounded-lg transition-colors"
                >
                    {loading ? 'Submitting...' : 'Request room allocation'}
                </button>
            </form>

            {message && (
                <div className={`mt-3 p-2 rounded-lg text-sm ${
                    message.type === 'success' 
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                        : 'bg-red-500/10 text-red-400 border border-red-500/20'
                }`}>
                    {message.text}
                </div>
            )}
        </div>
    );
}