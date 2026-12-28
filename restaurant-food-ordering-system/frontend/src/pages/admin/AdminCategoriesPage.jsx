import { useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import {
  createAdminCategory,
  deleteAdminCategory,
  fetchAdminCategories,
  updateAdminCategory,
} from "../../api/admin";
import { extractApiError } from "../../utils/format";

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [displayOrder, setDisplayOrder] = useState(0);
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadCategories = () => {
    setLoading(true);
    fetchAdminCategories()
      .then((data) => setCategories(data))
      .catch((err) => setError(extractApiError(err, "Failed to load categories.")))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setDescription("");
    setDisplayOrder(categories.length + 1);
    setIsActive(true);
  };

  const handleEdit = (cat) => {
    setEditingId(cat.id);
    setName(cat.name);
    setDescription(cat.description || "");
    setDisplayOrder(cat.display_order);
    setIsActive(cat.is_active);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        description: description.trim() || null,
        display_order: Number(displayOrder) || 0,
        is_active: isActive,
      };
      if (editingId) {
        await updateAdminCategory(editingId, payload);
      } else {
        await createAdminCategory(payload);
      }
      resetForm();
      loadCategories();
    } catch (err) {
      setError(extractApiError(err, "Unable to save category."));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (cat) => {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return;
    setError("");
    try {
      await deleteAdminCategory(cat.id);
      loadCategories();
    } catch (err) {
      setError(extractApiError(err, "Cannot delete category."));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-semibold text-charcoal">Category Management</h1>
        <p className="mt-1 text-sm text-slateink">
          Organize menu sections and control display ordering on the customer storefront.
        </p>
      </div>

      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="surface-card p-5">
        <h2 className="font-serif text-lg font-semibold text-charcoal">
          {editingId ? "Edit Category" : "Add New Category"}
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-12">
          <div className="sm:col-span-4">
            <label className="block text-xs font-semibold text-charcoal">Category Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field mt-1"
              placeholder="e.g., Wood-Fired Sides"
              required
            />
          </div>
          <div className="sm:col-span-5">
            <label className="block text-xs font-semibold text-charcoal">Description</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="input-field mt-1"
              placeholder="Short section summary"
            />
          </div>
          <div className="sm:col-span-3">
            <label className="block text-xs font-semibold text-charcoal">Display Order</label>
            <input
              type="number"
              min="0"
              value={displayOrder}
              onChange={(e) => setDisplayOrder(e.target.value)}
              className="input-field mt-1"
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <label className="inline-flex items-center gap-2 text-sm text-charcoal">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4 rounded border-beige-300 text-terracotta focus:ring-terracotta"
            />
            Visible on Storefront
          </label>
          <div className="flex gap-2">
            {editingId && (
              <button type="button" onClick={resetForm} className="btn-secondary">
                Cancel
              </button>
            )}
            <button type="submit" disabled={saving} className="btn-primary">
              <Plus className="h-4 w-4" />
              {saving ? "Saving..." : editingId ? "Update Category" : "Add Category"}
            </button>
          </div>
        </div>
      </form>

      <div className="surface-card overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-slateink">Loading categories...</div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-beige-200 bg-beige-50 text-xs uppercase tracking-wider text-slateink">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-beige-100">
              {categories.map((cat) => (
                <tr key={cat.id} className="hover:bg-beige-50">
                  <td className="px-4 py-3 font-medium text-slateink">{cat.display_order}</td>
                  <td className="px-4 py-3">
                    <span className="font-semibold text-charcoal">{cat.name}</span>
                    {cat.description && (
                      <p className="text-xs text-slateink">{cat.description}</p>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded border px-2 py-0.5 text-xs font-semibold ${
                        cat.is_active
                          ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                          : "border-stone-200 bg-stone-100 text-stone-600"
                      }`}
                    >
                      {cat.is_active ? "Active" : "Hidden"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleEdit(cat)}
                        className="rounded border border-beige-200 p-1.5 text-charcoal hover:bg-beige-50"
                        aria-label={`Edit ${cat.name}`}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(cat)}
                        className="rounded border border-beige-200 p-1.5 text-red-700 hover:bg-red-50"
                        aria-label={`Delete ${cat.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
