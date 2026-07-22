import React from 'react';

function StudentDetails({ student, onClose }) {
  return (
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header">
          <h2>👤 Student Details</h2>
          <button className="btn-close" onClick={onClose}>✕</button>
        </div>

        <div className="details-grid">
          <div className="detail-item">
            <span className="detail-label">ID</span>
            <span className="detail-value">{student.resident_id}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Name</span>
            <span className="detail-value name">{student.name}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Contact</span>
            <span className="detail-value">{student.contact}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Email</span>
            <span className="detail-value">{student.email || '-'}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">CNIC</span>
            <span className="detail-value">{student.cnic || '-'}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Status</span>
            <span className={`status-badge ${student.status}`}>
              {student.status}
            </span>
          </div>
          <div className="detail-item full-width">
            <span className="detail-label">Guardian Name</span>
            <span className="detail-value">{student.guardian_name || '-'}</span>
          </div>
          <div className="detail-item full-width">
            <span className="detail-label">Guardian Contact</span>
            <span className="detail-value">{student.guardian_contact || '-'}</span>
          </div>
        </div>

        <div className="form-actions">
          <button className="btn-close-modal" onClick={onClose}>
            Close
          </button>
        </div>
      </div>

      <style jsx>{`
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.8);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          backdrop-filter: blur(4px);
        }

        .modal {
          background: #1a1a1a;
          border-radius: 16px;
          padding: 30px;
          width: 90%;
          max-width: 550px;
          max-height: 90vh;
          overflow-y: auto;
          border: 1px solid #2a2a2a;
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
        }

        .modal-header h2 {
          margin: 0;
          color: #fff;
        }

        .btn-close {
          background: transparent;
          border: none;
          color: #888;
          font-size: 24px;
          cursor: pointer;
        }

        .btn-close:hover {
          color: #fff;
        }

        .details-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
          margin-bottom: 24px;
        }

        .detail-item {
          display: flex;
          flex-direction: column;
        }

        .detail-item.full-width {
          grid-column: 1 / -1;
        }

        .detail-label {
          color: #888;
          font-size: 12px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 4px;
        }

        .detail-value {
          color: #fff;
          font-size: 16px;
          padding: 8px 0;
        }

        .detail-value.name {
          font-size: 20px;
          font-weight: 600;
          color: #00d4ff;
        }

        .status-badge {
          display: inline-block;
          padding: 4px 14px;
          border-radius: 20px;
          font-size: 13px;
          font-weight: 600;
          text-transform: capitalize;
          width: fit-content;
        }

        .status-badge.active {
          background: rgba(0, 255, 136, 0.15);
          color: #00ff88;
        }

        .status-badge.vacated {
          background: rgba(255, 68, 102, 0.15);
          color: #ff4466;
        }

        .form-actions {
          display: flex;
          justify-content: flex-end;
          padding-top: 16px;
          border-top: 1px solid #2a2a2a;
        }

        .btn-close-modal {
          padding: 10px 32px;
          border-radius: 8px;
          border: none;
          background: linear-gradient(135deg, #a855f7, #7c3aed);
          color: #fff;
          font-weight: 600;
          cursor: pointer;
          font-size: 14px;
        }

        .btn-close-modal:hover {
          box-shadow: 0 4px 20px rgba(168, 85, 247, 0.3);
        }

        @media (max-width: 600px) {
          .details-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}

export default StudentDetails;