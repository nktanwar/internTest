const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  createProduct,
  getAllProducts,
  updateProduct,
  deleteProduct
} = require('../controllers/productController');

// All product routes are restricted to ADMIN or PRODUCTION_PLANNER
router.route('/')
  .get(protect, authorize('ADMIN', 'PRODUCTION_PLANNER'), getAllProducts)
  .post(protect, authorize('ADMIN', 'PRODUCTION_PLANNER'), createProduct);

router.route('/:id')
  .put(protect, authorize('ADMIN', 'PRODUCTION_PLANNER'), updateProduct)
  .delete(protect, authorize('ADMIN'), deleteProduct);

module.exports = router;
