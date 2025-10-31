const mongoose = require("mongoose");

const mrpRunSchema = new mongoose.Schema({
  runAt: { type: Date, default: Date.now },
  summary: {
    totalRequiredComponents: { type: Number, default: 0 },
    totalShortageItems: { type: Number, default: 0 }
  },
  requirements: [
    {
      componentId: String,
      componentName: String,
      unit: String,
      requiredQty: Number,
      availableQty: Number,
      shortageQty: Number,
      referencedInventoryId: { type: mongoose.Schema.Types.ObjectId, ref: "Inventory", default: null }
    }
  ]
}, { timestamps: true });

module.exports = mongoose.model("MRPRun", mrpRunSchema);
