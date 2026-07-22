import React from "react";
import { Pencil, Trash2 } from "lucide-react";
import "./Inventory.css";

function InventoryTable({
  inventory,
  deleteItem,
  setEditingItem,
  setShowModal,
}) {
  return (
    <div className="inventory-table">
      <table>
        <thead>
          <tr>
            <th>Room ID</th>
            <th>Item Name</th>
            <th>Quantity</th>
            <th>Condition</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {inventory.length === 0 ? (
            <tr>
              <td colSpan="5" style={{ textAlign: "center" }}>
                No inventory found
              </td>
            </tr>
          ) : (
            inventory.map((item) => (
              <tr key={item.item_id}>
                <td>{item.room_id}</td>
                <td>{item.item_name}</td>
                <td>{item.quantity}</td>
                <td>{item.condition_status}</td>

                <td>
                  <button
                    className="edit-btn"
                    onClick={() => {
                      setEditingItem(item);
                      setShowModal(true);
                    }}
                  >
                    <Pencil size={16} />
                  </button>

                  <button
                    className="delete-btn"
                    onClick={() => deleteItem(item.item_id)}
                  >
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default InventoryTable;
