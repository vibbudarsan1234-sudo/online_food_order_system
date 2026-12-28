import { useEffect, useState } from "react";
import { CheckCircle2, Save } from "lucide-react";
import { fetchAdminSettings, updateAdminSettings } from "../../api/admin";
import { extractApiError } from "../../utils/format";

export default function AdminSettingsPage() {
  const [formState, setFormState] = useState({
    restaurant_name: "Hearth & Spice Kitchen",
    delivery_fee: "4.50",
    free_delivery_threshold: "40.00",
    tax_rate: "8.00",
    estimated_delivery_minutes: 35,
    is_accepting_orders: true,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchAdminSettings()
      .then((data) => {
        setFormState({
          restaurant_name: data.restaurant_name,
          delivery_fee: String(data.delivery_fee),
          free_delivery_threshold: String(data.free_delivery_threshold),
          tax_rate: String(data.tax_rate),
          estimated_delivery_minutes: data.estimated_delivery_minutes,
          is_accepting_orders: data.is_accepting_orders,
        });
      })
      .catch((err) => setError(extractApiError(err, "Unable to load settings.")))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSavedNotice(false);
    try {
      await updateAdminSettings({
        restaurant_name: formState.restaurant_name.trim(),
        delivery_fee: Number(formState.delivery_fee).toFixed(2),
        free_delivery_threshold: Number(formState.free_delivery_threshold).toFixed(2),
        tax_rate: Number(formState.tax_rate).toFixed(2),
        estimated_delivery_minutes: Number(formState.estimated_delivery_minutes),
        is_accepting_orders: Boolean(formState.is_accepting_orders),
      });
      setSavedNotice(true);
    } catch (err) {
      setError(extractApiError(err, "Could not update restaurant settings."));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="surface-card p-8 text-center text-sm text-slateink">
        Loading delivery &amp; tax settings...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-semibold text-charcoal">
          Delivery &amp; Tax Settings
        </h1>
        <p className="mt-1 text-sm text-slateink">
          Changes take effect immediately on customer carts and backend checkout calculations.
        </p>
      </div>

      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {error}
        </div>
      )}

      {savedNotice && (
        <div className="flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          <CheckCircle2 className="h-4 w-4" />
          <span>Restaurant delivery and tax configuration updated.</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="surface-card max-w-2xl space-y-5 p-6">
        <div>
          <label className="block text-xs font-semibold text-charcoal">Restaurant Name</label>
          <input
            type="text"
            value={formState.restaurant_name}
            onChange={(e) => setFormState({ ...formState, restaurant_name: e.target.value })}
            className="input-field mt-1"
            required
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-charcoal">
              Standard Delivery Charge ($)
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={formState.delivery_fee}
              onChange={(e) => setFormState({ ...formState, delivery_fee: e.target.value })}
              className="input-field mt-1"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-charcoal">
              Free Delivery Subtotal Threshold ($)
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={formState.free_delivery_threshold}
              onChange={(e) =>
                setFormState({ ...formState, free_delivery_threshold: e.target.value })
              }
              className="input-field mt-1"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-charcoal">
              Applicable Tax Rate (%)
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              max="50"
              value={formState.tax_rate}
              onChange={(e) => setFormState({ ...formState, tax_rate: e.target.value })}
              className="input-field mt-1"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-charcoal">
              Estimated Delivery Window (minutes)
            </label>
            <input
              type="number"
              min="5"
              max="180"
              value={formState.estimated_delivery_minutes}
              onChange={(e) =>
                setFormState({ ...formState, estimated_delivery_minutes: e.target.value })
              }
              className="input-field mt-1"
              required
            />
          </div>
        </div>

        <label className="flex items-center gap-2.5 rounded-md border border-beige-200 bg-beige-50 p-3.5 text-sm font-medium text-charcoal">
          <input
            type="checkbox"
            checked={formState.is_accepting_orders}
            onChange={(e) =>
              setFormState({ ...formState, is_accepting_orders: e.target.checked })
            }
            className="h-4 w-4 rounded border-beige-300 text-terracotta focus:ring-terracotta"
          />
          <span>Accepting Online Orders</span>
        </label>

        <button type="submit" disabled={saving} className="btn-primary">
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Save Configuration"}
        </button>
      </form>
    </div>
  );
}
