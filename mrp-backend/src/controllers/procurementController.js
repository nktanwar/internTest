// controllers/procurementController.js
const PurchaseRequest = require("../models/PurchaseRequest");
const PurchaseOrder = require("../models/PurchaseOrderModel");


exports.createPurchaseRequest = async (req, res) => {
  try {
    const { itemName, itemId, quantity, unit, requestedBy, mrpRunId } = req.body;

    const pr = await PurchaseRequest.create({
      itemName,
      itemId,
      quantity,
      unit,
      requestedBy,
      mrpRunId,
    });

    res.status(201).json(pr);
  } catch (err) {
    console.error("Error creating purchase request:", err);
    res.status(500).json({ message: "Error creating purchase request" });
  }
};

exports.getAllRequests = async (req, res) => {
  try {
    const requests = await PurchaseRequest.find().sort({ createdAt: -1 });
    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: "Error fetching purchase requests" });
  }
};

exports.updateRequestStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const updated = await PurchaseRequest.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );

    if (!updated) return res.status(404).json({ message: "Request not found" });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: "Error updating status" });
  }
};


// controllers/procurementController.js


// Generate PO number helper
const generatePONumber = async () => {
  const count = await PurchaseOrder.countDocuments();
  return `PO-${String(count + 1).padStart(4, "0")}`;
};

// 📦 Create Purchase Order
exports.createPurchaseOrder = async (req, res) => {
  try {
    const { supplierName, items, orderedBy } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: "No items provided for PO" });
    }

    // Generate unique PO number
    const poNumber = await generatePONumber();

    // Mark linked purchase requests as "ORDERED"
    const requestIds = items.map((i) => i.requestId).filter(Boolean);
    await PurchaseRequest.updateMany(
      { _id: { $in: requestIds } },
      { $set: { status: "ORDERED" } }
    );

    const po = await PurchaseOrder.create({
      poNumber,
      supplierName,
      items,
      totalItems: items.length,
      orderedBy,
    });

    res.status(201).json(po);
  } catch (err) {
    console.error("Error creating PO:", err);
    res.status(500).json({ message: "Error creating purchase order" });
  }
};

// 📋 Get all Purchase Orders
exports.getAllPurchaseOrders = async (req, res) => {
  try {
    const orders = await PurchaseOrder.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: "Error fetching purchase orders" });
  }
};

// 🔄 Update PO Status
exports.updatePOStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const updated = await PurchaseOrder.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );

    if (!updated) return res.status(404).json({ message: "PO not found" });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: "Error updating PO status" });
  }
};

