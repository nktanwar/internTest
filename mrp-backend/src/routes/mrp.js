const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/auth");
const { runMRP, getLatestResults, createPRsFromRun,getMRPOverview } = require("../controllers/mrpController");

router.get("/overview", getMRPOverview);

// run MRP (only production planners or admin)
router.post("/run", protect, authorize("PRODUCTION_PLANNER", "ADMIN"), runMRP);

// get latest MRP results
router.get("/results/latest", protect, authorize("PRODUCTION_PLANNER", "ADMIN"), getLatestResults);

// create purchase requests from a run
router.post("/results/:runId/purchase-requests", protect, authorize("PRODUCTION_PLANNER", "ADMIN"), createPRsFromRun);




module.exports = router;
