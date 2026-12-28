import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { CheckCircle2, Clock, MapPin, Receipt } from "lucide-react";
import { fetchOrderById } from "../api/orders";
import StatusBadge from "../components/common/StatusBadge";
import { formatCurrency, formatDateTime } from "../utils/format";

export default function OrderConfirmationPage() {
  const { orderNumber } = useParams();
  const location = useLocation();
  const [order, setOrder] = useState(location.state?.order || null);
  const [loading, setLoading] = useState(!location.state?.order);
  const [error, setError] = useState("");

  useEffect(() => {
    if (order) return;
    fetchOrderById(orderNumber)
      .then((data) => setOrder(data))
      .catch(() => setError("Order details could not be loaded."))
      .finally(() => setLoading(false));
  }, [order, orderNumber]);

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center text-sm text-slateink">
        Loading your confirmation receipt...
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="text-base font-medium text-charcoal">{error || "Order not found."}</p>
        <Link to="/my-orders" className="btn-secondary mt-4">
          Go to My Orders
        </Link>
      </div>
    );
  }

  const addr = order.delivery_address_snapshot || {};

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="surface-card p-6 sm:p-8">
        <div className="flex flex-col items-start gap-3 border-b border-beige-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-7 w-7 shrink-0 text-emerald-700" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
                Order Confirmed
              </p>
              <h1 className="font-serif text-2xl font-semibold text-charcoal">
                Thank you, {order.customer_name}
              </h1>
              <p className="mt-0.5 text-sm text-slateink">
                Order <span className="font-semibold text-charcoal">{order.order_number}</span>{" "}
                placed on {formatDateTime(order.created_at)}
              </p>
            </div>
          </div>
          <StatusBadge status={order.status} />
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <div className="rounded-md border border-beige-200 bg-beige-50 p-4 text-sm">
            <div className="flex items-center gap-2 font-semibold text-charcoal">
              <MapPin className="h-4 w-4 text-terracotta" />
              Delivery Address
            </div>
            <p className="mt-2 text-slateink">
              {addr.street_address}
              {addr.apartment ? `, ${addr.apartment}` : ""}
              <br />
              {addr.city} {addr.state || ""} {addr.postal_code}
            </p>
            <p className="mt-1 text-xs text-slateink">Phone: {order.customer_phone}</p>
          </div>

          <div className="rounded-md border border-beige-200 bg-beige-50 p-4 text-sm">
            <div className="flex items-center gap-2 font-semibold text-charcoal">
              <Receipt className="h-4 w-4 text-terracotta" />
              Payment Details
            </div>
            <p className="mt-2 text-slateink">
              Method:{" "}
              <span className="font-medium text-charcoal">
                {order.payment_method === "test_card"
                  ? "Card (Test Mode)"
                  : "Cash on Delivery"}
              </span>
            </p>
            <p className="mt-1 text-xs text-slateink">
              Status:{" "}
              {order.payment_status === "paid_test" ? "Paid (Test Mode)" : "Due on Delivery"}
            </p>
            {order.payment_reference && (
              <p className="mt-1 text-xs text-slateink">Ref: {order.payment_reference}</p>
            )}
          </div>
        </div>

        <div className="mt-6">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-charcoal">
            Items Ordered
          </h2>
          <ul className="mt-3 divide-y divide-beige-100 border-y border-beige-200">
            {order.items.map((item) => (
              <li key={item.id} className="flex justify-between py-3 text-sm">
                <div>
                  <span className="font-medium text-charcoal">
                    {item.quantity} &times; {item.product_name}
                  </span>
                  {item.customizations && Object.keys(item.customizations).length > 0 && (
                    <p className="text-xs text-slateink">
                      {Object.entries(item.customizations)
                        .map(([k, v]) => `${k}: ${v}`)
                        .join(" · ")}
                    </p>
                  )}
                </div>
                <span className="font-semibold text-charcoal">
                  {formatCurrency(item.line_total)}
                </span>
              </li>
            ))}
          </ul>

          <dl className="mt-4 space-y-1.5 text-sm">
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
            <div className="flex justify-between border-t border-beige-200 pt-2 text-base font-bold text-charcoal">
              <dt>Total Paid / Payable</dt>
              <dd>{formatCurrency(order.total_amount)}</dd>
            </div>
          </dl>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link to={`/orders/${order.order_number}`} className="btn-primary">
            <Clock className="h-4 w-4" />
            Track Order Status
          </Link>
          <Link to="/menu" className="btn-secondary">
            Order More Dishes
          </Link>
        </div>
      </div>
    </div>
  );
}
