import React from 'react';

function StudentList({ students, loading, onEdit, onDelete, onView }) {
  if (loading) {
    return <div className="loading">Loading students...</div>;
  }

  if (students.length === 0) {
    return <div className="no-data">No students found</div>;
  }

  return (
    <div className="table-container">
      <table className="student-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Contact</th>
            <th>Guardian</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {students.map((student) => (
            <tr key={student.resident_id}>
              <td>{student.resident_id}</td>
              <td className="student-name">{student.name}</td>
              <td>{student.contact}</td>
              <td>{student.guardian_name || '-'}</td>
              <td>
                <span className={`status-badge ${student.status}`}>
                  {student.status}
                </span>
              </td>
              <td>
                <div className="action-buttons">
                  <button
                    className="btn-view"
                    onClick={() => onView(student)}
                    title="View Details"
                  >
                    👁️
                  </button>
                  <button
                    className="btn-edit"
                    onClick={() => onEdit(student)}
                    title="Edit"
                  >
                    ✏️
                  </button>
                  <button
                    className="btn-delete"
                    onClick={() => onDelete(student.resident_id)}
                    title="Delete"
                  >
                    🗑️
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <style jsx>{`
        .loading {
          color: #888;
          text-align: center;
          padding: 40px;
        }

        .no-data {
          color: #888;
          text-align: center;
          padding: 40px;
          background: #1a1a1a;
          border-radius: 12px;
        }

        .table-container {
          background: #1a1a1a;
          border-radius: 12px;
          overflow: auto;
          border: 1px solid #2a2a2a;
        }

        .student-table {
          width: 100%;
          border-collapse: collapse;
        }

        .student-table th {
          background: #222;
          color: #888;
          padding: 14px 16px;
          text-align: left;
          font-weight: 600;
          font-size: 13px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          border-bottom: 1px solid #2a2a2a;
        }

        .student-table td {
          padding: 14px 16px;
          border-bottom: 1px solid #2a2a2a;
          color: #ddd;
        }

        .student-table tr:hover {
          background: #222;
        }

        .student-name {
          color: #fff;
          font-weight: 500;
        }

        .status-badge {
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
          text-transform: capitalize;
        }

        .status-badge.active {
          background: rgba(0, 255, 136, 0.15);
          color: #00ff88;
        }

        .status-badge.vacated {
          background: rgba(255, 68, 102, 0.15);
          color: #ff4466;
        }

        .action-buttons {
          display: flex;
          gap: 8px;
        }

        .action-buttons button {
          background: transparent;
          border: none;
          cursor: pointer;
          font-size: 18px;
          padding: 4px 8px;
          border-radius: 6px;
          transition: background 0.2s;
        }

        .btn-view:hover {
          background: rgba(0, 212, 255, 0.2);
        }

        .btn-edit:hover {
          background: rgba(255, 170, 0, 0.2);
        }

        .btn-delete:hover {
          background: rgba(255, 68, 102, 0.2);
        }
      `}</style>
    </div>
  );
}

export default StudentList;