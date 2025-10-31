import React, { useState, useEffect } from "react";
import api from "../api/axios";

export default function MRPSection() {
  const [mrp, setMrp] = useState(null);
  const [loading, setLoading] = useState(false);
  const [creatingPRs, setCreatingPRs] = useState(false);
  const [message, setMessage] = useState("");

  // Fetch latest MRP results on mount
  const fetchMRPResults = async () => {
    try {
      const res = await api.get("/mrp/results/latest");
      setMrp(res.data);
    } catch (err) {
      console.error("Error fetching MRP results:", err);
    }
  };

  useEffect(() => {
    fetchMRPResults();
  }, []);

  // Run MRP calculation
  const handleRunMRP = async () => {
    setLoading(true);
    setMessage("");
    try {
      const res = await api.post("/mrp/run");
      setMrp(res.data.run);
      setMessage("✅ MRP run completed successfully!");
    } catch (err) {
      console.error(err);
      setMessage("❌ Failed to run MRP");
    } finally {
      setLoading(false);
    }
  };

  // Create purchase requests from shortages
  const handleCreatePRs = async () => {
    if (!mrp?._id) return;
    setCreatingPRs(true);
    setMessage("");
    try {
      const res = await api.post(`/mrp/results/${mrp._id}/purchase-requests`);
      setMessage(`✅ ${res.data.created.length} Purchase Requests created.`);
    } catch (err) {
      console.error(err);
      setMessage("❌ Failed to create Purchase Requests");
    } finally {
      setCreatingPRs(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold text-gray-800">
          ⚙️ MRP Planning
        </h2>
        <div className="space-x-2">
          <button
            onClick={handleRunMRP}
            disabled={loading}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg disabled:opacity-50"
          >
            {loading ? "Running..." : "Run MRP"}
          </button>
          {mrp && (
            <button
              onClick={handleCreatePRs}
              disabled={creatingPRs}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg disabled:opacity-50"
            >
              {creatingPRs ? "Creating..." : "Create Purchase Requests"}
            </button>
          )}
        </div>
      </div>

      {message && <p className="text-sm text-gray-700">{message}</p>}

      {mrp ? (
        <div className="space-y-4">
          <p className="text-gray-600">
            Last Run:{" "}
            <span className="font-semibold">
              {new Date(mrp.runAt).toLocaleString()}
            </span>
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-gray-50 p-4 rounded-lg text-center">
              <p className="text-sm text-gray-500">Total Components</p>
              <p className="text-lg font-bold">{mrp.summary.totalRequiredComponents}</p>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg text-center">
              <p className="text-sm text-gray-500">Shortages</p>
              <p className="text-lg font-bold text-red-600">{mrp.summary.totalShortageItems}</p>
            </div>
          </div>

          {/* Shortage Table */}
          <div>
            <h3 className="text-lg font-semibold text-gray-700 mb-2">
              Component Shortages
            </h3>
            {mrp.requirements.some((r) => r.shortageQty > 0) ? (
              <table className="w-full border-collapse">
                <thead>
                  <tr className="text-left text-gray-600 border-b">
                    <th className="py-2">Component ID</th>
                    <th className="py-2">Name</th>
                    <th className="py-2">Required</th>
                    <th className="py-2">Available</th>
                    <th className="py-2 text-red-600">Shortage</th>
                    <th className="py-2">Unit</th>
                  </tr>
                </thead>
                <tbody>
                  {mrp.requirements
                    .filter((r) => r.shortageQty > 0)
                    .map((r) => (
                      <tr key={r.componentId} className="border-b text-gray-700">
                        <td className="py-2">{r.componentId}</td>
                        <td className="py-2">{r.componentName}</td>
                        <td className="py-2">{r.requiredQty}</td>
                        <td className="py-2">{r.availableQty}</td>
                        <td className="py-2 text-red-600">{r.shortageQty}</td>
                        <td className="py-2">{r.unit}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            ) : (
              <p className="text-gray-500">No shortages 🎉</p>
            )}
          </div>
        </div>
      ) : (
        <p className="text-gray-500">No MRP results yet. Run MRP to generate data.</p>
      )}
    </div>
  );
}
