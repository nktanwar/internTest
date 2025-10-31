const ProductionSchedule = require("../models/ProductionSchedule");
const Inventory = require("../models/Inventory");
const PurchaseRequest = require("../models/PurchaseRequest");

exports.fetchDashboardData = async () => {
  // Fetch all data in parallel for efficiency
  const [schedules, inventory, pendingRequests] = await Promise.all([
    ProductionSchedule.find(),
    Inventory.find(),
    PurchaseRequest.find({ status: "PENDING" }).populate("itemId")
  ]);

  // --- Production Summary ---
  const totalOrders = schedules.length;
  const completed = schedules.filter(s => s.status === "COMPLETED").length;
  const inProgress = schedules.filter(s => s.status === "IN_PROGRESS").length;
  const pending = schedules.filter(s => s.status === "PENDING").length;

  const productionSummary = {
    totalOrders,
    completed,
    inProgress,
    pending,
    upcoming: schedules
      .filter(s => s.status !== "COMPLETED")
      .slice(0, 5) // only show top 5 upcoming
      .map(s => ({
        id: s._id,
        productId: s.productId,
        productName: s.productName,
        dueDate: s.dueDate,
        status: s.status
      }))
  };

  // --- Inventory Summary ---
  const totalItems = inventory.length;
  const lowStock = inventory.filter(i => i.quantity < 50); // adjustable threshold
  const totalStock = inventory.reduce((sum, i) => sum + i.quantity, 0);

  const inventorySummary = {
    totalItems,
    totalStock,
    lowStock: lowStock.map(i => ({
      sku: i.sku,
      itemName: i.itemName,
      quantity: i.quantity,
      unit: i.unit
    }))
  };

  // --- Purchase Requests Summary ---
  const purchaseRequestsSummary = pendingRequests.map(pr => ({
    id: pr._id,
    itemName: pr.itemId?.itemName || pr.itemName || "Unknown", // ✅ fixed
    sku: pr.item?.sku,
    quantity: pr.quantity,
    requestedBy: pr.requestedBy,
    status: pr.status,
    createdAt: pr.createdAt
  }));

  return {
    productionSummary,
    inventorySummary,
    purchaseRequestsSummary
  };
};
