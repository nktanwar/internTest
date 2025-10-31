const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { createRequest, getRequests, updateStatus } = require('../controllers/purchaseRequestController');

router.route('/')
  .get(protect, authorize('ADMIN', 'PROCUREMENT_MANAGER'), getRequests)
  .post(protect, authorize('ADMIN', 'PROCUREMENT_MANAGER'), createRequest);

router.route('/:id')
  .put(protect, authorize('ADMIN', 'PROCUREMENT_MANAGER'), updateStatus);

module.exports = router;
