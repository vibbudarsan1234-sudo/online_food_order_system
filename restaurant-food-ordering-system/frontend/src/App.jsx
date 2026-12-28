import { BrowserRouter, Navigate, Outlet, Route, Routes } from "react-router-dom";
import CartDrawer from "./components/cart/CartDrawer";
import Footer from "./components/common/Footer";
import Navbar from "./components/common/Navbar";
import {
  ProtectedAdminRoute,
  ProtectedCustomerRoute,
} from "./components/common/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import AboutPage from "./pages/AboutPage";
import CartPage from "./pages/CartPage";
import CheckoutPage from "./pages/CheckoutPage";
import ContactPage from "./pages/ContactPage";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import MenuPage from "./pages/MenuPage";
import MyOrdersPage from "./pages/MyOrdersPage";
import OrderConfirmationPage from "./pages/OrderConfirmationPage";
import OrderDetailPage from "./pages/OrderDetailPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import RegisterPage from "./pages/RegisterPage";
import AdminCategoriesPage from "./pages/admin/AdminCategoriesPage";
import AdminDashboardPage from "./pages/admin/AdminDashboardPage";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminLoginPage from "./pages/admin/AdminLoginPage";
import AdminOrdersPage from "./pages/admin/AdminOrdersPage";
import AdminProductsPage from "./pages/admin/AdminProductsPage";
import AdminSettingsPage from "./pages/admin/AdminSettingsPage";

function StorefrontLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />
      <CartDrawer />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <Routes>
            <Route element={<StorefrontLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/menu" element={<MenuPage />} />
              <Route path="/menu/:idOrSlug" element={<ProductDetailPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />

              <Route
                path="/checkout"
                element={
                  <ProtectedCustomerRoute>
                    <CheckoutPage />
                  </ProtectedCustomerRoute>
                }
              />
              <Route
                path="/order-confirmation/:orderNumber"
                element={
                  <ProtectedCustomerRoute>
                    <OrderConfirmationPage />
                  </ProtectedCustomerRoute>
                }
              />
              <Route
                path="/my-orders"
                element={
                  <ProtectedCustomerRoute>
                    <MyOrdersPage />
                  </ProtectedCustomerRoute>
                }
              />
              <Route
                path="/orders/:orderNumber"
                element={
                  <ProtectedCustomerRoute>
                    <OrderDetailPage />
                  </ProtectedCustomerRoute>
                }
              />
            </Route>

            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route
              path="/admin"
              element={
                <ProtectedAdminRoute>
                  <AdminLayout />
                </ProtectedAdminRoute>
              }
            >
              <Route index element={<AdminDashboardPage />} />
              <Route path="orders" element={<AdminOrdersPage />} />
              <Route path="products" element={<AdminProductsPage />} />
              <Route path="categories" element={<AdminCategoriesPage />} />
              <Route path="settings" element={<AdminSettingsPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
