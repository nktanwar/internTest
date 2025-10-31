const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    productId: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    description: String,
    unit: { type: String, required: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);
