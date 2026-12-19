
import { useEffect, useState } from "react";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  ArrowLeftRight,
  X,
  Package,
  Search,
  RotateCcw
} from "lucide-react";

import api from "../services/api";

const initialForm = {
  product: "",
  quantity: "",
  note: ""
};

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [products, setProducts] = useState([]);

  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [formError, setFormError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [transactionType, setTransactionType] = useState("IN");
  const [formData, setFormData] = useState(initialForm);
  const [saving, setSaving] = useState(false);

  // Filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");

  // Fetch products and transactions
  const fetchData = async () => {
    try {
      setPageError("");

      const [transactionResponse, productResponse] = await Promise.all([
        api.get("/transactions"),
        api.get("/products")
      ]);

      setTransactions(transactionResponse.data.data);
      setProducts(productResponse.data.data);
    } catch (error) {
      setPageError(
        error.response?.data?.message ||
          "Unable to load transaction data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filter transactions
  const filteredTransactions = transactions.filter((transaction) => {
    const search = searchTerm.toLowerCase().trim();

    const matchesSearch =
      !search ||
      transaction.product?.name?.toLowerCase().includes(search) ||
      transaction.product?.sku?.toLowerCase().includes(search) ||
      transaction.note?.toLowerCase().includes(search);

    const matchesType =
      typeFilter === "ALL" || transaction.type === typeFilter;

    return matchesSearch && matchesType;
  });

  // Open stock form
  const openForm = (type) => {
    setTransactionType(type);
    setFormData(initialForm);
    setFormError("");
    setShowForm(true);
  };

  // Close stock form
  const closeForm = () => {
    setShowForm(false);
    setFormData(initialForm);
    setFormError("");
  };

  // Handle input changes
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // Submit stock transaction
  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    const quantity = Number(formData.quantity);

    if (!formData.product || !formData.quantity) {
      setFormError("Please select a product and enter quantity.");
      return;
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
      setFormError("Quantity must be a positive whole number.");
      return;
    }

    const selectedProduct = products.find(
      (product) => product._id === formData.product
    );

    if (!selectedProduct) {
      setFormError("Please select a valid product.");
      return;
    }

    if (
      transactionType === "OUT" &&
      quantity > selectedProduct.quantity
    ) {
      setFormError(
        `Only ${selectedProduct.quantity} units are available.`
      );
      return;
    }

    const payload = {
      productId: formData.product,
      quantity,
      note: formData.note.trim()
    };

    const endpoint =
      transactionType === "IN"
        ? "/transactions/stock-in"
        : "/transactions/stock-out";

    try {
      setSaving(true);

      await api.post(endpoint, payload);

      closeForm();
      await fetchData();
    } catch (error) {
      setFormError(
        error.response?.data?.message ||
          "Unable to process stock transaction."
      );
    } finally {
      setSaving(false);
    }
  };

  // Clear filters
  const clearFilters = () => {
    setSearchTerm("");
    setTypeFilter("ALL");
  };

  // Summary counts use all transactions
  const totalTransactions = transactions.length;

  const stockInCount = transactions.filter(
    (item) => item.type === "IN"
  ).length;

  const stockOutCount = transactions.filter(
    (item) => item.type === "OUT"
  ).length;

  if (loading) {
    return <p>Loading transactions...</p>;
  }

  return (
    <div className="transactions-page">
      <div className="page-heading">
        <div>
          <h1>Transactions</h1>
          <p>Track stock movements and inventory activity.</p>
        </div>

        <div className="transaction-actions">
          <button
            className="stock-in-button"
            onClick={() => openForm("IN")}
          >
            <ArrowDownToLine size={18} />
            Stock In
          </button>

          <button
            className="stock-out-button"
            onClick={() => openForm("OUT")}
          >
            <ArrowUpFromLine size={18} />
            Stock Out
          </button>
        </div>
      </div>

      {pageError && <p className="form-error">{pageError}</p>}

      {/* Transaction summary */}
      <div className="transaction-summary">
        <div className="transaction-summary-card">
          <div className="summary-icon total-icon">
            <ArrowLeftRight size={22} />
          </div>
          <div>
            <p>Total Transactions</p>
            <h2>{totalTransactions}</h2>
          </div>
        </div>

        <div className="transaction-summary-card">
          <div className="summary-icon stock-in-icon">
            <ArrowDownToLine size={22} />
          </div>
          <div>
            <p>Stock In</p>
            <h2>{stockInCount}</h2>
          </div>
        </div>

        <div className="transaction-summary-card">
          <div className="summary-icon stock-out-icon">
            <ArrowUpFromLine size={22} />
          </div>
          <div>
            <p>Stock Out</p>
            <h2>{stockOutCount}</h2>
          </div>
        </div>
      </div>

      {/* Transaction history */}
      <div className="dashboard-panel transaction-history-panel">
        <div className="panel-header">
          <div>
            <h2>Transaction History</h2>
            <p>Recent stock movements</p>
          </div>
        </div>

        {/* Search and filters */}
        <div className="transaction-filters">
          <div className="transaction-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search product, SKU or note..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>

          <select
            value={typeFilter}
            onChange={(event) => setTypeFilter(event.target.value)}
            className="transaction-type-filter"
          >
            <option value="ALL">All Transactions</option>
            <option value="IN">Stock In</option>
            <option value="OUT">Stock Out</option>
          </select>

          <button
            type="button"
            className="clear-filter-button"
            onClick={clearFilters}
          >
            <RotateCcw size={16} />
            Clear Filters
          </button>
        </div>

        <p className="filter-result-count">
          Showing {filteredTransactions.length} of {totalTransactions} transactions
        </p>

        <div className="table-container">
          <table className="products-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>SKU</th>
                <th>Type</th>
                <th>Quantity</th>
                <th>Previous Stock</th>
                <th>New Stock</th>
                <th>Note</th>
                <th>Date</th>
              </tr>
            </thead>

            <tbody>
              {filteredTransactions.length > 0 ? (
                filteredTransactions.map((transaction) => (
                  <tr key={transaction._id}>
                    <td>
                      <div className="product-name">
                        <Package size={17} />
                        <strong>
                          {transaction.product?.name || "Deleted product"}
                        </strong>
                      </div>
                    </td>

                    <td>{transaction.product?.sku || "-"}</td>

                    <td>
                      <span
                        className={`status-badge ${
                          transaction.type === "IN"
                            ? "status-in"
                            : "status-out"
                        }`}
                      >
                        {transaction.type === "IN" ? "Stock In" : "Stock Out"}
                      </span>
                    </td>

                    <td>
                      <strong
                        className={
                          transaction.type === "IN"
                            ? "quantity-positive"
                            : "quantity-negative"
                        }
                      >
                        {transaction.type === "IN" ? "+" : "-"}
                        {transaction.quantity}
                      </strong>
                    </td>

                    <td>{transaction.previousQuantity}</td>
                    <td>{transaction.newQuantity}</td>
                    <td>{transaction.note || "-"}</td>

                    <td>
                      {new Date(
                        transaction.createdAt
                      ).toLocaleString("en-IN")}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="empty-state">
                    No matching transactions found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Stock In / Stock Out modal */}
      {showForm && (
        <div className="modal-overlay">
          <div className="product-modal">
            <div className="modal-header">
              <h2>
                {transactionType === "IN" ? "Add Stock" : "Remove Stock"}
              </h2>

              <button
                className="close-button"
                onClick={closeForm}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Select Product *</label>

              <select
                name="product"
                value={formData.product}
                onChange={handleChange}
                required
              >
                <option value="">Choose a product</option>

                {products.map((product) => (
                  <option key={product._id} value={product._id}>
                    {product.name} ({product.sku}) — Available:{" "}
                    {product.quantity}
                  </option>
                ))}
              </select>

              {formData.product && (
                <p className="stock-note">
                  Current stock:{" "}
                  {products.find(
                    (product) => product._id === formData.product
                  )?.quantity ?? 0}{" "}
                  units
                </p>
              )}

              <label>Quantity *</label>

              <input
                type="number"
                name="quantity"
                min="1"
                step="1"
                value={formData.quantity}
                onChange={handleChange}
                placeholder="Enter quantity"
                required
              />

              <label>Note</label>

              <textarea
                name="note"
                value={formData.note}
                onChange={handleChange}
                placeholder="Optional transaction note"
              />

              {formError && <p className="form-error">{formError}</p>}

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={closeForm}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className={
                    transactionType === "IN"
                      ? "stock-in-button"
                      : "stock-out-button"
                  }
                  disabled={saving}
                >
                  {saving
                    ? "Processing..."
                    : transactionType === "IN"
                    ? "Confirm Stock In"
                    : "Confirm Stock Out"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Transactions;
