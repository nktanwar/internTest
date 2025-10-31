import React, { useEffect, useState } from "react";
import api from "../api/axios";

export default function InventoryPage() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ sku: "", itemName: "", quantity: 0, unit: "", reorderLevel: 10 });
  const [loading, setLoading] = useState(false);

  const fetchInventory = async () => {
    try {
      const res = await api.get("/inventory");
      setItems(res.data);
    } catch (err) {
      console.error("Fetch inventory error:", err);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await api.post("/inventory", form);
      setForm({ sku: "", itemName: "", quantity: 0, unit: "", reorderLevel: 10 });
      fetchInventory();
    } catch (err) {
      alert(err.response?.data?.error || "Error adding item");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (sku) => {
    if (!window.confirm("Delete this item?")) return;
    try {
      await api.delete(`/inventory/${sku}`);
      fetchInventory();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-8 space-y-8">
      <h1 className="text-3xl font-bold text-gray-800">Inventory Management</h1>
      <p className="text-gray-500">Track and manage your stock levels efficiently.</p>

      {/* Add Item Form */}
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-4">
        <h2 className="text-xl font-semibold text-gray-800">Add New Item</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <input className="border p-2 rounded" placeholder="SKU" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} required />
          <input className="border p-2 rounded" placeholder="Item Name" value={form.itemName} onChange={(e) => setForm({ ...form, itemName: e.target.value })} required />
          <input type="number" className="border p-2 rounded" placeholder="Quantity" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} required />
          <input className="border p-2 rounded" placeholder="Unit" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} required />
          <input type="number" className="border p-2 rounded" placeholder="Reorder Level" value={form.reorderLevel} onChange={(e) => setForm({ ...form, reorderLevel: e.target.value })} required />
        </div>
        <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700" disabled={loading}>
          {loading ? "Adding..." : "Add Item"}
        </button>
      </form>

      {/* Inventory Table */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Inventory List</h2>
        {items.length > 0 ? (
          <table className="w-full border-collapse">
            <thead>
              <tr className="text-left text-gray-600 border-b">
                <th className="py-2">SKU</th>
                <th className="py-2">Item Name</th>
                <th className="py-2">Quantity</th>
                <th className="py-2">Unit</th>
                <th className="py-2">Reorder Level</th>
                <th className="py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.sku} className="border-b text-gray-700">
                  <td className="py-2">{item.sku}</td>
                  <td className="py-2">{item.itemName}</td>
                  <td className={`py-2 ${item.quantity <= item.reorderLevel ? "text-red-500 font-semibold" : ""}`}>{item.quantity}</td>
                  <td className="py-2">{item.unit}</td>
                  <td className="py-2">{item.reorderLevel}</td>
                  <td className="py-2">
                    <button onClick={() => handleDelete(item.sku)} className="text-red-600 hover:underline">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-gray-500">No items in inventory yet.</p>
        )}
      </div>
    </div>
  );
}
