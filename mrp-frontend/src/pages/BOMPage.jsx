// src/pages/BOMPage.jsx
import React, { useState, useEffect } from "react";
import api from "../api/axios";

export default function BOMPage() {
  const [boms, setBoms] = useState([]);
  const [products, setProducts] = useState([]); // 🆕 available products
  const [form, setForm] = useState({
    productId: "",
    components: [{ componentId: "", componentName: "", quantityRequired: "", unit: "" }],
  });
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(null);
  const [showModal, setShowModal] = useState(false);

  // Fetch all BOMs
  const fetchBOMs = async () => {
    try {
      const res = await api.get("/boms");
      setBoms(res.data);
    } catch (err) {
      console.error("Error fetching BOMs:", err);
    }
  };

  // 🆕 Fetch all products for dropdown
  const fetchProducts = async () => {
    try {
      const res = await api.get("/products");
      setProducts(res.data);
    } catch (err) {
      console.error("Error fetching products:", err);
    }
  };

  useEffect(() => {
    fetchBOMs();
    fetchProducts(); // 🆕 fetch on load
  }, []);

  // Handle input change
  const handleChange = (e, index, field) => {
    const { value } = e.target;
    const newComponents = [...form.components];
    newComponents[index][field] = value;
    setForm({ ...form, components: newComponents });
  };

  // Add/remove component
  const addComponent = () => {
    setForm({
      ...form,
      components: [
        ...form.components,
        { componentId: "", componentName: "", quantityRequired: "", unit: "" },
      ],
    });
  };

  const removeComponent = (index) => {
    const updated = [...form.components];
    updated.splice(index, 1);
    setForm({ ...form, components: updated });
  };

  // Submit (Create or Update)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (editing) {
        await api.put(`/boms/${editing._id}`, form);
      } else {
        await api.post("/boms", form);
      }

      setForm({
        productId: "",
        components: [{ componentId: "", componentName: "", quantityRequired: "", unit: "" }],
      });
      setEditing(null);
      setShowModal(false);
      fetchBOMs();
    } catch (err) {
      console.error("Error saving BOM:", err);
      alert(err.response?.data?.message || "Error creating/updating BOM");
    } finally {
      setLoading(false);
    }
  };

  // Delete BOM
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this BOM?")) return;
    try {
      await api.delete(`/boms/${id}`);
      fetchBOMs();
    } catch (err) {
      console.error("Error deleting BOM:", err);
    }
  };

  // Edit BOM
  const handleEdit = (bom) => {
    setEditing(bom);
    setForm({
      productId: bom.productId,
      components: bom.components.map((c) => ({
        componentId: c.componentId,
        componentName: c.componentName,
        quantityRequired: c.quantityRequired,
        unit: c.unit,
      })),
    });
    setShowModal(true);
  };

  // Open Create Modal
  const openCreateModal = () => {
    setEditing(null);
    setForm({
      productId: "",
      components: [{ componentId: "", componentName: "", quantityRequired: "", unit: "" }],
    });
    setShowModal(true);
  };

  return (
    <div className="p-8 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Bill of Materials</h1>
          <p className="text-gray-500 mt-1">Manage product BOMs and components.</p>
        </div>
        <button
          onClick={openCreateModal}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
        >
          + New BOM
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h2 className="text-xl font-semibold text-gray-700 mb-4">Existing BOMs</h2>
        <table className="w-full border-collapse">
          <thead>
            <tr className="text-left border-b bg-gray-50">
              <th className="p-2">Product ID</th>
              <th className="p-2">Components</th>
              <th className="p-2 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {boms.length === 0 ? (
              <tr>
                <td colSpan="3" className="text-center text-gray-500 py-4">
                  No BOMs found.
                </td>
              </tr>
            ) : (
              boms.map((bom) => (
                <tr key={bom._id} className="border-b hover:bg-gray-50">
                  <td className="p-2 font-medium text-gray-800">{bom.productId}</td>
                  <td className="p-2 text-sm text-gray-600">
                    {bom.components.map((c) => (
                      <div key={c.componentId}>
                        {c.componentName || c.componentId} – {c.quantityRequired} {c.unit}
                      </div>
                    ))}
                  </td>
                  <td className="p-2 text-right space-x-3">
                    <button
                      onClick={() => handleEdit(bom)}
                      className="text-indigo-600 hover:text-indigo-800 text-sm"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(bom._id)}
                      className="text-red-600 hover:text-red-800 text-sm"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-2xl shadow-lg w-full max-w-2xl space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold text-gray-700">
                {editing ? "Edit BOM" : "Add New BOM"}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-500 hover:text-gray-800"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              {/* 🆕 Dropdown for Product */}
              <label className="block text-sm font-medium text-gray-700">Select Product</label>
              <select
                value={form.productId}
                onChange={(e) => setForm({ ...form, productId: e.target.value })}
                required
                className="w-full border p-2 rounded"
              >
                <option value="">-- Select Product --</option>
                {products.map((p) => (
                  <option key={p.productId} value={p.productId}>
                    {p.productId} — {p.name}
                  </option>
                ))}
              </select>

              {/* Components */}
              {form.components.map((comp, index) => (
                <div key={index} className="grid grid-cols-5 gap-2">
                  <input
                    type="text"
                    placeholder="Component ID"
                    className="border p-2 rounded"
                    value={comp.componentId}
                    onChange={(e) => handleChange(e, index, "componentId")}
                    required
                  />
                  <input
                    type="text"
                    placeholder="Component Name"
                    className="border p-2 rounded"
                    value={comp.componentName}
                    onChange={(e) => handleChange(e, index, "componentName")}
                  />
                  <input
                    type="number"
                    placeholder="Qty"
                    className="border p-2 rounded"
                    value={comp.quantityRequired}
                    onChange={(e) => handleChange(e, index, "quantityRequired")}
                    required
                  />
                  <input
                    type="text"
                    placeholder="Unit"
                    className="border p-2 rounded"
                    value={comp.unit}
                    onChange={(e) => handleChange(e, index, "unit")}
                  />
                  <button
                    type="button"
                    onClick={() => removeComponent(index)}
                    className="bg-red-100 text-red-600 rounded px-2"
                  >
                    ✕
                  </button>
                </div>
              ))}

              <button
                type="button"
                onClick={addComponent}
                className="text-indigo-600 text-sm mt-2"
              >
                + Add Component
              </button>

              <div className="pt-4 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border rounded-lg text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
                >
                  {loading ? "Saving..." : editing ? "Update" : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
