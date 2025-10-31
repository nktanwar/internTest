const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema(
  {
    sku: { type: String, required: true, unique: true },
    itemName: { type: String, required: true },
    quantity: { type: Number, default: 0 },
    unit: { type: String, required: true },
    reorderLevel: { type: Number, default: 10 }, // for low stock alerts
  },
  { timestamps: true }
);



module.exports = mongoose.model('Inventory', inventorySchema);
