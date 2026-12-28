import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Package, RefreshCw } from "lucide-react";
import { fetchMyOrders } from "../api/orders";
import EmptyState from "../components/common/EmptyState";
import StatusBadge from "../components/common/StatusBadge";
import { extractApiError, formatCurrency, formatDateTime } from "../utils/format";

export default function MyOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOrders = () => {
    setLoading(true);
    setError("");
    fetchMyOrders()
      .then((data) => setOrders(data))
      .catch((err) => setError(extractApiError(err, "Unable to load your order history.")))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOrders();
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-beige-200 pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-terracotta">
            Order History &amp; Tracking
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-charcoal">My Orders</h1>
        </div>
        <button type="button" onClick={loadOrders} className="btn-secondary">
          <RefreshCw className="h-4 w-4" />
          Refresh
        </button>
      </div>

      {error && (
        <div className="mt-6 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {error}
        </div>
      )}

      {loading ? (
        <div className="mt-8 space-y-4">
          {[1, 2].map((n) => (
            <div key={n} className="surface-card h-36 animate-pulse bg-beige-50" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={Package}
            title="No orders placed yet"
            description="When you place an order, you can follow kitchen preparation and delivery updates here."
            action={
              <Link to="/menu" className="btn-primary">
                Browse Menu
              </Link>
            }
          />
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {orders.map((order) => (
            <article key={order.id} className="surface-card p-5">
              <div className="flex flex-col justify-between gap-3 border-b border-beige-100 pb-4 sm:flex-row sm:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-semibold text-charcoal">{order.order_number}</span>
                    <StatusBadge status={order.status} />
                  </div>
                  <p className="mt-1 text-xs text-slateink">
                    Placed on {formatDateTime(order.created_at)} &middot;{" "}
                    {order.payment_method === "test_card"
                      ? "Card (Test Mode)"
                      : "Cash on Delivery"}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-left sm:text-right">
                    <span className="block text-xs text-slateink">Total Amount</span>
                    <span className="text-base font-bold text-charcoal">
                      {formatCurrency(order.total_amount)}
                    </span>
                  </div>
                  <Link
                    to={`/orders/${order.order_number}`}
                    className="btn-secondary py-2 text-xs"
                  >
                    Track Order
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-1.5 text-sm text-slateink">
                {order.items.map((item) => (
                  <li key={item.id}>
                    <span className="font-medium text-charcoal">{item.quantity}&times;</span>{" "}
                    {item.product_name}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
