// src/routes/procurementRoutes.js
const express = require("express");
const router = express.Router();

const {
  createPurchaseRequest,
  getAllRequests,
  updateRequestStatus,
  createPurchaseOrder,
  getAllPurchaseOrders,
  updatePOStatus,
} = require("../controllers/procurementController");

const { protect, authorize } = require("../middleware/auth");

// Purchase Requests
router
  .route("/requests")
  .post(protect, authorize("PRODUCTION_PLANNER", "ADMIN"), createPurchaseRequest)
  .get(protect, authorize("ADMIN", "PROCUREMENT_MANAGER"), getAllRequests);

router
  .route("/requests/:id/status")
  .patch(protect, authorize("ADMIN", "PROCUREMENT_MANAGER"), updateRequestStatus);

// Purchase Orders
router
  .route("/orders")
  .post(protect, authorize("PROCUREMENT_MANAGER", "ADMIN"), createPurchaseOrder)
  .get(protect, authorize("PROCUREMENT_MANAGER", "ADMIN"), getAllPurchaseOrders);

router
  .route("/orders/:id/status")
  .patch(protect, authorize("PROCUREMENT_MANAGER", "ADMIN"), updatePOStatus);

module.exports = router;
