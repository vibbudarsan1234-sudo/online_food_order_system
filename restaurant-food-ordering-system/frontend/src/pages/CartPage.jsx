import { Link } from "react-router-dom";
import { AlertTriangle, ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import EmptyState from "../components/common/EmptyState";
import VegIndicator from "../components/common/VegIndicator";
import { useCart } from "../context/CartContext";
import { formatCurrency, resolveImageUrl } from "../utils/format";

export default function CartPage() {
  const { items, summary, updateQuantity, removeItem } = useCart();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="border-b border-beige-200 pb-5">
        <h1 className="font-serif text-3xl font-semibold text-charcoal">Shopping Cart</h1>
        <p className="mt-1 text-sm text-slateink">
          Review your selected dishes, adjust quantities, and proceed to checkout.
        </p>
      </div>

      {items.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={ShoppingBag}
            title="Your shopping cart is empty"
            description="You haven't added any dishes yet. Browse our fresh kitchen menu to start an order."
            action={
              <Link to="/menu" className="btn-primary">
                Continue Shopping
              </Link>
            }
          />
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            {summary.hasUnavailable && (
              <div className="flex items-start gap-3 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
                <div>
                  <p className="font-semibold">Unavailable items detected</p>
                  <p className="mt-0.5 text-xs">
                    One or more dishes in your cart are currently sold out. Please remove them to
                    continue to checkout.
                  </p>
                </div>
              </div>
            )}

            <div className="surface-card divide-y divide-beige-100">
              {items.map((item) => (
                <div
                  key={item.cartKey}
                  className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-4">
                    <img
                      src={resolveImageUrl(item.imageUrl)}
                      alt={item.name}
                      className="h-20 w-24 shrink-0 rounded border border-beige-200 object-cover"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <VegIndicator isVeg={item.isVeg} showLabel={false} />
                        <Link
                          to={`/menu/${item.slug || item.productId}`}
                          className="font-serif text-lg font-semibold text-charcoal hover:text-terracotta"
                        >
                          {item.name}
                        </Link>
                      </div>
                      <p className="mt-0.5 text-xs text-slateink">
                        Unit price: {formatCurrency(item.unitPrice)}
                      </p>
                      {!item.isAvailable && (
                        <span className="mt-1 inline-block rounded border border-red-200 bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-800">
                          Currently Unavailable
                        </span>
                      )}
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
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <div className="inline-flex items-center rounded-md border border-beige-200">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.cartKey, item.quantity - 1)}
                        className="px-2.5 py-1.5 text-charcoal hover:bg-beige-50"
                        aria-label={`Decrease quantity of ${item.name}`}
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="min-w-[32px] text-center text-sm font-semibold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.cartKey, item.quantity + 1)}
                        className="px-2.5 py-1.5 text-charcoal hover:bg-beige-50"
                        aria-label={`Increase quantity of ${item.name}`}
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="w-20 text-right font-semibold text-charcoal">
                      {formatCurrency(item.unitPrice * item.quantity)}
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(item.cartKey)}
                      className="rounded p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-700"
                      aria-label={`Remove ${item.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div>
              <Link to="/menu" className="btn-secondary">
                Continue Shopping
              </Link>
            </div>
          </div>

          <aside className="lg:col-span-4">
            <div className="surface-card bg-beige-50 p-6">
              <h2 className="font-serif text-xl font-semibold text-charcoal">Order Summary</h2>

              <dl className="mt-5 space-y-3 text-sm">
                <div className="flex justify-between text-slateink">
                  <dt>Subtotal ({summary.totalCount} items)</dt>
                  <dd className="font-medium text-charcoal">
                    {formatCurrency(summary.subtotal)}
                  </dd>
                </div>
                <div className="flex justify-between text-slateink">
                  <dt>Delivery Fee</dt>
                  <dd className="font-medium text-charcoal">
                    {summary.deliveryFee === 0
                      ? "Free"
                      : formatCurrency(summary.deliveryFee)}
                  </dd>
                </div>
                {summary.deliveryFee > 0 && (
                  <p className="text-xs text-terracotta">
                    Add{" "}
                    {formatCurrency(
                      Math.max(0, summary.freeDeliveryThreshold - summary.subtotal)
                    )}{" "}
                    more for complimentary delivery.
                  </p>
                )}
                <div className="flex justify-between text-slateink">
                  <dt>Tax ({summary.taxRate}%)</dt>
                  <dd className="font-medium text-charcoal">
                    {formatCurrency(summary.taxAmount)}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-beige-200 pt-3 text-base font-bold text-charcoal">
                  <dt>Total Payable</dt>
                  <dd>{formatCurrency(summary.totalAmount)}</dd>
                </div>
              </dl>

              {summary.hasUnavailable ? (
                <button type="button" disabled className="btn-primary mt-6 w-full">
                  Remove Unavailable Items First
                </button>
              ) : (
                <Link to="/checkout" className="btn-primary mt-6 w-full">
                  Proceed to Checkout
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
