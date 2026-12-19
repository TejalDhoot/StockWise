
import mongoose from "mongoose";

const stockTransactionSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: [true, "Product is required"]
    },

    type: {
      type: String,
      required: true,
      enum: ["IN", "OUT"]
    },

    quantity: {
      type: Number,
      required: [true, "Transaction quantity is required"],
      min: [1, "Transaction quantity must be at least 1"],
      validate: {
        validator: Number.isInteger,
        message: "Transaction quantity must be a whole number"
      }
    },

    previousQuantity: {
      type: Number,
      required: true,
      min: 0
    },

    newQuantity: {
      type: Number,
      required: true,
      min: 0
    },

    note: {
      type: String,
      trim: true,
      default: ""
    }
  },
  {
    timestamps: true
  }
);

const StockTransaction = mongoose.model(
  "StockTransaction",
  stockTransactionSchema
);

export default StockTransaction;
