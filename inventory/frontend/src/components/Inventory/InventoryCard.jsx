import React from "react";
import "./Inventory.css";

function InventoryCard({ title, value, color, icon }) {
  return (
    <div className="inventory-card">
      <div className="inventory-icon" style={{ background: color }}>
        {icon}
      </div>

      <div>
        <h2>{value}</h2>
        <p>{title}</p>
      </div>
    </div>
  );
}

export default InventoryCard;
