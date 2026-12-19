
import { useEffect, useState } from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend
} from "recharts";
import { AlertTriangle } from "lucide-react";

import api from "../services/api";

const COLORS = ["#2563eb", "#0d9488", "#f59e0b", "#8b5cf6", "#ef4444"];

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [lowStockProducts, setLowStockProducts] = useState([]);
  const [stockMovement, setStockMovement] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [
          statsResponse,
          alertsResponse,
          movementResponse
        ] = await Promise.all([
          api.get("/dashboard/stats"),
          api.get("/products/low-stock"),
          api.get("/dashboard/stock-movement")
        ]);

        setStats(statsResponse.data.data);
        setLowStockProducts(alertsResponse.data.data);
        setStockMovement(movementResponse.data.data);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load dashboard data"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) return <p>Loading dashboard...</p>;
  if (error) return <p>{error}</p>;
  if (!stats) return <p>No dashboard data available.</p>;

  const cards = [
    { title: "Total Products", value: stats.totalProducts },
    { title: "Total Stock Units", value: stats.totalStockUnits },
    { title: "Low Stock Items", value: stats.lowStockCount },
    { title: "Out of Stock", value: stats.outOfStockCount },
    {
      title: "Inventory Value",
      value: `₹${Number(stats.inventoryValue).toLocaleString("en-IN")}`
    }
  ];

  // Fill missing dates so the chart always shows seven days
  const chartData = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));

    const formattedDate = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0")
    ].join("-");

    const existingData = stockMovement.find(
      (item) => item.date === formattedDate
    );

    return {
      date: date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short"
      }),
      stockIn: existingData?.stockIn || 0,
      stockOut: existingData?.stockOut || 0
    };
  });

  return (
    <div className="dashboard">
      <div className="page-heading">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome to your StockWise inventory overview.</p>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="dashboard-cards">
        {cards.map((card) => (
          <div className="stat-card" key={card.title}>
            <p>{card.title}</p>
            <h2>{card.value}</h2>
          </div>
        ))}
      </div>

      {/* Stock Alerts */}
      <div className="dashboard-panel low-stock-panel">
        <div className="low-stock-heading">
          <div>
            <h3>
              <AlertTriangle size={19} />
              Stock Alerts
            </h3>
            <p>Products that need restocking.</p>
          </div>

          <span className="low-stock-count">
            {lowStockProducts.length} Items
          </span>
        </div>

        {lowStockProducts.length > 0 ? (
          <div className="low-stock-list">
            {lowStockProducts.map((product) => {
              const quantity = Number(product.quantity);
              const minStockLevel = Number(product.minStockLevel);

              const isOutOfStock = quantity === 0;
              const isLowStock =
                quantity > 0 && quantity <= minStockLevel;

              return (
                <div className="low-stock-item" key={product._id}>
                  <div>
                    <strong>{product.name}</strong>
                    <p>
                      SKU: {product.sku}
                      {" · "}
                      {product.category?.name || "Uncategorized"}
                    </p>
                  </div>

                  <div className="stock-level">
                    {isOutOfStock ? (
                      <strong className="out-of-stock-text">
                        Out of Stock
                      </strong>
                    ) : isLowStock ? (
                      <strong className="low-stock-text">
                        {quantity} left
                      </strong>
                    ) : (
                      <strong className="in-stock-text">
                        In Stock
                      </strong>
                    )}

                    <span>Minimum: {minStockLevel}</span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="no-alerts">
            All products have sufficient stock.
          </p>
        )}
      </div>

      {/* Stock Movement Chart */}
      <div className="dashboard-panel stock-movement-panel">
        <h3>Stock Movement</h3>
        <p className="chart-description">
          Daily stock additions and removals over the last 7 days.
        </p>

        <ResponsiveContainer width="100%" height={300}>
          <BarChart
            data={chartData}
            margin={{ top: 15, right: 15, left: 0, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Legend />
            <Bar
              dataKey="stockIn"
              name="Stock In"
              fill="#2563eb"
              radius={[4, 4, 0, 0]}
            />
            <Bar
              dataKey="stockOut"
              name="Stock Out"
              fill="#ef4444"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Category Chart and Recent Transactions */}
      <div className="dashboard-grid">
        <div className="dashboard-panel">
          <h3>Products by Category</h3>

          {stats.categoryDistribution?.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={stats.categoryDistribution}
                  dataKey="productCount"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={95}
                  label
                >
                  {stats.categoryDistribution.map((entry, index) => (
                    <Cell
                      key={entry._id}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p>No category data available.</p>
          )}
        </div>

        <div className="dashboard-panel">
          <h3>Recent Transactions</h3>

          {stats.recentTransactions?.length > 0 ? (
            <div className="transaction-list">
              {stats.recentTransactions.map((transaction) => (
                <div
                  className="transaction-item"
                  key={transaction._id}
                >
                  <div>
                    <strong>
                      {transaction.product?.name || "Deleted product"}
                    </strong>
                    <p>
                      {new Date(transaction.createdAt).toLocaleString()}
                    </p>
                  </div>

                  <span
                    className={
                      transaction.type === "IN"
                        ? "stock-in"
                        : "stock-out"
                    }
                  >
                    {transaction.type === "IN" ? "+" : "-"}
                    {transaction.quantity}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p>No transactions available.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
