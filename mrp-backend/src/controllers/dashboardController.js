const Inventory = require('../models/Inventory');
const ProductionOrder = require('../models/ProductionOrder');
const PurchaseRequest = require('../models/PurchaseRequest');
const dashboardService = require("../services/dashboardService");

exports.getDashboardData = async (req, res) => {
  try {
    // Inventory summary
    const inventory = await Inventory.find();
    const totalItems = inventory.length;
    const totalStock = inventory.reduce((sum, i) => sum + i.quantity, 0);

    // Production summary
    const orders = await ProductionOrder.find();
    const pendingOrders = orders.filter(o => o.status === 'PENDING').length;
    const inProgress = orders.filter(o => o.status === 'IN_PROGRESS').length;
    const completed = orders.filter(o => o.status === 'COMPLETED').length;

    // Purchase requests summary
    const purchaseRequests = await PurchaseRequest.find();
    const pendingRequests = purchaseRequests.filter(r => r.status === 'PENDING').length;
    const approvedRequests = purchaseRequests.filter(r => r.status === 'APPROVED').length;

    // Identify low stock items (threshold = 10 for now)
    const lowStock = inventory.filter(i => i.quantity < 10);

    res.json({
      inventorySummary: { totalItems, totalStock },
      productionSummary: { pendingOrders, inProgress, completed },
      purchaseSummary: { pendingRequests, approvedRequests },
      lowStockItems: lowStock.map(i => ({
        itemName: i.itemName,
        quantity: i.quantity,
        unit: i.unit,
      })),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error loading dashboard data', error: err.message });
  }
};





exports.getDashboardSummary = async (req, res) => {
  try {
    const data = await dashboardService.fetchDashboardData();
    res.status(200).json(data);
  } catch (error) {
    console.error("Error fetching dashboard summary:", error);
    res.status(500).json({ message: "Failed to fetch dashboard summary" });
  }
};
