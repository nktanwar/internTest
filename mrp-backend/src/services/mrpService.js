// src/services/mrpService.js
const ProductionOrder = require("../models/ProductionOrder");
const BOM = require("../models/BOM");
const Inventory = require("../models/Inventory");
const MRPRun = require("../models/MRPRun");

/**
 * Runs MRP: aggregates required components from active production orders
 * and compares against inventory to produce shortages.
 *
 * Active statuses considered: PLANNED, IN_PROGRESS
 *
 * Returns created MRPRun document.
 */
exports.runMRP = async () => {
  // 1. fetch active production orders
  const activeOrders = await ProductionOrder.find({
    status: { $in: ["PLANNED", "IN_PROGRESS"] }
  });

  // 2. fetch BOMs and inventory
  const boms = await BOM.find();
  const inventoryList = await Inventory.find();

  // build inventory map keyed by sku
  const invBySku = {};
  inventoryList.forEach((it) => {
    // Inventory model fields: sku, itemName, quantity, unit
    invBySku[it.sku] = it;
  });

  // 3. aggregate requirements per componentId
  const reqMap = {}; // componentId -> aggregated required {componentName, unit, requiredQty}
  for (const order of activeOrders) {
    // find BOM for productId
    const bom = boms.find((b) => b.productId === order.productId);
    if (!bom) continue; // no bom => skip (could log)
    for (const comp of bom.components) {
      const qtyForOrder = (comp.quantityRequired || 0) * (order.quantityToProduce || order.quantity || 1); // handle different field names
      if (!reqMap[comp.componentId]) {
        reqMap[comp.componentId] = {
          componentId: comp.componentId,
          componentName: comp.componentName || comp.componentId,
          unit: comp.unit || "",
          requiredQty: 0
        };
      }
      reqMap[comp.componentId].requiredQty += qtyForOrder;
    }
  }

  // 4. compute shortages by comparing inventory
  const requirements = [];
  Object.values(reqMap).forEach((r) => {
    const inv = invBySku[r.componentId]; // we assume sku == componentId
    const availableQty = inv ? inv.quantity : 0;
    const shortageQty = Math.max(r.requiredQty - availableQty, 0);
    requirements.push({
      componentId: r.componentId,
      componentName: r.componentName,
      unit: r.unit,
      requiredQty: r.requiredQty,
      availableQty,
      shortageQty,
      referencedInventoryId: inv ? inv._id : null
    });
  });

  // summary
  const totalRequiredComponents = requirements.length;
  const totalShortageItems = requirements.filter((x) => x.shortageQty > 0).length;

  // 5. persist MRPRun
  const mrpRun = await MRPRun.create({
    summary: { totalRequiredComponents, totalShortageItems },
    requirements
  });

  return mrpRun;
};

/**
 * Returns latest run or list
 */
exports.getLatestMRPRun = async () => {
  const latest = await MRPRun.findOne().sort({ runAt: -1 });
  return latest;
};

/**
 * Given a MRPRun id or array of requirement items, create PurchaseRequest(s)
 * For each shortage item, creates PurchaseRequest with item pointing to Inventory._id
 * If inventory item missing, optionally create a placeholder Inventory entry with quantity 0,
 * and then create the PurchaseRequest.
 *
 * requesterId: id of user creating the requests (you can pass req.user.id)
 *
 * Returns array of created PurchaseRequest docs.
 */
exports.createPurchaseRequestsFromRun = async (runId, requesterId) => {
  const PurchaseRequest = require("../models/PurchaseRequest");
  const Inventory = require("../models/Inventory");
  const MRPRun = require("../models/MRPRun");

  const run = await MRPRun.findById(runId);
  if (!run) throw new Error("MRP run not found");

  const created = [];

  for (const reqItem of run.requirements.filter((r) => r.shortageQty > 0)) {
    let inventoryItem = null;
    if (reqItem.referencedInventoryId) {
      inventoryItem = await Inventory.findById(reqItem.referencedInventoryId);
    } else {
      // try find by sku == componentId
      inventoryItem = await Inventory.findOne({ sku: reqItem.componentId });
    }

    // if not exists, create placeholder inventory so PurchaseRequest can reference it
    if (!inventoryItem) {
      inventoryItem = await Inventory.create({
        sku: reqItem.componentId,
        itemName: reqItem.componentName,
        quantity: 0,
        unit: reqItem.unit || "pcs"
      });
    }

    // Create purchase request
    const pr = await PurchaseRequest.create({
      item: inventoryItem._id,
      requestedBy: requesterId || "system",
      quantity: reqItem.shortageQty,
      status: "PENDING"
    });

    created.push(pr);
  }

  return created;
};
