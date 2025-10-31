const mongoose = require("mongoose");

const productionScheduleSchema = new mongoose.Schema({
  productId: { type: String, required: true },
  productName: String,
  quantity: Number,
  dueDate: Date,
  status: { type: String, enum: ["PENDING", "IN_PROGRESS", "COMPLETED"], default: "PENDING" }
}, { timestamps: true });

module.exports = mongoose.model("ProductionSchedule", productionScheduleSchema);
