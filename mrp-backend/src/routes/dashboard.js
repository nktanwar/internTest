const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { getDashboardData,getDashboardSummary } = require('../controllers/dashboardController');

// Admin, Planner, and Procurement Manager can view dashboard
router.get('/', protect, authorize('ADMIN', 'PRODUCTION_PLANNER', 'PROCUREMENT_MANAGER'), getDashboardSummary);

module.exports = router;
