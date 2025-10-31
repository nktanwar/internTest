const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  createPurchaseOrder,
  getAllPurchaseOrders,
  updatePurchaseOrderStatus
} = require('../controllers/purchaseOrderController');

router
  .route('/')
  .get(protect, authorize('ADMIN', 'PURCHASING_MANAGER'), getAllPurchaseOrders)
  .post(protect, authorize('ADMIN', 'PURCHASING_MANAGER'), createPurchaseOrder);

router
  .route('/:id/status')
  .put(protect, authorize('ADMIN', 'PURCHASING_MANAGER'), updatePurchaseOrderStatus);

module.exports = router;
