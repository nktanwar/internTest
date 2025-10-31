const mongoose = require('mongoose');

const purchaseOrderSchema = new mongoose.Schema({
   poNumber: { type: String, unique: true, required: true },
  requestId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'PurchaseRequest',
    required: true
  },
  items: [
    {
      material: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true
      },
      quantity: { type: Number, required: true }
    }
  ],
  supplierName: { type: String, required: true },
  orderDate: { type: Date, default: Date.now },
  expectedDelivery: { type: Date },
  status: {
    type: String,
    enum: ['PENDING', 'ORDERED', 'RECEIVED', 'CANCELLED'],
    default: 'PENDING'
  },
  remarks: { type: String }
});

module.exports = mongoose.model('PurchaseOrder', purchaseOrderSchema);
