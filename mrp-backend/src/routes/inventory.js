const express = require("express");
const router = express.Router();
const {
  getAllInventory,
  addInventoryItem,
  updateInventoryItem,
  deleteInventoryItem,
} = require("../controllers/inventoryController");

router.get("/", getAllInventory);
router.post("/", addInventoryItem);
router.put("/:sku", updateInventoryItem);
router.delete("/:sku", deleteInventoryItem);

module.exports = router;
