
import Product from "../models/Product.js";
import Category from "../models/Category.js";
import StockTransaction from "../models/StockTransaction.js";

// GET DASHBOARD STATISTICS
export const getDashboardStats = async (req, res, next) => {
  try {
    const totalProducts = await Product.countDocuments();

    const stockSummary = await Product.aggregate([
      {
        $group: {
          _id: null,
          totalStockUnits: { $sum: "$quantity" },
          inventoryValue: {
            $sum: { $multiply: ["$price", "$quantity"] }
          },
          lowStockCount: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $gt: ["$quantity", 0] },
                    { $lte: ["$quantity", "$minStockLevel"] }
                  ]
                },
                1,
                0
              ]
            }
          },
          outOfStockCount: {
            $sum: {
              $cond: [
                { $eq: ["$quantity", 0] },
                1,
                0
              ]
            }
          }
        }
      }
    ]);

    const summary = stockSummary[0] || {
      totalStockUnits: 0,
      inventoryValue: 0,
      lowStockCount: 0,
      outOfStockCount: 0
    };

    const recentTransactions = await StockTransaction.find()
      .populate("product", "name sku")
      .sort({ createdAt: -1 })
      .limit(5);

    const categoryDistribution = await Category.aggregate([
      {
        $lookup: {
          from: "products",
          localField: "_id",
          foreignField: "category",
          as: "products"
        }
      },
      {
        $project: {
          _id: 1,
          name: 1,
          productCount: { $size: "$products" }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalProducts,
        totalStockUnits: summary.totalStockUnits,
        lowStockCount: summary.lowStockCount,
        outOfStockCount: summary.outOfStockCount,
        inventoryValue: summary.inventoryValue,
        recentTransactions,
        categoryDistribution
      }
    });
  } catch (error) {
    next(error);
  }
};

// GET DAILY STOCK MOVEMENT FOR THE LAST 7 DAYS
export const getStockMovement = async (req, res, next) => {
  try {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const movement = await StockTransaction.aggregate([
      {
        $match: {
          createdAt: { $gte: sevenDaysAgo }
        }
      },
      {
        $group: {
          _id: {
            date: {
              $dateToString: {
                format: "%Y-%m-%d",
                date: "$createdAt",
                timezone: "Asia/Kolkata"
              }
            },
            type: "$type"
          },
          totalQuantity: {
            $sum: "$quantity"
          }
        }
      },
      {
        $sort: {
          "_id.date": 1
        }
      }
    ]);

    const dailyMovement = {};

    movement.forEach((item) => {
      const date = item._id.date;

      if (!dailyMovement[date]) {
        dailyMovement[date] = {
          date,
          stockIn: 0,
          stockOut: 0
        };
      }

      if (item._id.type === "IN") {
        dailyMovement[date].stockIn = item.totalQuantity;
      }

      if (item._id.type === "OUT") {
        dailyMovement[date].stockOut = item.totalQuantity;
      }
    });

    res.status(200).json({
      success: true,
      count: Object.keys(dailyMovement).length,
      data: Object.values(dailyMovement)
    });
  } catch (error) {
    next(error);
  }
};
