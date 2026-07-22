// src/services/api.js
const API_BASE_URL = 'http://localhost:5000/api/room-allocation';

const apiCall = async (endpoint, method = 'GET', data = null) => {
  const options = {
    method,
    headers: { 'Content-Type': 'application/json' },
  };
  if (data) options.body = JSON.stringify(data);

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
    return await response.json();
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

// ============= READ OPERATIONS =============
export const getStudents = () => apiCall('/students');
export const getRooms = () => apiCall('/rooms');
export const getAvailableRooms = (preferredType = null) => {
  const query = preferredType ? `?preferredType=${preferredType}` : '';
  return apiCall(`/rooms/available${query}`);
};
export const getPendingRequests = () => apiCall('/requests/pending');

// ============= WRITE OPERATIONS (Runtime) =============
export const requestAllocation = (residentId, preferredType) => {
  return apiCall('/requests', 'POST', { residentId, preferredType });
};

export const allocateRoom = (residentId, roomId, allocatedBy, bedNumber = null) => {
  return apiCall('/allocate', 'POST', { residentId, roomId, allocatedBy, bedNumber });
};

export const removeAllocation = (residentId, performedBy, remarks = null) => {
  return apiCall(`/allocate/${residentId}`, 'DELETE', { performedBy, remarks });
};

export const approveRequest = (requestId, status, adminRemarks = null) => {
  return apiCall(`/requests/${requestId}`, 'PUT', { status, admin_remarks: adminRemarks });
};