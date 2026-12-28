import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { fetchAdminOrders, updateAdminOrderStatus } from "../../api/admin";
import StatusBadge from "../../components/common/StatusBadge";
import {
  ALL_ORDER_STATUSES,
  extractApiError,
  formatCurrency,
  formatDateTime,
} from "../../utils/format";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const loadOrders = () => {
    setLoading(true);
    setError("");
    fetchAdminOrders(statusFilter)
      .then((data) => setOrders(data))
      .catch((err) => setError(extractApiError(err, "Unable to fetch orders.")))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOrders();
  }, [statusFilter]);

  const handleStatusChange = async (orderId, nextStatus) => {
    setUpdatingId(orderId);
    setError("");
    try {
      const updated = await updateAdminOrderStatus(orderId, nextStatus);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
    } catch (err) {
      setError(extractApiError(err, "Could not update order status."));
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-charcoal">Customer Orders</h1>
          <p className="mt-1 text-sm text-slateink">
            Review incoming tickets and update kitchen &amp; delivery statuses in real time.
          </p>
        </div>
        <button type="button" onClick={loadOrders} className="btn-secondary">
          <RefreshCw className="h-4 w-4" />
          Refresh
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {["All", ...ALL_ORDER_STATUSES].map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setStatusFilter(status)}
            className={`rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors ${
              statusFilter === status
                ? "border-charcoal bg-charcoal text-white"
                : "border-beige-200 bg-white text-slateink hover:bg-beige-50"
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {error}
        </div>
      )}

      {loading ? (
        <div className="surface-card p-8 text-center text-sm text-slateink">
          Loading customer orders...
        </div>
      ) : orders.length === 0 ? (
        <div className="surface-card p-8 text-center text-sm text-slateink">
          No orders match the selected status filter.
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const addr = order.delivery_address_snapshot || {};
            return (
              <article key={order.id} className="surface-card p-5">
                <div className="flex flex-col justify-between gap-4 border-b border-beige-100 pb-4 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-semibold text-charcoal">{order.order_number}</span>
                      <StatusBadge status={order.status} />
                      <span className="rounded border border-beige-200 bg-beige-50 px-2 py-0.5 text-xs text-slateink">
                        {order.payment_method === "test_card"
                          ? "Card (Test)"
                          : "Cash on Delivery"}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slateink">
                      {order.customer_name} &middot; {order.customer_phone} &middot;{" "}
                      {formatDateTime(order.created_at)}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-base font-bold text-charcoal">
                      {formatCurrency(order.total_amount)}
                    </span>
                    <select
                      aria-label={`Update status for ${order.order_number}`}
                      value={order.status}
                      disabled={updatingId === order.id}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      className="input-field w-44 py-1.5 text-xs font-semibold"
                    >
                      {ALL_ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="mt-4 grid gap-4 text-sm md:grid-cols-12">
                  <div className="md:col-span-7">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slateink">
                      Items
                    </p>
                    <ul className="mt-1.5 space-y-1">
                      {order.items.map((item) => (
                        <li key={item.id} className="text-charcoal">
                          <span className="font-semibold">{item.quantity}&times;</span>{" "}
                          {item.product_name}
                          {item.customizations &&
                            Object.keys(item.customizations).length > 0 && (
                              <span className="text-xs text-slateink">
                                {" "}
                                ({Object.values(item.customizations).join(", ")})
                              </span>
                            )}
                          {item.special_instructions && (
                            <span className="block text-xs italic text-terracotta">
                              Note: {item.special_instructions}
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="md:col-span-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slateink">
                      Delivery Address
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-slateink">
                      {addr.street_address}
                      {addr.apartment ? `, ${addr.apartment}` : ""}, {addr.city}{" "}
                      {addr.state || ""} {addr.postal_code}
                    </p>
                    {order.delivery_notes && (
                      <p className="mt-1 text-xs italic text-slateink">
                        Delivery note: {order.delivery_notes}
                      </p>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
