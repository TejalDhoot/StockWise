
import { useEffect, useState } from "react";
import {
  Search,
  Package,
  Plus,
  Pencil,
  Trash2,
  X
} from "lucide-react";

import api from "../services/api";

const initialForm = {
  name: "",
  sku: "",
  description: "",
  category: "",
  price: "",
  minStockLevel: 5
};

const Products = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(initialForm);

  const [formError, setFormError] = useState("");
  const [pageError, setPageError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const fetchData = async () => {
    try {
      setPageError("");

      const [productResponse, categoryResponse] = await Promise.all([
        api.get("/products"),
        api.get("/categories")
      ]);

      setProducts(productResponse.data.data);
      setCategories(categoryResponse.data.data);
    } catch (error) {
      setPageError(
        error.response?.data?.message || "Unable to load products."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openAddForm = () => {
    setEditingId(null);
    setFormData(initialForm);
    setFormError("");
    setShowForm(true);
  };

  const openEditForm = (product) => {
    setEditingId(product._id);

    setFormData({
      name: product.name,
      sku: product.sku,
      description: product.description || "",
      category: product.category?._id || "",
      price: product.price,
      minStockLevel: product.minStockLevel
    });

    setFormError("");
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData(initialForm);
    setFormError("");
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    const price = Number(formData.price);
    const minStockLevel = Number(formData.minStockLevel);

    if (
      !formData.name.trim() ||
      !formData.sku.trim() ||
      !formData.category ||
      formData.price === "" ||
      formData.minStockLevel === ""
    ) {
      setFormError("Please fill in all required fields.");
      return;
    }

    if (
      !Number.isFinite(price) ||
      price < 0 ||
      !Number.isInteger(minStockLevel) ||
      minStockLevel < 0
    ) {
      setFormError("Enter a valid price and non-negative whole-number minimum stock.");
      return;
    }

    const payload = {
      name: formData.name.trim(),
      sku: formData.sku.trim().toUpperCase(),
      description: formData.description,
      category: formData.category,
      price,
      minStockLevel
    };

    try {
      setSaving(true);

      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
      } else {
        await api.post("/products", {
          ...payload,
          quantity: 0
        });
      }

      closeForm();
      await fetchData();
    } catch (error) {
      setFormError(
        error.response?.data?.message || "Unable to save product."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (product) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.name}"?`
    );

    if (!confirmed) return;

    try {
      setDeletingId(product._id);
      setPageError("");

      await api.delete(`/products/${product._id}`);

      await fetchData();
    } catch (error) {
      setPageError(
        error.response?.data?.message || "Unable to delete product."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      `${product.name} ${product.sku}`
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesCategory =
      !categoryFilter ||
      product.category?._id === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  if (loading) return <p>Loading products...</p>;

  return (
    <div className="products-page">
      <div className="page-heading">
        <div>
          <h1>Products</h1>
          <p>Manage and track your inventory products.</p>
        </div>

        <button className="primary-button" onClick={openAddForm}>
          <Plus size={18} />
          Add Product
        </button>
      </div>

      {pageError && <p className="form-error">{pageError}</p>}

      <div className="products-toolbar">
        <div className="search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search by product name or SKU..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <select
          className="category-filter"
          value={categoryFilter}
          onChange={(event) => setCategoryFilter(event.target.value)}
        >
          <option value="">All Categories</option>
          {categories.map((category) => (
            <option key={category._id} value={category._id}>
              {category.name}
            </option>
          ))}
        </select>

        <span className="product-count">
          {filteredProducts.length} Products
        </span>
      </div>

      <div className="table-container">
        <table className="products-table">
          <thead>
            <tr>
              <th>Product Name</th>
              <th>SKU</th>
              <th>Category</th>
              <th>Price</th>
              <th>Quantity</th>
              <th>Min. Stock</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredProducts.length > 0 ? (
              filteredProducts.map((product) => {
                const status =
                  product.quantity === 0
                    ? "Out of Stock"
                    : product.quantity <= product.minStockLevel
                    ? "Low Stock"
                    : "In Stock";

                return (
                  <tr key={product._id}>
                    <td>
                      <div className="product-name">
                        <Package size={18} />
                        <strong>{product.name}</strong>
                      </div>
                    </td>

                    <td>{product.sku}</td>
                    <td>{product.category?.name || "Uncategorized"}</td>
                    <td>₹{Number(product.price).toLocaleString("en-IN")}</td>
                    <td>{product.quantity}</td>
                    <td>{product.minStockLevel}</td>

                    <td>
                      <span
                        className={`status-badge ${
                          status === "In Stock"
                            ? "status-in"
                            : status === "Low Stock"
                            ? "status-low"
                            : "status-out"
                        }`}
                      >
                        {status}
                      </span>
                    </td>

                    <td>
                      <div className="action-buttons">
                        <button
                          className="edit-button"
                          title="Edit product"
                          onClick={() => openEditForm(product)}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          className="delete-button"
                          title="Delete product"
                          disabled={deletingId === product._id}
                          onClick={() => handleDelete(product)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="8" className="empty-state">
                  No products found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="modal-overlay">
          <div className="product-modal">
            <div className="modal-header">
              <h2>{editingId ? "Edit Product" : "Add New Product"}</h2>

              <button className="close-button" onClick={closeForm}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Product Name *</label>
              <input
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
              />

              <label>SKU *</label>
              <input
                name="sku"
                value={formData.sku}
                onChange={handleChange}
                required
              />

              <label>Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
              />

              <label>Category *</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
              >
                <option value="">Select category</option>

                {categories.map((category) => (
                  <option key={category._id} value={category._id}>
                    {category.name}
                  </option>
                ))}
              </select>

              <div className="form-row">
                <div>
                  <label>Price (₹) *</label>
                  <input
                    type="number"
                    name="price"
                    min="0"
                    step="0.01"
                    value={formData.price}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div>
                  <label>Minimum Stock Level *</label>
                  <input
                    type="number"
                    name="minStockLevel"
                    min="0"
                    step="1"
                    value={formData.minStockLevel}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <p className="stock-note">
                Current quantity: {editingId
                  ? products.find((item) => item._id === editingId)?.quantity ?? 0
                  : 0}
                . Use Stock In / Stock Out to change quantity.
              </p>

              {formError && (
                <p className="form-error">{formError}</p>
              )}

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
                  className="primary-button"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Product"
                    : "Save Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;
