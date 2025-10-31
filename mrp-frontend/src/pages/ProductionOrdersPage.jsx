import { useEffect, useState } from "react";
import api from "../api/axios";

export default function ProductionOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({
    productId: "",
    quantityToProduce: "",
    startDate: "",
    endDate: "",
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  // Fetch orders + products
  useEffect(() => {
    fetchOrders();
    fetchProducts();
  }, []);

  const fetchOrders = async () => {
    const res = await api.get("/production-orders");
    setOrders(res.data);
  };

  const fetchProducts = async () => {
    const res = await api.get("/products"); // Assuming this route exists
    setProducts(res.data);
  };

  const handleCreateOrder = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const res = await api.post("/production-orders", form);
      setMessage("Production order created!");
      setForm({ productId: "", quantityToProduce: "", startDate: "", endDate: "" });
      fetchOrders();
    } catch (err) {
      setMessage(err.response?.data?.message || "Error creating order");
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, newStatus) => {
    try {
      await api.put(`/production-orders/${id}/status`, { status: newStatus });
      fetchOrders();
    } catch (err) {
      console.error("Error updating status:", err);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Production Orders</h1>

      {/* Create New Order Form */}
      <form onSubmit={handleCreateOrder} className="bg-white shadow p-4 rounded-md mb-6">
        <h2 className="text-lg font-semibold mb-3">Create New Order</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block mb-1">Product</label>
            <select
              value={form.productId}
              onChange={(e) => setForm({ ...form, productId: e.target.value })}
              className="w-full border p-2 rounded"
              required
            >
              <option value="">Select product</option>
              {products.map((p) => (
                <option key={p.productId} value={p.productId}>
                  {p.name} ({p.productId})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block mb-1">Quantity to Produce</label>
            <input
              type="number"
              value={form.quantityToProduce}
              onChange={(e) => setForm({ ...form, quantityToProduce: e.target.value })}
              className="w-full border p-2 rounded"
              required
            />
          </div>

          <div>
            <label className="block mb-1">Start Date</label>
            <input
              type="date"
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
              className="w-full border p-2 rounded"
            />
          </div>

          <div>
            <label className="block mb-1">End Date</label>
            <input
              type="date"
              value={form.endDate}
              onChange={(e) => setForm({ ...form, endDate: e.target.value })}
              className="w-full border p-2 rounded"
            />
          </div>
        </div>

        <button
          type="submit"
          className="mt-4 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          disabled={loading}
        >
          {loading ? "Creating..." : "Create Order"}
        </button>
        {message && <p className="mt-2 text-green-600">{message}</p>}
      </form>

      {/* Orders Table */}
      <div className="bg-white shadow rounded-md p-4">
        <h2 className="text-lg font-semibold mb-3">All Production Orders</h2>
        <table className="w-full border-collapse border">
          <thead>
            <tr className="bg-gray-100">
              <th className="border p-2">Order #</th>
              <th className="border p-2">Product</th>
              <th className="border p-2">Qty</th>
              <th className="border p-2">Status</th>
              <th className="border p-2">Start</th>
              <th className="border p-2">End</th>
              <th className="border p-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o._id}>
                <td className="border p-2">{o.orderNumber}</td>
                <td className="border p-2">{o.productName}</td>
                <td className="border p-2">{o.quantityToProduce}</td>
                <td className="border p-2">{o.status}</td>
                <td className="border p-2">{o.startDate?.split("T")[0] || "-"}</td>
                <td className="border p-2">{o.endDate?.split("T")[0] || "-"}</td>
                <td className="border p-2">
                  {o.status === "PLANNED" && (
                    <button
                      className="bg-yellow-500 text-white px-3 py-1 rounded mr-2"
                      onClick={() => updateStatus(o._id, "IN_PROGRESS")}
                    >
                      Start
                    </button>
                  )}
                  {o.status === "IN_PROGRESS" && (
                    <button
                      className="bg-green-600 text-white px-3 py-1 rounded"
                      onClick={() => updateStatus(o._id, "COMPLETED")}
                    >
                      Complete
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
