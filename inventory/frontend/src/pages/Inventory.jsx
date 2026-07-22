import React, { useState, useEffect } from "react";
import API from "../api/inventoryApi";

import Sidebar from "../components/Layout/Sidebar";
import Topbar from "../components/Layout/Topbar";

import {
  Package,
  BedDouble,
  Zap,
  AlertTriangle,
  Building2,
} from "lucide-react";

import InventoryCard from "../components/Inventory/InventoryCard";
import InventoryTable from "../components/Inventory/InventoryTable";
import SearchBar from "../components/Inventory/SearchBar";
import AddInventoryModal from "../components/Inventory/AddInventoryModal";

function Inventory() {
  const [inventory, setInventory] = useState([]);
  const [editingItem, setEditingItem] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchInventory();
  }, []);

  const fetchInventory = async () => {
    try {
      const res = await API.get("/inventory");
      setInventory(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  const addItem = async (newItem) => {
    try {
      await API.post("/inventory", newItem);
      fetchInventory();
    } catch (err) {
      console.log(err);
    }
  };

  const editItem = async (updatedItem) => {
    try {
      await API.put(`/inventory/${updatedItem.item_id}`, updatedItem);

      fetchInventory();
    } catch (err) {
      console.log(err);
    }
  };

  const deleteItem = async (id) => {
    if (!window.confirm("Delete this item?")) return;

    try {
      await API.delete(`/inventory/${id}`);
      fetchInventory();
    } catch (err) {
      console.log(err);
    }
  };

  const filteredInventory = inventory.filter((item) => {
    return (
      item.item_name?.toLowerCase().includes(search.toLowerCase()) ||
      String(item.room_id).includes(search)
    );
  });

  // Dynamic Cards
  const totalItems = inventory.length;

  const totalRooms = new Set(inventory.map((item) => item.room_id)).size;

  const damagedItems = inventory.filter(
    (item) => item.condition_status === "damaged",
  ).length;

  const newItems = inventory.filter(
    (item) => item.condition_status === "new",
  ).length;

  const usedItems = inventory.filter(
    (item) => item.condition_status === "used",
  ).length;

  return (
    <div
      style={{
        display: "flex",
        minHeight: "100vh",
        background: "#0d0d12",
      }}
    >
      <Sidebar />

      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Topbar />

        <div
          style={{
            color: "white",
            padding: "30px",
          }}
        >
          <h1>Inventory Management</h1>

          <p>Manage hostel furniture, equipment and assets.</p>

          <div className="inventory-cards">
            <InventoryCard
              title="Total Items"
              value={totalItems}
              color="#8B7CF6"
              icon={<Package size={25} />}
            />

            <InventoryCard
              title="New Items"
              value={newItems}
              color="#3DDC97"
              icon={<BedDouble size={25} />}
            />

            <InventoryCard
              title="Used Items"
              value={usedItems}
              color="#5FA8F5"
              icon={<Zap size={25} />}
            />

            <InventoryCard
              title="Damaged"
              value={damagedItems}
              color="#E8845F"
              icon={<AlertTriangle size={25} />}
            />

            <InventoryCard
              title="Rooms"
              value={totalRooms}
              color="#D65FA0"
              icon={<Building2 size={25} />}
            />
          </div>

          <SearchBar search={search} setSearch={setSearch} />

          <div
            style={{
              marginTop: 20,
              marginBottom: 20,
            }}
          >
            <button className="save-btn" onClick={() => setShowModal(true)}>
              + Add Inventory
            </button>
          </div>

          <InventoryTable
            inventory={filteredInventory}
            deleteItem={deleteItem}
            setEditingItem={setEditingItem}
            setShowModal={setShowModal}
          />

          {showModal && (
            <AddInventoryModal
              closeModal={() => {
                setShowModal(false);
                setEditingItem(null);
              }}
              addItem={addItem}
              editItem={editItem}
              editingItem={editingItem}
            />
          )}
        </div>
      </div>
    </div>
  );
}

export default Inventory;
