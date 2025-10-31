const mongoose = require("mongoose");

const productionOrderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true },
    productId: { type: String, required: true },
    productName: { type: String, required: true },
    quantityToProduce: { type: Number, required: true },
    status: {
      type: String,
      enum: ["PLANNED", "IN_PROGRESS", "COMPLETED"],
      default: "PLANNED",
    },
    componentsUsed: [
      {
        componentId: String,
        componentName: String,
        quantityUsed: Number,
        unit: String,
      },
    ],
    startDate: Date,
    endDate: Date,
  },
  { timestamps: true }
);

module.exports = mongoose.model("ProductionOrder", productionOrderSchema);
