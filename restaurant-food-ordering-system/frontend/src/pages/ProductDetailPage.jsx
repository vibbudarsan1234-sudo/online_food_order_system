import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Check, Clock, Flame, Minus, Plus, ShoppingBag } from "lucide-react";
import { fetchProductDetail } from "../api/menu";
import VegIndicator from "../components/common/VegIndicator";
import { useCart } from "../context/CartContext";
import { formatCurrency, resolveImageUrl } from "../utils/format";

export default function ProductDetailPage() {
  const { idOrSlug } = useParams();
  const navigate = useNavigate();
  const { addItem, openDrawer } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [selectedOptions, setSelectedOptions] = useState({});
  const [specialInstructions, setSpecialInstructions] = useState("");
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    fetchProductDetail(idOrSlug)
      .then((data) => {
        if (cancelled) return;
        setProduct(data);
        const defaults = {};
        if (Array.isArray(data.customization_options)) {
          for (const group of data.customization_options) {
            if (group.choices?.length > 0) {
              defaults[group.name] = group.choices[0].label;
            }
          }
        }
        setSelectedOptions(defaults);
      })
      .catch(() => {
        if (!cancelled) setError("Dish not found or unavailable.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [idOrSlug]);

  const unitPrice = useMemo(() => {
    if (!product) return 0;
    let total = Number(product.price || 0);
    if (Array.isArray(product.customization_options)) {
      for (const group of product.customization_options) {
        const chosen = selectedOptions[group.name];
        const match = (group.choices || []).find((c) => c.label === chosen);
        if (match) total += Number(match.price_delta || 0);
      }
    }
    return total;
  }, [product, selectedOptions]);

  const handleAddToCart = () => {
    if (!product || !product.is_available) return;
    const ok = addItem(product, {
      quantity,
      customizations: selectedOptions,
      specialInstructions,
    });
    if (ok) {
      setAddedFeedback(true);
      openDrawer();
      setTimeout(() => setAddedFeedback(false), 1800);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <div className="h-96 animate-pulse rounded-md border border-beige-200 bg-beige-50" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center sm:px-6">
        <p className="text-base font-medium text-charcoal">{error || "Dish not found."}</p>
        <Link to="/menu" className="btn-secondary mt-4">
          Back to Menu
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-slateink hover:text-charcoal"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Menu
      </button>

      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-md border border-beige-200 bg-beige-50">
            <img
              src={resolveImageUrl(product.image_url)}
              alt={product.name}
              className={`aspect-[4/3] w-full object-cover ${
                product.is_available ? "" : "opacity-65 grayscale"
              }`}
            />
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="flex flex-wrap items-center gap-3">
            {product.category?.name && (
              <span className="rounded border border-beige-200 bg-beige-50 px-2.5 py-1 text-xs font-semibold text-charcoal">
                {product.category.name}
              </span>
            )}
            <VegIndicator isVeg={product.is_veg} />
            <span
              className={`rounded border px-2.5 py-0.5 text-xs font-semibold ${
                product.is_available
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-red-200 bg-red-50 text-red-800"
              }`}
            >
              {product.is_available ? "Available Now" : "Currently Unavailable"}
            </span>
          </div>

          <h1 className="mt-3 font-serif text-3xl font-semibold text-charcoal">
            {product.name}
          </h1>

          <p className="mt-2 text-2xl font-bold text-charcoal">
            {formatCurrency(unitPrice)}
          </p>

          <p className="mt-4 text-sm leading-relaxed text-slateink">{product.description}</p>

          <div className="mt-4 flex flex-wrap gap-5 border-y border-beige-200 py-3 text-xs text-slateink">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-terracotta" />
              Prep time: {product.prep_time_minutes} mins
            </span>
            {product.calories != null && (
              <span className="inline-flex items-center gap-1.5">
                <Flame className="h-4 w-4 text-terracotta" />
                Approx. {product.calories} kcal
              </span>
            )}
          </div>

          {/* Customization Groups */}
          {Array.isArray(product.customization_options) &&
            product.customization_options.length > 0 && (
              <div className="mt-6 space-y-5">
                {product.customization_options.map((group) => (
                  <div key={group.name}>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
                      {group.name}
                    </label>
                    <div className="mt-2 grid gap-2 sm:grid-cols-2">
                      {(group.choices || []).map((choice) => {
                        const isSelected = selectedOptions[group.name] === choice.label;
                        const delta = Number(choice.price_delta || 0);
                        return (
                          <button
                            key={choice.label}
                            type="button"
                            onClick={() =>
                              setSelectedOptions((prev) => ({
                                ...prev,
                                [group.name]: choice.label,
                              }))
                            }
                            className={`flex items-center justify-between rounded-md border px-3 py-2 text-left text-sm transition-colors ${
                              isSelected
                                ? "border-terracotta bg-terracotta-tint font-semibold text-charcoal"
                                : "border-beige-200 bg-white text-slateink hover:border-beige-300"
                            }`}
                          >
                            <span>{choice.label}</span>
                            {delta > 0 && (
                              <span className="text-xs font-medium text-terracotta">
                                +{formatCurrency(delta)}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}

          {/* Special Instructions */}
          <div className="mt-5">
            <label
              htmlFor="special-instructions"
              className="block text-xs font-semibold uppercase tracking-wider text-charcoal"
            >
              Special Kitchen Instructions (Optional)
            </label>
            <textarea
              id="special-instructions"
              rows={2}
              maxLength={300}
              value={specialInstructions}
              onChange={(e) => setSpecialInstructions(e.target.value)}
              placeholder="Allergies, extra crispiness, sauce on the side..."
              className="input-field mt-2"
            />
          </div>

          {/* Quantity & Add to Cart */}
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <div className="inline-flex items-center rounded-md border border-beige-200 bg-white">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="px-3.5 py-2.5 text-charcoal hover:bg-beige-50"
                aria-label="Decrease quantity"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="min-w-[40px] text-center text-sm font-semibold text-charcoal">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(25, q + 1))}
                className="px-3.5 py-2.5 text-charcoal hover:bg-beige-50"
                aria-label="Increase quantity"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAddToCart}
              disabled={!product.is_available}
              className="btn-primary flex-1 py-3"
            >
              {!product.is_available ? (
                "Unavailable for Ordering"
              ) : addedFeedback ? (
                <>
                  <Check className="h-4 w-4" />
                  Added to Cart
                </>
              ) : (
                <>
                  <ShoppingBag className="h-4 w-4" />
                  Add to Cart · {formatCurrency(unitPrice * quantity)}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
