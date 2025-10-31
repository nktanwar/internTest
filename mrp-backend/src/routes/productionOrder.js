const express = require("express");
const router = express.Router();
const {
  createProductionOrder,
  getAllProductionOrders,
  updateProductionOrderStatus,
} = require("../controllers/productionOrderController");

router.post("/", createProductionOrder);
router.get("/", getAllProductionOrders);
router.put("/:id/status", updateProductionOrderStatus);

module.exports = router;
