const mongoose = require("mongoose");
const dotenv = require("dotenv");
dotenv.config();

const ProductionSchedule = require("../models/ProductionSchedule");
const Inventory = require("../models/Inventory");
const PurchaseRequest = require("../models/PurchaseRequest");

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/mrp_system";

const seedData = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("✅ Connected to MongoDB");

    // Clear existing data
    await Promise.all([
      ProductionSchedule.deleteMany(),
      Inventory.deleteMany(),
      PurchaseRequest.deleteMany(),
    ]);

    console.log("🧹 Cleared existing data");

    // --- Inventory ---
    const inventory = await Inventory.insertMany([
      { itemName: "Steel Rod", sku: "RM-001", quantity: 30, unit: "kg" },
      { itemName: "Copper Wire", sku: "RM-002", quantity: 120, unit: "m" },
      { itemName: "Plastic Casing", sku: "RM-003", quantity: 75, unit: "pcs" },
      { itemName: "Lubricant", sku: "RM-004", quantity: 15, unit: "liters" },
      { itemName: "Circuit Board", sku: "RM-005", quantity: 200, unit: "pcs" },
    ]);

    console.log("📦 Inventory data seeded");

    // --- Production Schedules ---
    const schedules = await ProductionSchedule.insertMany([
      {
        productId: "P-1001",
        productName: "Widget A",
        quantity: 500,
        dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        status: "PENDING",
      },
      {
        productId: "P-1002",
        productName: "Gadget B",
        quantity: 300,
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        status: "IN_PROGRESS",
      },
      {
        productId: "P-1003",
        productName: "Device C",
        quantity: 200,
        dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        status: "COMPLETED",
      },
      {
        productId: "P-1004",
        productName: "Component D",
        quantity: 150,
        dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
        status: "PENDING",
      },
    ]);

    console.log("🏭 Production schedules seeded");

    // --- Purchase Requests ---
    const requests = await PurchaseRequest.insertMany([
      {
        item: inventory[0]._id,
        requestedBy: "Planner1",
        quantity: 40,
        status: "PENDING",
      },
      {
        item: inventory[3]._id,
        requestedBy: "Planner2",
        quantity: 20,
        status: "PENDING",
      },
      {
        item: inventory[1]._id,
        requestedBy: "Planner1",
        quantity: 100,
        status: "APPROVED",
      },
    ]);

    console.log("📑 Purchase requests seeded");

    console.log("\n🎉 Data seeding complete!");
    process.exit(0);
  } catch (err) {
    console.error("❌ Error seeding data:", err);
    process.exit(1);
  }
};

seedData();
