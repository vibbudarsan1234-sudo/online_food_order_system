import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  ClipboardList,
  ExternalLink,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Settings,
  UtensilsCrossed,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const ADMIN_NAV = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/admin/orders", label: "Orders", icon: ClipboardList },
  { to: "/admin/products", label: "Menu Items", icon: UtensilsCrossed },
  { to: "/admin/categories", label: "Categories", icon: FolderTree },
  { to: "/admin/settings", label: "Delivery & Tax", icon: Settings },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/admin/login");
  };

  return (
    <div className="min-h-screen bg-beige-50">
      <header className="border-b border-beige-200 bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-charcoal text-xs font-bold text-white">
              H&amp;S
            </span>
            <div>
              <span className="font-serif text-lg font-semibold text-charcoal">
                Kitchen Admin
              </span>
              <span className="ml-2 hidden rounded border border-beige-200 bg-beige-50 px-2 py-0.5 text-[11px] font-medium text-slateink sm:inline">
                {user?.email}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-md border border-beige-200 px-3 py-1.5 text-xs font-semibold text-charcoal hover:bg-beige-50"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Storefront
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-md border border-beige-200 px-3 py-1.5 text-xs font-semibold text-slateink hover:bg-beige-50 hover:text-charcoal"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <nav className="surface-card flex flex-wrap gap-1 p-2 lg:flex-col" aria-label="Admin navigation">
            {ADMIN_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-charcoal text-white"
                      : "text-slateink hover:bg-beige-50 hover:text-charcoal"
                  }`
                }
              >
                <item.icon className="h-4 w-4" />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </aside>

        <main className="lg:col-span-9">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
