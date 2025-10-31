const Product = require("../models/Product");
const BOM = require("../models/BOM");
const Inventory = require("../models/Inventory");
const ProductionOrder = require("../models/ProductionOrder");
// src/controllers/mrpController.js
const mrpService = require("../services/mrpService");

exports.getMRPOverview = async (req, res) => {
  try {
    const [totalProducts, totalBOMs, totalInventoryItems, totalProductionOrders] = await Promise.all([
      Product.countDocuments(),
      BOM.countDocuments(),
      Inventory.countDocuments(),
      ProductionOrder.countDocuments()
    ]);

    // Fetch all BOMs and inventory
    const boms = await BOM.find();
    const inventory = await Inventory.find();

    const shortages = [];

    for (const bom of boms) {
      for (const component of bom.components) {
        const stock = inventory.find(i => i.itemId === component.componentId);
        const availableQty = stock ? stock.quantity : 0;

        if (availableQty < component.quantityRequired) {
          shortages.push({
            productId: bom.productId,
            componentId: component.componentId,
            componentName: component.componentName,
            requiredQty: component.quantityRequired,
            availableQty,
            shortage: component.quantityRequired - availableQty
          });
        }
      }
    }

    res.json({
      summary: {
        totalProducts,
        totalBOMs,
        totalInventoryItems,
        totalProductionOrders
      },
      shortages
    });
  } catch (error) {
    console.error("Error in getMRPOverview:", error);
    res.status(500).json({ message: "Failed to fetch MRP overview", error });
  }
};




exports.runMRP = async (req, res) => {
  try {
    const run = await mrpService.runMRP();
    res.status(201).json({ message: "MRP run completed", run });
  } catch (err) {
    console.error("Error running MRP:", err);
    res.status(500).json({ message: "Failed to run MRP", error: err.message });
  }
};

exports.getLatestResults = async (req, res) => {
  try {
    const latest = await mrpService.getLatestMRPRun();
    if (!latest) return res.status(404).json({ message: "No MRP run found" });
    res.json(latest);
  } catch (err) {
    console.error("Error fetching MRP results:", err);
    res.status(500).json({ message: "Failed to fetch results" });
  }
};

exports.createPRsFromRun = async (req, res) => {
  try {
    const runId = req.params.runId;
    const userId = req.user?.id || req.user?._id || "system";
    const created = await mrpService.createPurchaseRequestsFromRun(runId, userId);
    res.status(201).json({ message: "Purchase requests created", created });
  } catch (err) {
    console.error("Error creating purchase requests:", err);
    res.status(500).json({ message: "Failed to create purchase requests", error: err.message });
  }
};

