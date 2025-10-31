//models/BOM.js

const mongoose = require('mongoose');

const bomSchema = new mongoose.Schema(
  {
    productId: { type: String, required: true },
    components: [
      {
        componentId: { type: String, required: true },
        componentName: String,
        quantityRequired: { type: Number, required: true },
        unit: String
      }
    ]
  },
  { timestamps: true }
);

module.exports = mongoose.model('BOM', bomSchema);
