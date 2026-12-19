import express from "express";

import {
  stockIn,
  stockOut,
  getTransactions
} from "../controllers/stockController.js";

const router = express.Router();

router.get("/", getTransactions);
router.post("/stock-in", stockIn);
router.post("/stock-out", stockOut);

export default router;