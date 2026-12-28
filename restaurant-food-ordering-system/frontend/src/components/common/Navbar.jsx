import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { LogOut, Menu, ShieldCheck, ShoppingBag, User, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";

const NAV_LINKS = [
  { to: "/", label: "Home" },
  { to: "/menu", label: "Menu" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
  { to: "/my-orders", label: "My Orders" },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { summary, openDrawer } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate("/");
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive ? "text-terracotta" : "text-slateink hover:text-charcoal"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-beige-200 bg-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-charcoal text-xs font-bold tracking-wider text-white">
            H&amp;S
          </span>
          <div className="leading-tight">
            <span className="block font-serif text-lg font-semibold text-charcoal">
              Hearth &amp; Spice
            </span>
            <span className="block text-[11px] uppercase tracking-wider text-slateink">
              Wood-Fired &amp; Craft Kitchen
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Main navigation">
          {NAV_LINKS.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.to === "/"} className={navLinkClass}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={openDrawer}
            className="relative inline-flex items-center gap-2 rounded-md border border-beige-200 bg-white px-3 py-2 text-sm font-medium text-charcoal transition-colors hover:bg-beige-50"
            aria-label="Open shopping cart"
          >
            <ShoppingBag className="h-4 w-4 text-charcoal" />
            <span className="hidden sm:inline">Cart</span>
            <span className="inline-flex min-w-[20px] items-center justify-center rounded bg-terracotta px-1.5 py-0.5 text-xs font-semibold text-white">
              {summary.totalCount}
            </span>
          </button>

          <div className="hidden items-center gap-2 md:flex">
            {isAuthenticated ? (
              <>
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="inline-flex items-center gap-1.5 rounded-md border border-beige-200 bg-beige-50 px-3 py-2 text-xs font-semibold text-charcoal hover:bg-beige-100"
                  >
                    <ShieldCheck className="h-3.5 w-3.5 text-terracotta" />
                    Admin
                  </Link>
                )}
                <div className="flex items-center gap-2 rounded-md border border-beige-200 px-3 py-1.5">
                  <User className="h-4 w-4 text-slateink" />
                  <span className="max-w-[120px] truncate text-sm font-medium text-charcoal">
                    {user?.name?.split(" ")[0]}
                  </span>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="ml-1 text-slateink transition-colors hover:text-terracotta"
                    title="Sign out"
                    aria-label="Sign out"
                  >
                    <LogOut className="h-4 w-4" />
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-md px-3 py-2 text-sm font-medium text-charcoal hover:bg-beige-50"
                >
                  Sign In
                </Link>
                <Link to="/register" className="btn-primary py-2">
                  Register
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-md border border-beige-200 p-2 text-charcoal md:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-beige-200 bg-white px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-3">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                onClick={() => setMobileOpen(false)}
                className={navLinkClass}
              >
                {item.label}
              </NavLink>
            ))}
            <Link
              to="/cart"
              onClick={() => setMobileOpen(false)}
              className="text-sm font-medium text-slateink hover:text-charcoal"
            >
              View Cart ({summary.totalCount})
            </Link>
            <div className="mt-2 border-t border-beige-200 pt-3">
              {isAuthenticated ? (
                <div className="flex flex-col gap-2">
                  <span className="text-xs text-slateink">Signed in as {user?.email}</span>
                  {isAdmin && (
                    <Link
                      to="/admin"
                      onClick={() => setMobileOpen(false)}
                      className="btn-secondary w-full justify-center"
                    >
                      Admin Dashboard
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="btn-secondary w-full justify-center"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="btn-secondary text-center"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="btn-primary text-center"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
