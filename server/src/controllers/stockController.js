
import mongoose from "mongoose";

import Product from "../models/Product.js";
import StockTransaction from "../models/StockTransaction.js";

// STOCK IN
export const stockIn = async (req, res, next) => {
  let session;

  try {
    const { productId, quantity, note = "" } = req.body;

    // Validate product ID
    if (
      typeof productId !== "string" ||
      !mongoose.Types.ObjectId.isValid(productId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid product ID is required"
      });
    }

    // Validate quantity
    if (!Number.isInteger(quantity) || quantity <= 0) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be a positive whole number"
      });
    }

    // Validate note
    if (typeof note !== "string") {
      return res.status(400).json({
        success: false,
        message: "Transaction note must be text"
      });
    }

    session = await mongoose.startSession();

    let transaction;

    await session.withTransaction(async () => {
      const product = await Product.findById(productId).session(session);

      if (!product) {
        const error = new Error("Product not found");
        error.statusCode = 404;
        throw error;
      }

      const previousQuantity = product.quantity;
      const newQuantity = previousQuantity + quantity;

      product.quantity = newQuantity;
      await product.save({ session });

      const records = await StockTransaction.create(
        [{
          product: product._id,
          type: "IN",
          quantity,
          previousQuantity,
          newQuantity,
          note: note.trim()
        }],
        { session }
      );

      transaction = records[0];
    });

    res.status(201).json({
      success: true,
      message: "Stock added successfully",
      data: transaction
    });
  } catch (error) {
    next(error);
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

// STOCK OUT
export const stockOut = async (req, res, next) => {
  let session;

  try {
    const { productId, quantity, note = "" } = req.body;

    // Validate product ID
    if (
      typeof productId !== "string" ||
      !mongoose.Types.ObjectId.isValid(productId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid product ID is required"
      });
    }

    // Validate quantity
    if (!Number.isInteger(quantity) || quantity <= 0) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be a positive whole number"
      });
    }

    // Validate note
    if (typeof note !== "string") {
      return res.status(400).json({
        success: false,
        message: "Transaction note must be text"
      });
    }

    session = await mongoose.startSession();

    let transaction;

    await session.withTransaction(async () => {
      const product = await Product.findById(productId).session(session);

      if (!product) {
        const error = new Error("Product not found");
        error.statusCode = 404;
        throw error;
      }

      // Prevent negative stock
      if (product.quantity < quantity) {
        const error = new Error("Insufficient stock available");
        error.statusCode = 400;
        throw error;
      }

      const previousQuantity = product.quantity;
      const newQuantity = previousQuantity - quantity;

      product.quantity = newQuantity;
      await product.save({ session });

      const records = await StockTransaction.create(
        [{
          product: product._id,
          type: "OUT",
          quantity,
          previousQuantity,
          newQuantity,
          note: note.trim()
        }],
        { session }
      );

      transaction = records[0];
    });

    res.status(201).json({
      success: true,
      message: "Stock removed successfully",
      data: transaction
    });
  } catch (error) {
    next(error);
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

// GET ALL STOCK TRANSACTIONS
export const getTransactions = async (req, res, next) => {
  try {
    const transactions = await StockTransaction.find()
      .populate("product", "name sku")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: transactions.length,
      data: transactions
    });
  } catch (error) {
    next(error);
  }
};
