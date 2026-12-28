import { useState } from "react";
import { Link } from "react-router-dom";
import { Check, Clock, Plus } from "lucide-react";
import { useCart } from "../../context/CartContext";
import { formatCurrency, resolveImageUrl } from "../../utils/format";
import VegIndicator from "../common/VegIndicator";

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const [justAdded, setJustAdded] = useState(false);

  const handleQuickAdd = () => {
    if (!product.is_available) return;
    const defaultCustomizations = {};
    if (Array.isArray(product.customization_options)) {
      for (const group of product.customization_options) {
        if (group.choices?.length > 0) {
          defaultCustomizations[group.name] = group.choices[0].label;
        }
      }
    }
    const added = addItem(product, { quantity: 1, customizations: defaultCustomizations });
    if (added) {
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 1400);
    }
  };

  return (
    <article className="surface-card flex flex-col overflow-hidden transition-colors hover:border-beige-300">
      <Link to={`/menu/${product.slug || product.id}`} className="relative block aspect-[4/3] bg-beige-100">
        <img
          src={resolveImageUrl(product.image_url)}
          alt={product.name}
          loading="lazy"
          className={`h-full w-full object-cover ${
            product.is_available ? "" : "opacity-60 grayscale"
          }`}
        />
        {!product.is_available && (
          <span className="absolute left-3 top-3 rounded border border-stone-300 bg-white px-2.5 py-1 text-xs font-semibold text-charcoal">
            Currently Unavailable
          </span>
        )}
        {product.is_available && product.is_featured && (
          <span className="absolute left-3 top-3 rounded bg-charcoal px-2.5 py-1 text-xs font-medium text-white">
            Chef&apos;s Pick
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2">
          <VegIndicator isVeg={product.is_veg} />
          <span className="inline-flex items-center gap-1 text-xs text-slateink">
            <Clock className="h-3.5 w-3.5" />
            {product.prep_time_minutes} min
          </span>
        </div>

        <Link
          to={`/menu/${product.slug || product.id}`}
          className="mt-2 font-serif text-lg font-semibold leading-snug text-charcoal hover:text-terracotta"
        >
          {product.name}
        </Link>

        <p className="mt-1.5 line-clamp-2 flex-1 text-sm leading-relaxed text-slateink">
          {product.description}
        </p>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-beige-100 pt-3">
          <div>
            <span className="text-base font-bold text-charcoal">
              {formatCurrency(product.price)}
            </span>
            {product.category?.name && (
              <span className="block text-[11px] text-slateink">{product.category.name}</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Link
              to={`/menu/${product.slug || product.id}`}
              className="rounded-md border border-beige-200 px-2.5 py-2 text-xs font-semibold text-charcoal hover:bg-beige-50"
            >
              Details
            </Link>
            <button
              type="button"
              onClick={handleQuickAdd}
              disabled={!product.is_available}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold transition-colors ${
                !product.is_available
                  ? "cursor-not-allowed border border-beige-200 bg-beige-50 text-stone-400"
                  : justAdded
                    ? "bg-emerald-700 text-white"
                    : "bg-terracotta text-white hover:bg-terracotta-hover"
              }`}
            >
              {justAdded ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  Added
                </>
              ) : (
                <>
                  <Plus className="h-3.5 w-3.5" />
                  Add to Cart
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
