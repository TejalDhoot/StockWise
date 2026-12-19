
import { useEffect, useState } from "react";
import { Tags, Plus, Pencil, Trash2, X } from "lucide-react";

import api from "../services/api";

const initialForm = {
  name: "",
  description: ""
};

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(initialForm);

  const [formError, setFormError] = useState("");
  const [pageError, setPageError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  // Fetch categories and products
  const fetchData = async () => {
    try {
      setPageError("");

      const [categoryResponse, productResponse] = await Promise.all([
        api.get("/categories"),
        api.get("/products")
      ]);

      setCategories(categoryResponse.data.data);
      setProducts(productResponse.data.data);
    } catch (error) {
      setPageError(
        error.response?.data?.message || "Unable to load categories."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Open add form
  const openAddForm = () => {
    setEditingId(null);
    setFormData(initialForm);
    setFormError("");
    setShowForm(true);
  };

  // Open edit form
  const openEditForm = (category) => {
    setEditingId(category._id);

    setFormData({
      name: category.name,
      description: category.description || ""
    });

    setFormError("");
    setShowForm(true);
  };

  // Close form
  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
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

  // Add or update category
  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    if (!formData.name.trim()) {
      setFormError("Category name is required.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        name: formData.name.trim(),
        description: formData.description.trim()
      };

      if (editingId) {
        await api.put(`/categories/${editingId}`, payload);
      } else {
        await api.post("/categories", payload);
      }

      closeForm();
      await fetchData();
    } catch (error) {
      setFormError(
        error.response?.data?.message || "Unable to save category."
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete category
  const handleDelete = async (category) => {
    const productCount = products.filter(
      (product) => product.category?._id === category._id
    ).length;

    if (productCount > 0) {
      setPageError(
        `Cannot delete "${category.name}" because it contains ${productCount} product(s).`
      );
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete "${category.name}"?`
    );

    if (!confirmed) return;

    try {
      setDeletingId(category._id);
      setPageError("");

      await api.delete(`/categories/${category._id}`);

      await fetchData();
    } catch (error) {
      setPageError(
        error.response?.data?.message || "Unable to delete category."
      );
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return <p>Loading categories...</p>;
  }

  return (
    <div className="categories-page">
      <div className="page-heading">
        <div>
          <h1>Categories</h1>
          <p>Organize your inventory products by category.</p>
        </div>

        <button className="primary-button" onClick={openAddForm}>
          <Plus size={18} />
          Add Category
        </button>
      </div>

      {pageError && <p className="form-error">{pageError}</p>}

      <div className="category-grid">
        {categories.length > 0 ? (
          categories.map((category) => {
            const productCount = products.filter(
              (product) => product.category?._id === category._id
            ).length;

            return (
              <div className="category-card" key={category._id}>
                <div className="category-card-header">
                  <div className="category-icon">
                    <Tags size={22} />
                  </div>

                  <div className="action-buttons">
                    <button
                      className="edit-button"
                      title="Edit category"
                      onClick={() => openEditForm(category)}
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      className="delete-button"
                      title="Delete category"
                      disabled={deletingId === category._id}
                      onClick={() => handleDelete(category)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <h3>{category.name}</h3>

                <p className="category-description">
                  {category.description || "No description available."}
                </p>

                <div className="category-card-footer">
                  <span>{productCount} Products</span>
                </div>
              </div>
            );
          })
        ) : (
          <p>No categories found. Add your first category.</p>
        )}
      </div>

      {showForm && (
        <div className="modal-overlay">
          <div className="product-modal">
            <div className="modal-header">
              <h2>
                {editingId ? "Edit Category" : "Add New Category"}
              </h2>

              <button className="close-button" onClick={closeForm}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Category Name *</label>
              <input
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. Electronics"
                required
              />

              <label>Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Enter category description"
              />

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
                    ? "Update Category"
                    : "Save Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Categories;
