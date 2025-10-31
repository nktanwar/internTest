require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");

const Product = require("../models/Product");
const BOM = require("../models/BOM");
const Inventory = require("../models/Inventory");
const MRPRun = require("../models/MRPRun");
const PurchaseRequest = require("../models/PurchaseRequest");
const PurchaseOrder = require("../models/PurchaseOrderModel");
const ProductionOrder = require("../models/ProductionOrder");
const ProductionSchedule = require("../models/ProductionSchedule");

(async () => {
  try {
    await connectDB();
    console.log("✅ MongoDB connected");

    console.log("🧹 Clearing old data...");
    await Promise.all([
      Product.deleteMany({}),
      BOM.deleteMany({}),
      Inventory.deleteMany({}),
      MRPRun.deleteMany({}),
      PurchaseRequest.deleteMany({}),
      PurchaseOrder.deleteMany({}),
      ProductionOrder.deleteMany({}),
      ProductionSchedule.deleteMany({})
    ]);

    // ===== PRODUCTS =====
    const products = await Product.insertMany([
      { productId: "P001", name: "Widget A", description: "Standard widget", unit: "pcs" },
      { productId: "P002", name: "Widget B", description: "Advanced widget", unit: "pcs" },
      { productId: "P003", name: "Gadget C", description: "Basic gadget", unit: "pcs" },
      { productId: "P004", name: "Gadget D", description: "Premium gadget", unit: "pcs" },
      { productId: "P005", name: "Machine E", description: "Complex machine", unit: "pcs" },
    ]);
    console.log("✅ Products seeded");

    // ===== INVENTORY =====
    const inventory = await Inventory.insertMany([
      { sku: "C001", itemName: "Steel Rod", quantity: 100, unit: "kg" },
      { sku: "C002", itemName: "Plastic Sheet", quantity: 200, unit: "kg" },
      { sku: "C003", itemName: "Screw Pack", quantity: 500, unit: "pcs" },
      { sku: "C004", itemName: "Motor", quantity: 20, unit: "pcs" },
      { sku: "C005", itemName: "Sensor", quantity: 40, unit: "pcs" },
    ]);
    console.log("✅ Inventory seeded");

    // ===== BOMS =====
    const boms = products.map((p, i) => ({
      productId: p.productId,
      components: [
        {
          componentId: inventory[i % inventory.length]._id.toString(),
          componentName: inventory[i % inventory.length].itemName,
          quantityRequired: 3 + i,
          unit: inventory[i % inventory.length].unit,
        },
        {
          componentId: inventory[(i + 1) % inventory.length]._id.toString(),
          componentName: inventory[(i + 1) % inventory.length].itemName,
          quantityRequired: 2,
          unit: inventory[(i + 1) % inventory.length].unit,
        },
      ],
    }));
    await BOM.insertMany(boms);
    console.log("✅ BOMs seeded");

    // ===== MRP RUN =====
    const mrpRun = await MRPRun.create({
      summary: { totalRequiredComponents: 10, totalShortageItems: 2 },
      requirements: inventory.map((inv) => ({
        componentId: inv._id.toString(),
        componentName: inv.itemName,
        unit: inv.unit,
        requiredQty: 100,
        availableQty: inv.quantity,
        shortageQty: Math.max(0, 100 - inv.quantity),
        referencedInventoryId: inv._id,
      })),
    });
    console.log("✅ MRP Run seeded");

    // ===== PURCHASE REQUESTS =====
    const requests = await PurchaseRequest.insertMany(
      inventory.slice(0, 4).map((inv, i) => ({
        itemName: inv.itemName,
        itemId: inv._id,
        quantity: 40 + i * 10,
        unit: inv.unit,
        requestedBy: "planner1",
        mrpRunId: mrpRun._id,
        status: i % 2 === 0 ? "APPROVED" : "PENDING",
      }))
    );
    console.log("✅ Purchase Requests seeded");

    // ===== PURCHASE ORDERS =====
    const purchaseOrders = await Promise.all(
      requests
        .filter((r) => r.status === "APPROVED")
        .map((req, i) =>
          PurchaseOrder.create({
            poNumber: `PO-${Date.now()}-${i}`,
            requestId: req._id,
            items: [
              {
                material: products[i % products.length]._id,
                quantity: req.quantity,
              },
            ],
            supplierName: "Industrial Supply Co.",
            expectedDelivery: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
            status: "ORDERED",
            remarks: "Auto-seeded test order",
          })
        )
    );
    console.log("✅ Purchase Orders seeded");

    // ===== PRODUCTION ORDERS =====
    const productionOrders = await ProductionOrder.insertMany(
      products.map((prod, i) => ({
        orderNumber: `PR-${1000 + i}`,
        productId: prod.productId,
        productName: prod.name,
        quantityToProduce: 20 + i * 5,
        status: i % 2 === 0 ? "PLANNED" : "IN_PROGRESS",
        componentsUsed: [
          {
            componentId: inventory[i % inventory.length]._id.toString(),
            componentName: inventory[i % inventory.length].itemName,
            quantityUsed: 5,
            unit: inventory[i % inventory.length].unit,
          },
        ],
        startDate: new Date(),
      }))
    );
    console.log("✅ Production Orders seeded");

    // ===== PRODUCTION SCHEDULE =====
    const schedules = await ProductionSchedule.insertMany(
      products.map((prod, i) => ({
        productId: prod.productId,
        productName: prod.name,
        quantity: 15 + i * 3,
        dueDate: new Date(Date.now() + (i + 3) * 86400000),
        status: "PENDING",
      }))
    );
    console.log("✅ Production Schedules seeded");

    console.log("\n🎉 All data seeded successfully!");
    process.exit(0);
  } catch (err) {
    console.error("❌ Error seeding data:", err);
    process.exit(1);
  }
})();
