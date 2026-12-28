import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Clock, DollarSign, ShoppingBag, Users } from "lucide-react";
import { fetchAdminStats } from "../../api/admin";
import StatusBadge from "../../components/common/StatusBadge";
import { extractApiError, formatCurrency, formatDateTime } from "../../utils/format";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchAdminStats()
      .then((data) => setStats(data))
      .catch((err) => setError(extractApiError(err, "Unable to load dashboard metrics.")))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="surface-card p-8 text-center text-sm text-slateink">
        Loading restaurant analytics...
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800">
        {error || "Could not load statistics."}
      </div>
    );
  }

  const statCards = [
    {
      label: "Total Orders",
      value: stats.total_orders,
      icon: ShoppingBag,
    },
    {
      label: "Active Orders",
      value: stats.active_orders,
      icon: Clock,
    },
    {
      label: "Total Revenue",
      value: formatCurrency(stats.total_revenue),
      icon: DollarSign,
    },
    {
      label: "Customers",
      value: stats.total_customers,
      icon: Users,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-semibold text-charcoal">Dashboard Overview</h1>
        <p className="mt-1 text-sm text-slateink">
          Live snapshot of restaurant orders, revenue, and customer activity.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => (
          <div key={card.label} className="surface-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slateink">
                {card.label}
              </span>
              <card.icon className="h-4 w-4 text-terracotta" />
            </div>
            <p className="mt-3 text-2xl font-bold text-charcoal">{card.value}</p>
          </div>
        ))}
      </div>

      <section className="surface-card overflow-hidden">
        <div className="flex items-center justify-between border-b border-beige-200 px-5 py-4">
          <h2 className="font-serif text-lg font-semibold text-charcoal">Recent Orders</h2>
          <Link
            to="/admin/orders"
            className="text-xs font-semibold text-terracotta hover:text-terracotta-hover"
          >
            Manage all orders &rarr;
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-beige-200 bg-beige-50 text-xs uppercase tracking-wider text-slateink">
              <tr>
                <th className="px-5 py-3">Order ID</th>
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">Items</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Total</th>
                <th className="px-5 py-3">Placed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-beige-100">
              {stats.recent_orders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-slateink">
                    No orders found yet.
                  </td>
                </tr>
              ) : (
                stats.recent_orders.map((order) => (
                  <tr key={order.id} className="hover:bg-beige-50">
                    <td className="px-5 py-3.5 font-semibold text-charcoal">
                      {order.order_number}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="block font-medium text-charcoal">
                        {order.customer_name}
                      </span>
                      <span className="text-xs text-slateink">{order.customer_phone}</span>
                    </td>
                    <td className="px-5 py-3.5 text-slateink">
                      {order.items.reduce((s, i) => s + i.quantity, 0)} items
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-charcoal">
                      {formatCurrency(order.total_amount)}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slateink">
                      {formatDateTime(order.created_at)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
