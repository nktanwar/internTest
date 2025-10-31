//routes/bom.js

const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { createBOM, getAllBOMs, updateBOM, deleteBOM,getBOMByProductId} = require('../controllers/bomController');

// Only Admin and Production Planner can modify BOM
router.route('/')
  .get(protect, authorize('ADMIN', 'PRODUCTION_PLANNER'), getAllBOMs)
  .post(protect, authorize('ADMIN', 'PRODUCTION_PLANNER'), createBOM);

router.route('/:id')
  .put(protect, authorize('ADMIN', 'PRODUCTION_PLANNER'), updateBOM)
  .delete(protect, authorize('ADMIN ', 'PRODUCTION_PLANNER'), deleteBOM);

  // routes/bom.js
router.get('/product/:productId', protect, authorize('ADMIN', 'PRODUCTION_PLANNER'), getBOMByProductId);


module.exports = router;
