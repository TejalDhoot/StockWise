
import mongoose from "mongoose";

import Product from "../models/Product.js";
import Category from "../models/Category.js";
import StockTransaction from "../models/StockTransaction.js";

// Helper: Validate a non-negative number
const isValidNonNegativeNumber = (value) => {
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    value >= 0
  );
};

// Helper: Validate a non-negative whole number
const isValidWholeNumber = (value) => {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 0
  );
};

// GET all products
export const getProducts = async (req, res, next) => {
  try {
    const products = await Product.find()
      .populate("category", "name")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: products.length,
      data: products
    });
  } catch (error) {
    next(error);
  }
};

// GET a single product
export const getProductById = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID"
      });
    }

    const product = await Product.findById(req.params.id)
      .populate("category", "name");

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    res.status(200).json({
      success: true,
      data: product
    });
  } catch (error) {
    next(error);
  }
};

// CREATE a product
export const createProduct = async (req, res, next) => {
  try {
    const {
      name,
      sku,
      description,
      category,
      price,
      quantity = 0,
      minStockLevel = 5
    } = req.body;

    // Required fields
    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof sku !== "string" ||
      !sku.trim() ||
      !category ||
      price === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, SKU, category and price are required"
      });
    }

    // Price validation
    if (!isValidNonNegativeNumber(price)) {
      return res.status(400).json({
        success: false,
        message: "Price must be a valid non-negative number"
      });
    }

    // Quantity validation
    if (!isValidWholeNumber(quantity)) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be a non-negative whole number"
      });
    }

    // Minimum stock validation
    if (!isValidWholeNumber(minStockLevel)) {
      return res.status(400).json({
        success: false,
        message: "Minimum stock level must be a non-negative whole number"
      });
    }

    // Category ID validation
    if (!mongoose.Types.ObjectId.isValid(category)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID"
      });
    }

    // Check whether category exists
    const categoryExists = await Category.exists({
      _id: category
    });

    if (!categoryExists) {
      return res.status(404).json({
        success: false,
        message: "Selected category does not exist"
      });
    }

    const product = await Product.create({
      name: name.trim(),
      sku: sku.trim().toUpperCase(),
      description,
      category,
      price,
      quantity,
      minStockLevel
    });

    res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: product
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE a product
export const updateProduct = async (req, res, next) => {
  try {
    const {
      name,
      sku,
      description,
      category,
      price,
      minStockLevel
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID"
      });
    }

    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    // Validate name
    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Product name cannot be empty"
        });
      }

      product.name = name.trim();
    }

    // Validate SKU
    if (sku !== undefined) {
      if (typeof sku !== "string" || !sku.trim()) {
        return res.status(400).json({
          success: false,
          message: "SKU cannot be empty"
        });
      }

      product.sku = sku.trim().toUpperCase();
    }

    if (description !== undefined) {
      if (typeof description !== "string") {
        return res.status(400).json({
          success: false,
          message: "Description must be text"
        });
      }

      product.description = description;
    }

    // Validate category
    if (category !== undefined) {
      if (!mongoose.Types.ObjectId.isValid(category)) {
        return res.status(400).json({
          success: false,
          message: "Invalid category ID"
        });
      }

      const categoryExists = await Category.exists({
        _id: category
      });

      if (!categoryExists) {
        return res.status(404).json({
          success: false,
          message: "Selected category does not exist"
        });
      }

      product.category = category;
    }

    // Validate price
    if (price !== undefined) {
      if (!isValidNonNegativeNumber(price)) {
        return res.status(400).json({
          success: false,
          message: "Price must be a valid non-negative number"
        });
      }

      product.price = price;
    }

    // Validate minimum stock level
    if (minStockLevel !== undefined) {
      if (!isValidWholeNumber(minStockLevel)) {
        return res.status(400).json({
          success: false,
          message: "Minimum stock level must be a non-negative whole number"
        });
      }

      product.minStockLevel = minStockLevel;
    }

    // Quantity must only change through Stock In / Stock Out.
    await product.save();
    await product.populate("category", "name");

    res.status(200).json({
      success: true,
      message: "Product updated successfully",
      data: product
    });
  } catch (error) {
    next(error);
  }
};

// DELETE a product
export const deleteProduct = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID"
      });
    }

    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    const hasTransactions = await StockTransaction.exists({
      product: product._id
    });

    if (hasTransactions) {
      return res.status(409).json({
        success: false,
        message:
          "Cannot delete a product with transaction history. Preserve the inventory audit trail."
      });
    }

    await product.deleteOne();

    res.status(200).json({
      success: true,
      message: "Product deleted successfully"
    });
  } catch (error) {
    next(error);
  }
};

// GET LOW STOCK AND OUT OF STOCK PRODUCTS
export const getLowStockProducts = async (req, res, next) => {
  try {
    const products = await Product.find({
      $expr: {
        $lte: ["$quantity", "$minStockLevel"]
      }
    })
      .populate("category", "name")
      .sort({ quantity: 1 });

    const alerts = products.map((product) => {
      const stockStatus =
        product.quantity === 0
          ? "OUT_OF_STOCK"
          : "LOW_STOCK";

      return {
        ...product.toObject(),
        stockStatus
      };
    });

    res.status(200).json({
      success: true,
      count: alerts.length,
      data: alerts
    });
  } catch (error) {
    next(error);
  }
};
