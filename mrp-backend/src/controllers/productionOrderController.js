const ProductionOrder = require("../models/ProductionOrder");
const BOM = require("../models/BOM");
const Product = require("../models/Product");
const Inventory = require("../models/Inventory");

// Generate a sequential order number (simple version)
let orderCounter = 1000;
const generateOrderNumber = () => `PO-${orderCounter++}`;

// Create a new Production Order
exports.createProductionOrder = async (req, res) => {
  try {
    const { productId, quantityToProduce, startDate, endDate } = req.body;

    const product = await Product.findOne({ productId });
    if (!product)
      return res.status(400).json({ message: "Invalid Product ID" });

    const bom = await BOM.findOne({ productId });
    if (!bom)
      return res.status(400).json({ message: "No BOM found for this product" });

    // Compute required materials
    const componentsUsed = bom.components.map((c) => ({
      componentId: c.componentId,
      componentName: c.componentName,
      quantityUsed: c.quantityRequired * quantityToProduce,
      unit: c.unit,
    }));

    const productionOrder = await ProductionOrder.create({
      orderNumber: generateOrderNumber(),
      productId,
      productName: product.name,
      quantityToProduce,
      componentsUsed,
      startDate,
      endDate,
    });

    res.status(201).json(productionOrder);
  } catch (err) {
    console.error("Error creating Production Order:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// Get all production orders
exports.getAllProductionOrders = async (req, res) => {
  try {
    const orders = await ProductionOrder.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: "Error fetching production orders" });
  }
};

// Update status (e.g., start or complete)
exports.updateProductionOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const order = await ProductionOrder.findById(id);
    if (!order) return res.status(404).json({ message: "Order not found" });

    order.status = status;

    // When completed → update inventory
    if (status === "COMPLETED") {
      const product = await Inventory.findOne({ itemId: order.productId });
      if (product) {
        product.quantity += order.quantityToProduce;
        await product.save();
      } else {
        await Inventory.create({
          itemId: order.productId,
          itemName: order.productName,
          quantity: order.quantityToProduce,
          unit: "pcs",
        });
      }
    }

    await order.save();
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: "Error updating order status" });
  }
};
