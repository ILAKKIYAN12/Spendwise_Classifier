// src/components/CategoryList.js

import React, { useEffect, useState } from "react";
import CategoryService from "../services/CategoryService";

function CategoryList() {
  const [categories, setCategories] = useState([]);

  const [form, setForm] = useState({
    name: "",
    description: "",
    iconCode: "",
    colorHex: "",
  });

  const [editingId, setEditingId] = useState(null);
  const [confirmId, setConfirmId] = useState(null);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const isAdmin =
    typeof localStorage !== "undefined" &&
    localStorage.getItem("role") === "ADMIN";

  // Load categories once
  useEffect(() => {
    let mounted = true;

    setLoading(true);

    CategoryService.getAll()
      .then((res) => {
        if (!mounted) return;

        const data = res?.data || [];
        setCategories(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (!mounted) return;

        setCategories([]);
        setError("Unable to load categories.");
      })
      .finally(() => {
        if (mounted) {
          setLoading(false);
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  const resetForm = () => {
    setForm({
      name: "",
      description: "",
      iconCode: "",
      colorHex: "",
    });

    setEditingId(null);
    setError("");
  };

  const showMessage = (text) => {
    setMessage(text);

    setTimeout(() => {
      setMessage("");
    }, 3000);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isAdmin) {
      setError("Only ADMIN users can manage categories.");
      return;
    }

    setError("");
    setMessage("");

    const cleanName = form.name.trim();
    const cleanDescription = form.description.trim();
    const cleanIconCode = form.iconCode.trim();
    const cleanColorHex = form.colorHex.trim();

    if (!cleanName) {
      setError("Category name is required.");
      return;
    }

    const payload = {
      name: cleanName,
      description: cleanDescription,
      iconCode: cleanIconCode,
      colorHex: cleanColorHex,
    };

    setSaving(true);

    try {
      if (editingId !== null) {
        const response = await CategoryService.update(
          editingId,
          payload
        );

        const updatedCategory = response?.data;

        setCategories((prev) =>
          prev.map((category) =>
            category.id === editingId
              ? updatedCategory || { ...category, ...payload }
              : category
          )
        );

        showMessage("Category updated successfully.");
      } else {
        const response = await CategoryService.create(payload);
        const createdCategory = response?.data;

        if (createdCategory) {
          setCategories((prev) => [...prev, createdCategory]);
        } else {
          // Fallback refresh if backend doesn't return the created entity
          const refresh = await CategoryService.getAll();
          setCategories(refresh?.data || []);
        }

        showMessage("Category created successfully.");
      }

      resetForm();
    } catch (err) {
      const status = err?.response?.status;

      if (status === 403) {
        setError("Access denied. Only ADMIN users can manage categories.");
      } else if (status === 409) {
        setError("Category already exists.");
      } else if (status === 400) {
        setError("Please check the category details.");
      } else {
        setError(
          err?.response?.data?.message ||
            "Category operation failed. Please try again."
        );
      }
    } finally {
      setSaving(false);
    }
  };

  const handleEditClick = (category) => {
    if (!isAdmin) {
      setError("Only ADMIN users can edit categories.");
      return;
    }

    setEditingId(category.id);

    setForm({
      name: category.name || "",
      description: category.description || "",
      iconCode: category.iconCode || "",
      colorHex: category.colorHex || "",
    });

    setMessage("");
    setError("");

    // Move page back to form area
    if (typeof window !== "undefined") {
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }
  };

  const handleDeleteClick = (id) => {
    if (!isAdmin) {
      setError("Only ADMIN users can delete categories.");
      return;
    }

    setError("");
    setConfirmId(id);
  };

  const handleConfirmDelete = async (id) => {
    if (!isAdmin) {
      setError("Only ADMIN users can delete categories.");
      setConfirmId(null);
      return;
    }

    setError("");

    try {
      await CategoryService.delete(id);

      setCategories((prev) =>
        prev.filter((category) => category.id !== id)
      );

      if (editingId === id) {
        resetForm();
      }

      showMessage("Category deleted successfully.");
    } catch (err) {
      const status = err?.response?.status;

      if (status === 403) {
        setError("Access denied. Only ADMIN users can delete categories.");
      } else {
        setError(
          err?.response?.data?.message ||
            "Unable to delete category."
        );
      }
    } finally {
      setConfirmId(null);
    }
  };

  const handleCancelDelete = () => {
    setConfirmId(null);
  };

  return (
    <main className="main-workspace-viewport category-page">
      <div className="luxury-floating-card category-management-card">

        {/* Header */}
        <div className="workspace-hero-header">
          <div className="hero-text-block">
            <h1 className="hero-heading">Manage Categories</h1>

            <p className="hero-subheading">
              Maintain the global taxonomy of active spending categories
            </p>
          </div>

          <div className="admin-role-badge">
            ADMIN
          </div>
        </div>

        {/* Access protection */}
        {!isAdmin && (
          <div className="category-access-denied">
            <strong>Access Restricted</strong>
            <span>
              Category management is available only to ADMIN users.
            </span>
          </div>
        )}

        {/* Success */}
        {message && (
          <div className="swiggy-success-strip">
            {message}
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="category-error-strip" role="alert">
            {error}
          </div>
        )}

        {/* Add / Edit Form */}
        {isAdmin && (
          <section className="swiggy-form-card category-form-card">
            <div className="category-section-heading">
              <div>
                <h2 className="card-subheading">
                  {editingId !== null
                    ? "Edit Category"
                    : "Create New Category"}
                </h2>

                <p>
                  Configure the category details used by the system.
                </p>
              </div>

              {editingId !== null && (
                <button
                  type="button"
                  className="category-secondary-btn"
                  onClick={resetForm}
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <form onSubmit={handleSubmit}>
              <div className="category-form-grid">

                <div className="category-field">
                  <label htmlFor="category-name">
                    Category Name
                  </label>

                  <input
                    id="category-name"
                    name="name"
                    type="text"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="e.g. Food & Dining"
                    maxLength={100}
                    required
                  />
                </div>

                <div className="category-field">
                  <label htmlFor="category-description">
                    Description
                  </label>

                  <input
                    id="category-description"
                    name="description"
                    type="text"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Describe this spending category"
                    maxLength={255}
                  />
                </div>

                <div className="category-field">
                  <label htmlFor="category-icon">
                    Icon Code
                  </label>

                  <input
                    id="category-icon"
                    name="iconCode"
                    type="text"
                    value={form.iconCode}
                    onChange={handleChange}
                    placeholder="e.g. restaurant"
                    maxLength={100}
                  />
                </div>

                <div className="category-field">
                  <label htmlFor="category-color">
                    Color
                  </label>

                  <div className="category-color-input">
                    <input
                      id="category-color"
                      name="colorHex"
                      type="text"
                      value={form.colorHex}
                      onChange={handleChange}
                      placeholder="#0EA5A4"
                      maxLength={20}
                    />

                    {form.colorHex && (
                      <span
                        className="category-color-preview"
                        style={{
                          backgroundColor: form.colorHex,
                        }}
                        aria-hidden="true"
                      />
                    )}
                  </div>
                </div>

              </div>

              <div className="category-form-actions">
                <button
                  type="submit"
                  className="category-primary-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId !== null
                    ? "Update Category"
                    : "Create Category"}
                </button>

                {editingId !== null && (
                  <button
                    type="button"
                    className="category-secondary-btn"
                    onClick={resetForm}
                    disabled={saving}
                  >
                    Reset
                  </button>
                )}
              </div>
            </form>
          </section>
        )}

        {/* Category List */}
        <section className="swiggy-form-card category-table-card">
          <div className="category-section-heading">
            <div>
              <h2 className="card-subheading">
                Category Master List
              </h2>

              <p>
                Global spending categories configured by the administrator.
              </p>
            </div>

            <div className="category-count">
              {categories.length}{" "}
              {categories.length === 1
                ? "Category"
                : "Categories"}
            </div>
          </div>

          {loading ? (
            <div className="category-empty-state">
              <strong>Loading categories...</strong>
            </div>
          ) : categories.length === 0 ? (
            <div className="category-empty-state">
              <div className="category-empty-icon">📁</div>

              <strong>No categories found</strong>

              <span>
                Create your first spending category above.
              </span>
            </div>
          ) : (
            <div className="category-table-wrapper">
              <table className="category-table">
                <thead>
                  <tr>
                    <th>Category</th>
                    <th>Description</th>
                    <th>Icon</th>
                    <th>Color</th>
                    <th>Status</th>
                    {isAdmin && <th>Actions</th>}
                  </tr>
                </thead>

                <tbody>
                  {categories.map((category) => (
                    <tr key={category.id}>

                      <td>
                        <div className="category-name-cell">
                          <span
                            className="category-icon-circle"
                            style={{
                              backgroundColor:
                                category.colorHex || "#0EA5A4",
                            }}
                          >
                            {category.iconCode || "•"}
                          </span>

                          <div>
                            <strong>{category.name}</strong>
                            <small>
                              ID: {category.id}
                            </small>
                          </div>
                        </div>
                      </td>

                      <td>
                        {category.description || "No description"}
                      </td>

                      <td>
                        <code>
                          {category.iconCode || "—"}
                        </code>
                      </td>

                      <td>
                        <div className="category-color-cell">
                          <span
                            className="category-color-dot"
                            style={{
                              backgroundColor:
                                category.colorHex || "#94A3B8",
                            }}
                          />

                          <span>
                            {category.colorHex || "—"}
                          </span>
                        </div>
                      </td>

                      <td>
                        <span
                          className={`category-status ${
                            category.isActive === false
                              ? "inactive"
                              : "active"
                          }`}
                        >
                          {category.isActive === false
                            ? "Inactive"
                            : "Active"}
                        </span>
                      </td>

                      {isAdmin && (
                        <td>
                          {confirmId === category.id ? (
                            <div className="category-confirm-box">
                              <span>
                                Are you sure?
                              </span>

                              <button
                                type="button"
                                className="category-danger-btn"
                                onClick={() =>
                                  handleConfirmDelete(category.id)
                                }
                              >
                                Confirm Delete
                              </button>

                              <button
                                type="button"
                                className="category-secondary-btn"
                                onClick={handleCancelDelete}
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <div className="category-action-buttons">

                              <button
                                type="button"
                                className="category-edit-btn"
                                onClick={() =>
                                  handleEditClick(category)
                                }
                              >
                                Edit
                              </button>

                              <button
                                type="button"
                                className="category-danger-btn"
                                onClick={() =>
                                  handleDeleteClick(category.id)
                                }
                              >
                                Delete
                              </button>

                            </div>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

      </div>
    </main>
  );
}

export default CategoryList;