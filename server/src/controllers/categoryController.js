
import mongoose from "mongoose";

import Category from "../models/Category.js";
import Product from "../models/Product.js";

// GET all categories
export const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find().sort({ name: 1 });

    res.status(200).json({
      success: true,
      count: categories.length,
      data: categories
    });
  } catch (error) {
    next(error);
  }
};

// CREATE a category
export const createCategory = async (req, res, next) => {
  try {
    const { name, description = "" } = req.body;

    // Validate category name
    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "A valid category name is required"
      });
    }

    // Validate description
    if (typeof description !== "string") {
      return res.status(400).json({
        success: false,
        message: "Category description must be text"
      });
    }

    // Check duplicate category name
    const existingCategory = await Category.findOne({
      name: name.trim()
    });

    if (existingCategory) {
      return res.status(409).json({
        success: false,
        message: "Category already exists"
      });
    }

    const category = await Category.create({
      name: name.trim(),
      description: description.trim()
    });

    res.status(201).json({
      success: true,
      message: "Category created successfully",
      data: category
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE a category
export const updateCategory = async (req, res, next) => {
  try {
    const { name, description } = req.body;

    // Validate category ID
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID"
      });
    }

    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found"
      });
    }

    // Validate and update name
    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Category name cannot be empty"
        });
      }

      const existingCategory = await Category.findOne({
        name: name.trim(),
        _id: { $ne: category._id }
      });

      if (existingCategory) {
        return res.status(409).json({
          success: false,
          message: "Another category already uses this name"
        });
      }

      category.name = name.trim();
    }

    // Validate and update description
    if (description !== undefined) {
      if (typeof description !== "string") {
        return res.status(400).json({
          success: false,
          message: "Category description must be text"
        });
      }

      category.description = description.trim();
    }

    await category.save();

    res.status(200).json({
      success: true,
      message: "Category updated successfully",
      data: category
    });
  } catch (error) {
    next(error);
  }
};

// DELETE a category
export const deleteCategory = async (req, res, next) => {
  try {
    // Validate category ID
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID"
      });
    }

    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found"
      });
    }

    // Prevent deletion if products belong to this category
    const hasProducts = await Product.exists({
      category: category._id
    });

    if (hasProducts) {
      return res.status(409).json({
        success: false,
        message: "Cannot delete a category that contains products."
      });
    }

    await category.deleteOne();

    res.status(200).json({
      success: true,
      message: "Category deleted successfully"
    });
  } catch (error) {
    next(error);
  }
};
