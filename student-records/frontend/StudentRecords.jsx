import React, { useState, useEffect } from 'react';
import axios from 'axios';
import StudentList from './StudentList';
import AddStudent from './AddStudent';
import EditStudent from './EditStudent';
import StudentDetails from './StudentDetails';
import './StudentRecords.css';

const API_URL = 'http://localhost:5000/api';

function StudentRecords() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState('');

  // Fetch all students
  const fetchStudents = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/residents`);
      if (response.data.success) {
        setStudents(response.data.data);
      }
    } catch (err) {
      setError('Failed to fetch students');
      console.error(err);
    }
    setLoading(false);
  };

  // Search students
  const searchStudents = async (query) => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/residents/search?q=${query}`);
      if (response.data.success) {
        setStudents(response.data.data);
      }
    } catch (err) {
      setError('Failed to search students');
      console.error(err);
    }
    setLoading(false);
  };

  // Add student
  const addStudent = async (studentData) => {
    try {
      const response = await axios.post(`${API_URL}/residents`, studentData);
      if (response.data.success) {
        fetchStudents();
        setShowAddForm(false);
      }
    } catch (err) {
      setError('Failed to add student');
      console.error(err);
    }
  };

  // Update student
  const updateStudent = async (id, studentData) => {
    try {
      const response = await axios.put(`${API_URL}/residents/${id}`, studentData);
      if (response.data.success) {
        fetchStudents();
        setShowEditForm(false);
        setSelectedStudent(null);
      }
    } catch (err) {
      setError('Failed to update student');
      console.error(err);
    }
  };

  // Delete student
  const deleteStudent = async (id) => {
    if (window.confirm('Are you sure you want to delete this student?')) {
      try {
        const response = await axios.delete(`${API_URL}/residents/${id}`);
        if (response.data.success) {
          fetchStudents();
        }
      } catch (err) {
        setError('Failed to delete student');
        console.error(err);
      }
    }
  };

  // Handle search
  const handleSearch = (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    if (query.trim()) {
      searchStudents(query);
    } else {
      fetchStudents();
    }
  };

  // Load students on mount
  useEffect(() => {
    fetchStudents();
  }, []);

  // Handle view details
  const handleViewDetails = (student) => {
    setSelectedStudent(student);
    setShowDetails(true);
  };

  // Handle edit
  const handleEdit = (student) => {
    setSelectedStudent(student);
    setShowEditForm(true);
  };

  return (
    <div className="student-records-container">
      {error && <div className="error-message">{error}</div>}

      <div className="student-records-header">
        <div className="header-left">
          <h1 className="page-title">👨‍🎓 Student Records</h1>
          <p className="page-subtitle">Manage all hostel residents</p>
        </div>
        <div className="header-right">
          <button className="btn-add" onClick={() => setShowAddForm(true)}>
            ➕ Add New Student
          </button>
        </div>
      </div>

      <div className="stats-row">
        <div className="stat-card cyan">
          <span className="stat-number">{students.length}</span>
          <span className="stat-label">Total Students</span>
        </div>
        <div className="stat-card green">
          <span className="stat-number">{students.filter(s => s.status === 'active').length}</span>
          <span className="stat-label">Active</span>
        </div>
        <div className="stat-card gold">
          <span className="stat-number">{students.filter(s => s.status === 'vacated').length}</span>
          <span className="stat-label">Vacated</span>
        </div>
        <div className="stat-card purple">
          <span className="stat-number">0</span>
          <span className="stat-label">Rooms</span>
        </div>
      </div>

      <div className="search-bar">
        <input
          type="text"
          placeholder="🔍 Search by name, email or phone..."
          value={searchQuery}
          onChange={handleSearch}
          className="search-input"
        />
      </div>

      <StudentList
        students={students}
        loading={loading}
        onEdit={handleEdit}
        onDelete={deleteStudent}
        onView={handleViewDetails}
      />

      {showAddForm && (
        <AddStudent
          onClose={() => setShowAddForm(false)}
          onSave={addStudent}
        />
      )}

      {showEditForm && selectedStudent && (
        <EditStudent
          student={selectedStudent}
          onClose={() => {
            setShowEditForm(false);
            setSelectedStudent(null);
          }}
          onSave={updateStudent}
        />
      )}

      {showDetails && selectedStudent && (
        <StudentDetails
          student={selectedStudent}
          onClose={() => {
            setShowDetails(false);
            setSelectedStudent(null);
          }}
        />
      )}
    </div>
  );
}

export default StudentRecords;