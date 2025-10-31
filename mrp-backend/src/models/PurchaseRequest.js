// models/PurchaseRequest.js
const mongoose = require("mongoose");

const purchaseRequestSchema = new mongoose.Schema(
  {
    itemName: { type: String, required: true },
    itemId: { type: mongoose.Schema.Types.ObjectId, ref: "Inventory", required: true },
    quantity: { type: Number, required: true },
    unit: { type: String },
    status: {
      type: String,
      enum: ["PENDING", "APPROVED", "REJECTED", "ORDERED"],
      default: "PENDING",
    },
    requestedBy: { type: String, required: true },
    mrpRunId: { type: mongoose.Schema.Types.ObjectId, ref: "MRPRun" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("PurchaseRequest", purchaseRequestSchema);
