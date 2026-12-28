import { useEffect, useState } from "react";
import { Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import {
  createAdminProduct,
  deleteAdminProduct,
  fetchAdminCategories,
  fetchAdminProducts,
  toggleAdminProductAvailability,
  updateAdminProduct,
  uploadProductImage,
} from "../../api/admin";
import VegIndicator from "../../components/common/VegIndicator";
import { extractApiError, formatCurrency, resolveImageUrl } from "../../utils/format";

const EMPTY_FORM = {
  category_id: "",
  name: "",
  description: "",
  price: "",
  image_url: "/images/main-butter-chicken.jpg",
  is_veg: true,
  is_available: true,
  is_featured: false,
  prep_time_minutes: 20,
  calories: "",
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [formState, setFormState] = useState(EMPTY_FORM);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const [prods, cats] = await Promise.all([
        fetchAdminProducts(),
        fetchAdminCategories(),
      ]);
      setProducts(prods);
      setCategories(cats);
    } catch (err) {
      setError(extractApiError(err, "Failed to load menu items."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreateForm = () => {
    setEditingId(null);
    setFormState({
      ...EMPTY_FORM,
      category_id: categories[0]?.id ? String(categories[0].id) : "",
    });
    setFormError("");
    setShowForm(true);
  };

  const openEditForm = (product) => {
    setEditingId(product.id);
    setFormState({
      category_id: String(product.category_id),
      name: product.name,
      description: product.description,
      price: String(product.price),
      image_url: product.image_url,
      is_veg: product.is_veg,
      is_available: product.is_available,
      is_featured: product.is_featured,
      prep_time_minutes: product.prep_time_minutes,
      calories: product.calories != null ? String(product.calories) : "",
    });
    setFormError("");
    setShowForm(true);
  };

  const handleImageUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    setFormError("");
    try {
      const res = await uploadProductImage(file);
      setFormState((prev) => ({ ...prev, image_url: res.image_url }));
    } catch (err) {
      setFormError(extractApiError(err, "Image upload failed."));
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!formState.name.trim() || !formState.category_id || !formState.price) {
      setFormError("Name, category, and price are required.");
      return;
    }

    const payload = {
      category_id: Number(formState.category_id),
      name: formState.name.trim(),
      description: formState.description.trim(),
      price: Number(formState.price).toFixed(2),
      image_url: formState.image_url.trim(),
      is_veg: Boolean(formState.is_veg),
      is_available: Boolean(formState.is_available),
      is_featured: Boolean(formState.is_featured),
      prep_time_minutes: Number(formState.prep_time_minutes) || 20,
      calories: formState.calories !== "" ? Number(formState.calories) : null,
    };

    setSaving(true);
    try {
      if (editingId) {
        await updateAdminProduct(editingId, payload);
      } else {
        await createAdminProduct(payload);
      }
      setShowForm(false);
      await loadData();
    } catch (err) {
      setFormError(extractApiError(err, "Could not save food item."));
    } finally {
      setSaving(false);
    }
  };

  const handleToggleAvailability = async (product) => {
    try {
      const updated = await toggleAdminProductAvailability(product.id, !product.is_available);
      setProducts((prev) => prev.map((p) => (p.id === product.id ? updated : p)));
    } catch (err) {
      setError(extractApiError(err, "Failed to update availability."));
    }
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.name}" from the menu?`)) return;
    try {
      await deleteAdminProduct(product.id);
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
    } catch (err) {
      setError(extractApiError(err, "Failed to delete product."));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-charcoal">Menu Management</h1>
          <p className="mt-1 text-sm text-slateink">
            Add new dishes, upload photography, adjust pricing, and toggle availability.
          </p>
        </div>
        <button type="button" onClick={openCreateForm} className="btn-primary">
          <Plus className="h-4 w-4" />
          Add Food Item
        </button>
      </div>

      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {error}
        </div>
      )}

      {showForm && (
        <form onSubmit={handleSave} className="surface-card p-6">
          <div className="flex items-center justify-between border-b border-beige-200 pb-4">
            <h2 className="font-serif text-xl font-semibold text-charcoal">
              {editingId ? "Edit Food Item" : "Add New Food Item"}
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded p-1 text-slateink hover:bg-beige-50"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {formError && (
            <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">
              {formError}
            </div>
          )}

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-charcoal">Dish Name</label>
              <input
                type="text"
                value={formState.name}
                onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                className="input-field mt-1"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-charcoal">Category</label>
              <select
                value={formState.category_id}
                onChange={(e) => setFormState({ ...formState, category_id: e.target.value })}
                className="input-field mt-1"
                required
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-charcoal">Price ($)</label>
              <input
                type="number"
                step="0.01"
                min="0.50"
                value={formState.price}
                onChange={(e) => setFormState({ ...formState, price: e.target.value })}
                className="input-field mt-1"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-charcoal">
                  Prep Time (mins)
                </label>
                <input
                  type="number"
                  min="1"
                  max="240"
                  value={formState.prep_time_minutes}
                  onChange={(e) =>
                    setFormState({ ...formState, prep_time_minutes: e.target.value })
                  }
                  className="input-field mt-1"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-charcoal">
                  Calories (Optional)
                </label>
                <input
                  type="number"
                  min="0"
                  value={formState.calories}
                  onChange={(e) => setFormState({ ...formState, calories: e.target.value })}
                  className="input-field mt-1"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-charcoal">Description</label>
              <textarea
                rows={3}
                value={formState.description}
                onChange={(e) => setFormState({ ...formState, description: e.target.value })}
                className="input-field mt-1"
                required
                minLength={10}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-charcoal">
                Food Photo URL or Upload
              </label>
              <div className="mt-1 flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={formState.image_url}
                  onChange={(e) => setFormState({ ...formState, image_url: e.target.value })}
                  className="input-field flex-1"
                  placeholder="/images/main-butter-chicken.jpg"
                  required
                />
                <label className="btn-secondary cursor-pointer">
                  <Upload className="h-4 w-4" />
                  <span>{uploadingImage ? "Uploading..." : "Upload Image"}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="flex flex-wrap gap-6 pt-2 sm:col-span-2">
              <label className="inline-flex items-center gap-2 text-sm text-charcoal">
                <input
                  type="checkbox"
                  checked={formState.is_veg}
                  onChange={(e) => setFormState({ ...formState, is_veg: e.target.checked })}
                  className="h-4 w-4 rounded border-beige-300 text-terracotta focus:ring-terracotta"
                />
                Vegetarian Dish
              </label>
              <label className="inline-flex items-center gap-2 text-sm text-charcoal">
                <input
                  type="checkbox"
                  checked={formState.is_available}
                  onChange={(e) =>
                    setFormState({ ...formState, is_available: e.target.checked })
                  }
                  className="h-4 w-4 rounded border-beige-300 text-terracotta focus:ring-terracotta"
                />
                Available for Order
              </label>
              <label className="inline-flex items-center gap-2 text-sm text-charcoal">
                <input
                  type="checkbox"
                  checked={formState.is_featured}
                  onChange={(e) =>
                    setFormState({ ...formState, is_featured: e.target.checked })
                  }
                  className="h-4 w-4 rounded border-beige-300 text-terracotta focus:ring-terracotta"
                />
                Featured on Homepage
              </label>
            </div>
          </div>

          <div className="mt-6 flex justify-end gap-3 border-t border-beige-200 pt-4">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? "Saving..." : editingId ? "Save Changes" : "Create Item"}
            </button>
          </div>
        </form>
      )}

      <div className="surface-card overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-slateink">Loading menu items...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-beige-200 bg-beige-50 text-xs uppercase tracking-wider text-slateink">
                <tr>
                  <th className="px-4 py-3">Dish</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Availability</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-beige-100">
                {products.map((product) => (
                  <tr key={product.id} className="hover:bg-beige-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={resolveImageUrl(product.image_url)}
                          alt={product.name}
                          className="h-12 w-16 rounded border border-beige-200 object-cover"
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <VegIndicator isVeg={product.is_veg} showLabel={false} />
                            <span className="font-semibold text-charcoal">{product.name}</span>
                          </div>
                          {product.is_featured && (
                            <span className="text-[11px] font-medium text-terracotta">
                              Featured item
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slateink">
                      {product.category?.name || "—"}
                    </td>
                    <td className="px-4 py-3 font-semibold text-charcoal">
                      {formatCurrency(product.price)}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleToggleAvailability(product)}
                        className={`rounded border px-2.5 py-1 text-xs font-semibold transition-colors ${
                          product.is_available
                            ? "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                            : "border-red-200 bg-red-50 text-red-800 hover:bg-red-100"
                        }`}
                      >
                        {product.is_available ? "Available" : "Sold Out"}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditForm(product)}
                          className="rounded border border-beige-200 p-1.5 text-charcoal hover:bg-beige-50"
                          aria-label={`Edit ${product.name}`}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(product)}
                          className="rounded border border-beige-200 p-1.5 text-red-700 hover:bg-red-50"
                          aria-label={`Delete ${product.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
