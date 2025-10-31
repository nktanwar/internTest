const Inventory = require('../models/Inventory');


// Get all inventory items
exports.getAllInventory = async (req, res) => {
  try {
    const items = await Inventory.find();
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};

// Add new item
exports.addInventoryItem = async (req, res) => {
  try {
    const { sku, itemName, quantity, unit, reorderLevel } = req.body;

    const exists = await Inventory.findOne({ sku });
    if (exists) return res.status(400).json({ error: "Item already exists" });

    const item = new Inventory({ sku, itemName, quantity, unit, reorderLevel });
    await item.save();
    res.status(201).json(item);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};

// Update item quantity or details
exports.updateInventoryItem = async (req, res) => {
  try {
    const { sku } = req.params;
    const updates = req.body;
    const item = await Inventory.findOneAndUpdate({ sku }, updates, { new: true });

    if (!item) return res.status(404).json({ error: "Item not found" });
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};

// Delete item
exports.deleteInventoryItem = async (req, res) => {
  try {
    const { sku } = req.params;
    const item = await Inventory.findOneAndDelete({ sku });
    if (!item) return res.status(404).json({ error: "Item not found" });
    res.json({ message: "Item deleted" });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};
