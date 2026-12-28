import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { fetchProducts, fetchRestaurantSettings } from "../api/menu";

const CART_STORAGE_KEY = "hearth_spice_cart_v1";

const DEFAULT_SETTINGS = {
  restaurant_name: "Hearth & Spice Kitchen",
  delivery_fee: 4.5,
  free_delivery_threshold: 40.0,
  tax_rate: 8.0,
  is_accepting_orders: true,
  estimated_delivery_minutes: 35,
};

const CartContext = createContext(null);

function buildCartKey(productId, customizations = {}, specialInstructions = "") {
  const sortedCustom = Object.keys(customizations || {})
    .sort()
    .reduce((acc, key) => {
      if (customizations[key]) acc[key] = customizations[key];
      return acc;
    }, {});
  return `${productId}::${JSON.stringify(sortedCustom)}::${(specialInstructions || "").trim()}`;
}

function computeUnitPrice(product, customizations = {}) {
  let price = Number(product.price || 0);
  if (Array.isArray(product.customization_options)) {
    for (const group of product.customization_options) {
      const selectedLabel = customizations?.[group.name];
      if (!selectedLabel) continue;
      const choice = (group.choices || []).find((c) => c.label === selectedLabel);
      if (choice) {
        price += Number(choice.price_delta || 0);
      }
    }
  }
  return Math.round(price * 100) / 100;
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  const refreshPricingAndAvailability = useCallback(async () => {
    try {
      const [remoteSettings, products] = await Promise.all([
        fetchRestaurantSettings(),
        fetchProducts(),
      ]);
      if (remoteSettings) {
        setSettings({
          ...remoteSettings,
          delivery_fee: Number(remoteSettings.delivery_fee),
          free_delivery_threshold: Number(remoteSettings.free_delivery_threshold),
          tax_rate: Number(remoteSettings.tax_rate),
        });
      }
      if (Array.isArray(products)) {
        const byId = new Map(products.map((p) => [p.id, p]));
        setItems((prev) =>
          prev.map((item) => {
            const latest = byId.get(item.productId);
            if (!latest) return { ...item, isAvailable: false };
            return {
              ...item,
              name: latest.name,
              imageUrl: latest.image_url,
              isVeg: latest.is_veg,
              isAvailable: Boolean(latest.is_available),
              unitPrice: computeUnitPrice(latest, item.customizations),
            };
          })
        );
      }
    } catch {
      // Keep cached cart when offline or during unit tests
    }
  }, []);

  useEffect(() => {
    refreshPricingAndAvailability();
  }, [refreshPricingAndAvailability]);

  const addItem = useCallback(
    (product, { quantity = 1, customizations = {}, specialInstructions = "" } = {}) => {
      if (!product?.is_available) return false;

      const cleanInstructions = (specialInstructions || "").trim();
      const cleanCustomizations = Object.entries(customizations || {}).reduce((acc, [k, v]) => {
        if (v) acc[k] = v;
        return acc;
      }, {});
      const cartKey = buildCartKey(product.id, cleanCustomizations, cleanInstructions);
      const unitPrice = computeUnitPrice(product, cleanCustomizations);

      setItems((prev) => {
        const existingIndex = prev.findIndex((i) => i.cartKey === cartKey);
        if (existingIndex >= 0) {
          const updated = [...prev];
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: Math.min(50, updated[existingIndex].quantity + quantity),
            unitPrice,
            isAvailable: Boolean(product.is_available),
          };
          return updated;
        }
        return [
          ...prev,
          {
            cartKey,
            productId: product.id,
            name: product.name,
            slug: product.slug,
            imageUrl: product.image_url,
            isVeg: Boolean(product.is_veg),
            isAvailable: Boolean(product.is_available),
            unitPrice,
            quantity: Math.max(1, Math.min(50, quantity)),
            customizations: cleanCustomizations,
            specialInstructions: cleanInstructions,
          },
        ];
      });
      return true;
    },
    []
  );

  const updateQuantity = useCallback((cartKey, nextQuantity) => {
    if (nextQuantity <= 0) {
      setItems((prev) => prev.filter((item) => item.cartKey !== cartKey));
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.cartKey === cartKey
          ? { ...item, quantity: Math.min(50, nextQuantity) }
          : item
      )
    );
  }, []);

  const removeItem = useCallback((cartKey) => {
    setItems((prev) => prev.filter((item) => item.cartKey !== cartKey));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const summary = useMemo(() => {
    const subtotal =
      Math.round(
        items.reduce((sum, item) => sum + Number(item.unitPrice) * Number(item.quantity), 0) * 100
      ) / 100;
    const deliveryFee =
      items.length === 0 || subtotal >= Number(settings.free_delivery_threshold)
        ? 0
        : Number(settings.delivery_fee);
    const taxAmount = Math.round(((subtotal * Number(settings.tax_rate)) / 100) * 100) / 100;
    const totalAmount = Math.round((subtotal + deliveryFee + taxAmount) * 100) / 100;
    const totalCount = items.reduce((sum, item) => sum + Number(item.quantity), 0);
    const hasUnavailable = items.some((item) => !item.isAvailable);

    return {
      subtotal,
      deliveryFee,
      freeDeliveryThreshold: Number(settings.free_delivery_threshold),
      taxRate: Number(settings.tax_rate),
      taxAmount,
      totalAmount,
      totalCount,
      hasUnavailable,
    };
  }, [items, settings]);

  return (
    <CartContext.Provider
      value={{
        items,
        settings,
        summary,
        isDrawerOpen,
        openDrawer: () => setIsDrawerOpen(true),
        closeDrawer: () => setIsDrawerOpen(false),
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        refreshPricingAndAvailability,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}
