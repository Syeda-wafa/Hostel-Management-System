import React, { useState } from 'react';

function EditStudent({ student, onClose, onSave }) {
  const [formData, setFormData] = useState({
    name: student.name || '',
    contact: student.contact || '',
    email: student.email || '',
    cnic: student.cnic || '',
    guardian_name: student.guardian_name || '',
    guardian_contact: student.guardian_contact || '',
    status: student.status || 'active'
  });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    if (!formData.name || !formData.contact) {
      alert('Name and Contact are required!');
      setSubmitting(false);
      return;
    }

    try {
      await onSave(student.resident_id, formData);
      setSubmitting(false);
    } catch (err) {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header">
          <h2>✏️ Edit Student</h2>
          <button className="btn-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label>Full Name *</label>
              <input
                type="text"
                name="name"
                placeholder="Enter full name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label>Contact *</label>
              <input
                type="text"
                name="contact"
                placeholder="03XX-XXXXXXX"
                value={formData.contact}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                name="email"
                placeholder="student@example.com"
                value={formData.email}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>CNIC</label>
              <input
                type="text"
                name="cnic"
                placeholder="12345-1234567-1"
                value={formData.cnic}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Guardian Name</label>
              <input
                type="text"
                name="guardian_name"
                placeholder="Guardian's full name"
                value={formData.guardian_name}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Guardian Contact</label>
              <input
                type="text"
                name="guardian_contact"
                placeholder="03XX-XXXXXXX"
                value={formData.guardian_contact}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Status</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
              >
                <option value="active">Active</option>
                <option value="vacated">Vacated</option>
              </select>
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn-cancel" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-save" disabled={submitting}>
              {submitting ? 'Updating...' : '💾 Update Student'}
            </button>
          </div>
        </form>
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
          max-width: 650px;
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

        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
          margin-bottom: 16px;
        }

        .form-group {
          display: flex;
          flex-direction: column;
        }

        .form-group label {
          color: #888;
          font-size: 13px;
          margin-bottom: 6px;
          font-weight: 500;
        }

        .form-group input,
        .form-group select {
          padding: 10px 14px;
          border-radius: 8px;
          border: 1px solid #2a2a2a;
          background: #0a0a0a;
          color: #fff;
          font-size: 14px;
          transition: border-color 0.3s;
        }

        .form-group input:focus,
        .form-group select:focus {
          outline: none;
          border-color: #00d4ff;
        }

        .form-group input::placeholder {
          color: #555;
        }

        .form-actions {
          display: flex;
          gap: 12px;
          justify-content: flex-end;
          margin-top: 24px;
          padding-top: 16px;
          border-top: 1px solid #2a2a2a;
        }

        .btn-cancel {
          padding: 10px 24px;
          border-radius: 8px;
          border: 1px solid #2a2a2a;
          background: transparent;
          color: #888;
          cursor: pointer;
          font-size: 14px;
        }

        .btn-cancel:hover {
          background: #2a2a2a;
          color: #fff;
        }

        .btn-save {
          padding: 10px 28px;
          border-radius: 8px;
          border: none;
          background: linear-gradient(135deg, #ffaa00, #f97316);
          color: #fff;
          font-weight: 600;
          cursor: pointer;
          font-size: 14px;
        }

        .btn-save:hover {
          box-shadow: 0 4px 20px rgba(255, 170, 0, 0.3);
        }

        .btn-save:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        @media (max-width: 600px) {
          .form-row {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}

export default EditStudent;