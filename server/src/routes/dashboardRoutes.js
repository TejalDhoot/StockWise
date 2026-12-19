
import express from "express";

import {
  getDashboardStats,
  getStockMovement
} from "../controllers/dashboardController.js";

const router = express.Router();

router.get("/stats", getDashboardStats);
router.get("/stock-movement", getStockMovement);

export default router;
