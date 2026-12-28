import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Check, RefreshCw, XCircle } from "lucide-react";
import { fetchOrderById } from "../api/orders";
import StatusBadge from "../components/common/StatusBadge";
import {
  ORDER_STATUS_FLOW,
  extractApiError,
  formatCurrency,
  formatDateTime,
} from "../utils/format";

export default function OrderDetailPage() {
  const { orderNumber } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOrder = useCallback(() => {
    fetchOrderById(orderNumber)
      .then((data) => {
        setOrder(data);
        setError("");
      })
      .catch((err) => setError(extractApiError(err, "Order not found.")))
      .finally(() => setLoading(false));
  }, [orderNumber]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  useEffect(() => {
    if (!order || order.status === "Delivered" || order.status === "Cancelled") return;
    const timer = setInterval(loadOrder, 15000);
    return () => clearInterval(timer);
  }, [order, loadOrder]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center text-sm text-slateink">
        Loading order status...
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <p className="text-base font-medium text-charcoal">{error || "Order not found."}</p>
        <Link to="/my-orders" className="btn-secondary mt-4">
          Back to My Orders
        </Link>
      </div>
    );
  }

  const currentStepIndex = ORDER_STATUS_FLOW.indexOf(order.status);
  const isCancelled = order.status === "Cancelled";
  const addr = order.delivery_address_snapshot || {};

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="mb-6 flex items-center justify-between">
        <Link
          to="/my-orders"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slateink hover:text-charcoal"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to My Orders
        </Link>
        <button type="button" onClick={loadOrder} className="btn-secondary py-1.5 text-xs">
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh Status
        </button>
      </div>

      <div className="surface-card p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-beige-200 pb-5">
          <div>
            <h1 className="font-serif text-2xl font-semibold text-charcoal">
              Order {order.order_number}
            </h1>
            <p className="mt-1 text-sm text-slateink">
              Placed on {formatDateTime(order.created_at)}
            </p>
          </div>
          <StatusBadge status={order.status} />
        </div>

        {/* Status Timeline */}
        <div className="mt-6 border-b border-beige-200 pb-6">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-charcoal">
            Live Order Progress
          </h2>
          {isCancelled ? (
            <div className="mt-4 flex items-center gap-2.5 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800">
              <XCircle className="h-5 w-5 shrink-0" />
              <span>This order was cancelled. Please contact the kitchen if you need help.</span>
            </div>
          ) : (
            <ol className="mt-4 grid gap-3 sm:grid-cols-6">
              {ORDER_STATUS_FLOW.map((step, idx) => {
                const completed = currentStepIndex >= idx;
                const isCurrent = currentStepIndex === idx;
                return (
                  <li
                    key={step}
                    className={`rounded-md border p-3 text-xs ${
                      isCurrent
                        ? "border-terracotta bg-terracotta-tint font-semibold text-charcoal"
                        : completed
                          ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                          : "border-beige-200 bg-beige-50 text-slateink"
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`inline-flex h-4 w-4 items-center justify-center rounded-full text-[10px] ${
                          completed
                            ? "bg-emerald-700 text-white"
                            : "border border-stone-300 bg-white text-slateink"
                        }`}
                      >
                        {completed ? <Check className="h-2.5 w-2.5" /> : idx + 1}
                      </span>
                      <span>{step}</span>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </div>

        {/* Items & Delivery Summary */}
        <div className="mt-6 grid gap-8 md:grid-cols-12">
          <div className="md:col-span-7">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-charcoal">
              Purchased Items
            </h2>
            <ul className="mt-3 divide-y divide-beige-100 border-y border-beige-200">
              {order.items.map((item) => (
                <li key={item.id} className="flex justify-between gap-3 py-3 text-sm">
                  <div>
                    <p className="font-medium text-charcoal">
                      {item.quantity} &times; {item.product_name}
                    </p>
                    {item.customizations && Object.keys(item.customizations).length > 0 && (
                      <p className="text-xs text-slateink">
                        {Object.entries(item.customizations)
                          .map(([k, v]) => `${k}: ${v}`)
                          .join(" · ")}
                      </p>
                    )}
                    {item.special_instructions && (
                      <p className="text-xs italic text-slateink">
                        Note: {item.special_instructions}
                      </p>
                    )}
                  </div>
                  <span className="font-semibold text-charcoal">
                    {formatCurrency(item.line_total)}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-4 md:col-span-5">
            <div className="rounded-md border border-beige-200 bg-beige-50 p-4 text-sm">
              <h3 className="font-semibold text-charcoal">Delivery Details</h3>
              <p className="mt-1.5 text-slateink">
                {order.customer_name}
                <br />
                {addr.street_address}
                {addr.apartment ? `, ${addr.apartment}` : ""}
                <br />
                {addr.city} {addr.state || ""} {addr.postal_code}
              </p>
              {order.delivery_notes && (
                <p className="mt-2 text-xs text-slateink">Notes: {order.delivery_notes}</p>
              )}
            </div>

            <div className="rounded-md border border-beige-200 bg-beige-50 p-4 text-sm">
              <h3 className="font-semibold text-charcoal">Payment Summary</h3>
              <dl className="mt-2 space-y-1.5 text-xs">
                <div className="flex justify-between text-slateink">
                  <dt>Subtotal</dt>
                  <dd>{formatCurrency(order.subtotal)}</dd>
                </div>
                <div className="flex justify-between text-slateink">
                  <dt>Delivery Fee</dt>
                  <dd>
                    {Number(order.delivery_fee) === 0
                      ? "Free"
                      : formatCurrency(order.delivery_fee)}
                  </dd>
                </div>
                <div className="flex justify-between text-slateink">
                  <dt>Tax ({Number(order.tax_rate)}%)</dt>
                  <dd>{formatCurrency(order.tax_amount)}</dd>
                </div>
                <div className="flex justify-between border-t border-beige-200 pt-2 text-sm font-bold text-charcoal">
                  <dt>Total</dt>
                  <dd>{formatCurrency(order.total_amount)}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
