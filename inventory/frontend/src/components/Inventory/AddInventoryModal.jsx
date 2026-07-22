import React, { useState, useEffect } from "react";
import "./Inventory.css";

function AddInventoryModal({ closeModal, addItem, editItem, editingItem }) {
  const [formData, setFormData] = useState({
    room_id: "",
    item_name: "",
    quantity: "",
    condition_status: "used",
  });

  useEffect(() => {
    if (editingItem) {
      setFormData(editingItem);
    }
  }, [editingItem]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = () => {
    if (!formData.room_id || !formData.item_name || !formData.quantity) {
      alert("Please fill all fields.");
      return;
    }

    if (editingItem) {
      editItem(formData);
    } else {
      addItem(formData);
    }

    closeModal();
  };

  return (
    <div className="modal-overlay">
      <div className="modal-box">
        <h2>{editingItem ? "Edit Inventory Item" : "Add Inventory Item"}</h2>

        <div className="form-grid">
          <input
            type="number"
            name="room_id"
            placeholder="Room ID"
            value={formData.room_id}
            onChange={handleChange}
          />

          <input
            type="text"
            name="item_name"
            placeholder="Item Name"
            value={formData.item_name}
            onChange={handleChange}
          />

          <input
            type="number"
            name="quantity"
            placeholder="Quantity"
            value={formData.quantity}
            onChange={handleChange}
          />

          <select
            name="condition_status"
            value={formData.condition_status}
            onChange={handleChange}
          >
            <option value="new">New</option>
            <option value="used">Used</option>
            <option value="damaged">Damaged</option>
          </select>
        </div>

        <div className="modal-buttons">
          <button className="save-btn" onClick={handleSubmit}>
            {editingItem ? "Update" : "Save"}
          </button>

          <button className="cancel-btn" onClick={closeModal}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

export default AddInventoryModal;
