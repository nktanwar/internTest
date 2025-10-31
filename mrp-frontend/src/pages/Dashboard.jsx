import React, { useEffect, useState } from "react";
import api from "../api/axios";
import Card from "../components/Card";
import MRPSection from "../components/MRPSection";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const Dashboard = () => {
  const [erpData, setErpData] = useState(null);
  const [mrpData, setMrpData] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [erpRes, mrpRes] = await Promise.all([
          api.get("/dashboard"),
          api.get("/mrp/overview"),
        ]);
        setErpData(erpRes.data);
        setMrpData(mrpRes.data);
      } catch (err) {
        console.error("Error loading dashboard data:", err);
      }
    };
    fetchData();
  }, []);

  if (!erpData || !mrpData)
    return (
      <div className="flex h-screen items-center justify-center text-gray-500">
        Loading dashboard...
      </div>
    );

  // ERP Dashboard data
  const { productionSummary, inventorySummary, purchaseRequestsSummary } =
    erpData;

  const totalOrders = productionSummary.totalOrders;
  const completed = productionSummary.completed;
  const pending = productionSummary.pending;
  const totalItems = inventorySummary.totalItems;
  const lowStockCount = inventorySummary.lowStock.length;
  const pendingRequests = purchaseRequestsSummary.length;

  const erpChartData = [
    { name: "Completed", value: completed },
    { name: "In Progress", value: productionSummary.inProgress },
    { name: "Pending", value: pending },
  ];

  // MRP Dashboard data
  const { summary, shortages } = mrpData;
  const mrpChartData = shortages.map((s) => ({
    name: s.itemName,
    shortage: s.shortageQuantity,
  }));

  return (
    <div className="p-8 space-y-10">
      {/* ===== ERP Overview ===== */}
      <div>
        <h1 className="text-3xl font-bold text-gray-800">ERP Dashboard</h1>
        <p className="text-gray-500 mt-1">
          Overview of production, inventory, and procurement.
        </p>
      </div>

      {/* ERP Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card title="Total Production Orders">{totalOrders}</Card>
        <Card title="Low Stock Items">{lowStockCount}</Card>
        <Card title="Inventory Items">{totalItems}</Card>
        <Card title="Pending Requests">{pendingRequests}</Card>
      </div>

      {/* ERP Production Chart */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">
          Production Status Overview
        </h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={erpChartData}>
            <XAxis dataKey="name" tick={{ fill: "#6b7280" }} />
            <YAxis tick={{ fill: "#6b7280" }} />
            <Tooltip
              contentStyle={{
                backgroundColor: "#fff",
                borderRadius: "8px",
                border: "1px solid #e5e7eb",
              }}
            />
            <Bar dataKey="value" fill="#4f46e5" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Low Stock Table */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">
          Low Stock Items
        </h2>
        {inventorySummary.lowStock.length > 0 ? (
          <table className="w-full border-collapse">
            <thead>
              <tr className="text-left text-gray-600 border-b">
                <th className="py-2">SKU</th>
                <th className="py-2">Item Name</th>
                <th className="py-2">Quantity</th>
                <th className="py-2">Unit</th>
              </tr>
            </thead>
            <tbody>
              {inventorySummary.lowStock.map((item) => (
                <tr key={item.sku} className="border-b text-gray-700">
                  <td className="py-2">{item.sku}</td>
                  <td className="py-2">{item.itemName}</td>
                  <td className="py-2">{item.quantity}</td>
                  <td className="py-2">{item.unit}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-gray-500">No low stock items 🎉</p>
        )}
      </div>

     {/* Pending Requests */}
<div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
  <h2 className="text-xl font-semibold text-gray-800 mb-4">
    Pending Purchase Requests
  </h2>
  {purchaseRequestsSummary.length > 0 ? (
    <table className="w-full border-collapse">
      <thead>
        <tr className="text-left text-gray-600 border-b">
          <th className="py-2">SKU</th>
          <th className="py-2">Item</th>
          <th className="py-2">Requested By</th>
          <th className="py-2">Quantity</th>
          <th className="py-2">Status</th>
        </tr>
      </thead>
      <tbody>
        {purchaseRequestsSummary.map((req) => (
          <tr key={req.id} className="border-b text-gray-700">
            <td className="py-2">{req.sku || req.itemId?.sku || "—"}</td>
            <td className="py-2">
              {req.itemId?.itemName || req.itemName || "Unknown"}
            </td>
            <td className="py-2">{req.requestedBy}</td>
            <td className="py-2">{req.quantity}</td>
            <td className="py-2 text-yellow-600">{req.status}</td>
          </tr>
        ))}
      </tbody>
    </table>
  ) : (
    <p className="text-gray-500">No pending purchase requests 🎉</p>
  )}
</div>

      {/* ===== MRP Overview ===== */}
      <div>
        <h1 className="text-3xl font-bold text-gray-800">MRP Planning</h1>
        <p className="text-gray-500 mt-1">
          Analyze material shortages and product planning status.
        </p>
      </div>

      {/* MRP Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card title="Total Products">{summary.totalProducts}</Card>
        <Card title="Total BOMs">{summary.totalBOMs}</Card>
        <Card title="Total Components">{summary.totalComponents}</Card>
        <Card title="Shortage Items">{summary.shortageCount}</Card>
      </div>

      {/* MRP Shortages Chart */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">
          Material Shortages Overview
        </h2>
        {mrpChartData.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={mrpChartData}>
              <XAxis dataKey="name" tick={{ fill: "#6b7280" }} />
              <YAxis tick={{ fill: "#6b7280" }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#fff",
                  borderRadius: "8px",
                  border: "1px solid #e5e7eb",
                }}
              />
              <Bar dataKey="shortage" fill="#f87171" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-gray-500">No material shortages 🎉</p>
        )}
      </div>

      {/* MRP Shortage Table */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">
          Detailed Shortage List
        </h2>
        {shortages.length > 0 ? (
          <table className="w-full border-collapse">
            <thead>
              <tr className="text-left text-gray-600 border-b">
                <th className="py-2">Item</th>
                <th className="py-2">Required Qty</th>
                <th className="py-2">Available Qty</th>
                <th className="py-2 text-red-600">Shortage</th>
                <th className="py-2">Unit</th>
              </tr>
            </thead>
            <tbody>
              {shortages.map((s, i) => (
                <tr key={i} className="border-b text-gray-700">
                  <td className="py-2">{s.itemName}</td>
                  <td className="py-2">{s.requiredQuantity}</td>
                  <td className="py-2">{s.availableQuantity}</td>
                  <td className="py-2 text-red-600">{s.shortageQuantity}</td>
                  <td className="py-2">{s.unit}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-gray-500">All materials are sufficient 🎉</p>
        )}
      </div>
           <MRPSection />
    </div>
  );
};

export default Dashboard;
