import { useEffect, useState } from "react";
import api from "../api/axios";

export default function ProcurementDashboard() {
  const [purchaseRequests, setPurchaseRequests] = useState([]);
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  // Fetch both requests & orders
  const fetchData = async () => {
    try {
      const [reqRes, orderRes] = await Promise.all([
        api.get("/procurement/requests"), // ✅ corrected
  api.get("/procurement/orders"), 
      ]);
      setPurchaseRequests(reqRes.data);
      setPurchaseOrders(orderRes.data);
    } catch (err) {
      console.error("Error fetching procurement data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const updateRequestStatus = async (id, status) => {
    try {
      await api.patch(`/procurement/request/${id}/status`, { status });
      fetchData();
    } catch (err) {
      console.error("Error updating request:", err);
    }
  };

  const createPurchaseOrder = async (requestId) => {
    try {
      setCreating(true);
      await api.post("/procurement/orders", {
        requestId,
        supplierName: "Default Supplier",
        expectedDelivery: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        remarks: "Auto-created from approved request",
      });
      fetchData();
    } catch (err) {
      console.error("Error creating order:", err);
    } finally {
      setCreating(false);
    }
  };

  const updateOrderStatus = async (id, status) => {
    try {
      await api.patch(`/procurement/orders/${id}/status`, { status });
      fetchData();
    } catch (err) {
      console.error("Error updating order:", err);
    }
  };

  if (loading)
    return (
      <div className="flex h-screen items-center justify-center text-gray-500">
        Loading Procurement Dashboard...
      </div>
    );

  return (
    <div className="p-8 space-y-10">
      <h1 className="text-3xl font-bold text-gray-800">Procurement Dashboard</h1>
      <p className="text-gray-500">Manage purchase requests and orders efficiently.</p>

      {/* Pending Requests */}
      <section>
        <h2 className="text-xl font-semibold mb-4 text-gray-800">Pending Requests</h2>
        {purchaseRequests.filter(r => r.status === "PENDING").length > 0 ? (
          <table className="w-full border-collapse">
            <thead>
              <tr className="text-left text-gray-600 border-b">
                <th className="py-2">Item</th>
                <th className="py-2">Quantity</th>
                <th className="py-2">Requested By</th>
                <th className="py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {purchaseRequests
                .filter(r => r.status === "PENDING")
                .map((req) => (
                  <tr key={req._id} className="border-b text-gray-700">
                    <td className="py-2">{req.itemName}</td>
                    <td className="py-2">{req.quantity}</td>
                    <td className="py-2">{req.requestedBy}</td>
                    <td className="py-2 space-x-2">
                      <button
                        onClick={() => updateRequestStatus(req._id, "APPROVED")}
                        className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => updateRequestStatus(req._id, "REJECTED")}
                        className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
                      >
                        Reject
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        ) : (
          <p className="text-gray-500">No pending requests 🎉</p>
        )}
      </section>

      {/* Approved Requests */}
      <section>
        <h2 className="text-xl font-semibold mb-4 text-gray-800">Approved Requests</h2>
        {purchaseRequests.filter(r => r.status === "APPROVED").length > 0 ? (
          <table className="w-full border-collapse">
            <thead>
              <tr className="text-left text-gray-600 border-b">
                <th className="py-2">Item</th>
                <th className="py-2">Quantity</th>
                <th className="py-2">Requested By</th>
                <th className="py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {purchaseRequests
                .filter(r => r.status === "APPROVED")
                .map((req) => (
                  <tr key={req._id} className="border-b text-gray-700">
                    <td className="py-2">{req.itemName}</td>
                    <td className="py-2">{req.quantity}</td>
                    <td className="py-2">{req.requestedBy}</td>
                    <td className="py-2">
                      <button
                        disabled={creating}
                        onClick={() => createPurchaseOrder(req._id)}
                        className="bg-indigo-600 text-white px-3 py-1 rounded hover:bg-indigo-700 disabled:opacity-50"
                      >
                        {creating ? "Creating..." : "Create PO"}
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        ) : (
          <p className="text-gray-500">No approved requests waiting for POs</p>
        )}
      </section>

      {/* Purchase Orders */}
      <section>
        <h2 className="text-xl font-semibold mb-4 text-gray-800">Purchase Orders</h2>
        {purchaseOrders.length > 0 ? (
          <table className="w-full border-collapse">
            <thead>
              <tr className="text-left text-gray-600 border-b">
                <th className="py-2">Supplier</th>
                <th className="py-2">Items</th>
                <th className="py-2">Status</th>
                <th className="py-2">Expected Delivery</th>
                <th className="py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {purchaseOrders.map((po) => (
                <tr key={po._id} className="border-b text-gray-700">
                  <td className="py-2">{po.supplierName}</td>
                  <td className="py-2">
                    {po.items.map((i) => `${i.materialName || i.material?.name} (${i.quantity})`).join(", ")}
                  </td>
                  <td className="py-2 font-medium">{po.status}</td>
                  <td className="py-2">{new Date(po.expectedDelivery).toLocaleDateString()}</td>
                  <td className="py-2">
                    {po.status !== "RECEIVED" && (
                      <button
                        onClick={() => updateOrderStatus(po._id, "RECEIVED")}
                        className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
                      >
                        Mark Received
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-gray-500">No purchase orders available</p>
        )}
      </section>
    </div>
  );
}
