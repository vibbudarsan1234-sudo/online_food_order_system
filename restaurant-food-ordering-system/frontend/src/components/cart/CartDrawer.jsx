import { Link } from "react-router-dom";
import { AlertTriangle, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useCart } from "../../context/CartContext";
import { formatCurrency, resolveImageUrl } from "../../utils/format";
import VegIndicator from "../common/VegIndicator";

export default function CartDrawer() {
  const {
    items,
    summary,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
  } = useCart();

  if (!isDrawerOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40" role="dialog" aria-modal="true" aria-label="Shopping cart">
      <div className="flex h-full w-full max-w-md flex-col border-l border-beige-200 bg-white">
        <div className="flex items-center justify-between border-b border-beige-200 px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-terracotta" />
            <h2 className="font-serif text-xl font-semibold text-charcoal">
              Your Order ({summary.totalCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            className="rounded-md p-1.5 text-slateink hover:bg-beige-50 hover:text-charcoal"
            aria-label="Close cart"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-md border border-beige-200 bg-beige-50 text-slateink">
                <ShoppingBag className="h-5 w-5" />
              </div>
              <p className="font-medium text-charcoal">Your cart is empty</p>
              <p className="mt-1 text-sm text-slateink">
                Explore our wood-fired pizzas, biryanis, and craft burgers to start your order.
              </p>
              <Link
                to="/menu"
                onClick={closeDrawer}
                className="btn-primary mt-5"
              >
                Continue Shopping
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {summary.hasUnavailable && (
                <div className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-800">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    One or more items in your cart are currently unavailable. Remove them before
                    proceeding to checkout.
                  </span>
                </div>
              )}

              {items.map((item) => (
                <div
                  key={item.cartKey}
                  className="flex gap-3 border-b border-beige-100 pb-4 last:border-b-0"
                >
                  <img
                    src={resolveImageUrl(item.imageUrl)}
                    alt={item.name}
                    className="h-16 w-20 shrink-0 rounded border border-beige-200 object-cover"
                  />
                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <VegIndicator isVeg={item.isVeg} showLabel={false} />
                          <span className="text-sm font-semibold text-charcoal">{item.name}</span>
                        </div>
                        {!item.isAvailable && (
                          <span className="mt-1 inline-block rounded bg-red-100 px-1.5 py-0.5 text-[11px] font-semibold text-red-800">
                            Unavailable
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.cartKey)}
                        className="text-stone-400 hover:text-red-700"
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    {item.customizations && Object.keys(item.customizations).length > 0 && (
                      <p className="mt-1 text-xs text-slateink">
                        {Object.entries(item.customizations)
                          .map(([k, v]) => `${k}: ${v}`)
                          .join(" · ")}
                      </p>
                    )}
                    {item.specialInstructions && (
                      <p className="mt-0.5 text-xs italic text-slateink">
                        Note: {item.specialInstructions}
                      </p>
                    )}

                    <div className="mt-2.5 flex items-center justify-between">
                      <div className="inline-flex items-center rounded border border-beige-200">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.cartKey, item.quantity - 1)}
                          className="px-2 py-1 text-charcoal hover:bg-beige-50"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-[28px] text-center text-xs font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.cartKey, item.quantity + 1)}
                          className="px-2 py-1 text-charcoal hover:bg-beige-50"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="text-sm font-semibold text-charcoal">
                        {formatCurrency(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-beige-200 bg-beige-50 px-5 py-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-slateink">
                <span>Subtotal</span>
                <span>{formatCurrency(summary.subtotal)}</span>
              </div>
              <div className="flex justify-between text-slateink">
                <span>Delivery Fee</span>
                <span>
                  {summary.deliveryFee === 0
                    ? "Free"
                    : formatCurrency(summary.deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between text-slateink">
                <span>Estimated Tax ({summary.taxRate}%)</span>
                <span>{formatCurrency(summary.taxAmount)}</span>
              </div>
              <div className="flex justify-between border-t border-beige-200 pt-2 text-base font-bold text-charcoal">
                <span>Total</span>
                <span>{formatCurrency(summary.totalAmount)}</span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <Link
                to="/cart"
                onClick={closeDrawer}
                className="btn-secondary justify-center"
              >
                Full Cart
              </Link>
              {summary.hasUnavailable ? (
                <button type="button" disabled className="btn-primary justify-center">
                  Checkout
                </button>
              ) : (
                <Link
                  to="/checkout"
                  onClick={closeDrawer}
                  className="btn-primary justify-center"
                >
                  Checkout
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
