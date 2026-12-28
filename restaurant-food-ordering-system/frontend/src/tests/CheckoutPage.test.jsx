import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi, beforeEach } from "vitest";
import CheckoutPage from "../pages/CheckoutPage";
import { CartProvider } from "../context/CartContext";
import * as ordersApi from "../api/orders";

vi.mock("../context/AuthContext", () => ({
  useAuth: () => ({
    user: {
      id: 2,
      name: "Aarav Mehta",
      email: "demo@hearthandspice.com",
      phone: "+1 512 555 0142",
      role: "customer",
    },
    isAuthenticated: true,
    isAdmin: false,
    loading: false,
  }),
}));

vi.mock("../api/menu", () => ({
  fetchRestaurantSettings: vi.fn().mockResolvedValue({
    delivery_fee: 4.5,
    free_delivery_threshold: 40,
    tax_rate: 8,
  }),
  fetchProducts: vi.fn().mockResolvedValue([]),
}));

vi.mock("../api/orders", () => ({
  fetchAddresses: vi.fn().mockResolvedValue([]),
  previewOrderTotals: vi.fn().mockResolvedValue({
    items: [],
    subtotal: 18.5,
    delivery_fee: 4.5,
    free_delivery_threshold: 40,
    tax_rate: 8,
    tax_amount: 1.48,
    total_amount: 24.48,
    unavailable_product_ids: [],
  }),
  placeOrder: vi.fn().mockResolvedValue({
    id: 101,
    order_number: "ORD-20261221-TEST01",
    status: "Pending",
    items: [],
  }),
}));

describe("CheckoutPage", () => {
  beforeEach(() => {
    localStorage.setItem(
      "hearth_spice_cart_v1",
      JSON.stringify([
        {
          cartKey: "3::{}::",
          productId: 3,
          name: "Slow-Simmered Butter Chicken",
          slug: "butter-chicken",
          imageUrl: "/images/main-butter-chicken.jpg",
          isVeg: false,
          isAvailable: true,
          unitPrice: 18.5,
          quantity: 1,
          customizations: {},
          specialInstructions: "",
        },
      ])
    );
  });

  it("submits a new delivery order without storing card details", async () => {
    render(
      <MemoryRouter>
        <CartProvider>
          <CheckoutPage />
        </CartProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/Slow-Simmered Butter Chicken/i)).toBeInTheDocument();
    });

    fireEvent.change(screen.getByPlaceholderText("418 Barton Springs Rd"), {
      target: { value: "418 Barton Springs Rd" },
    });
    fireEvent.change(screen.getByPlaceholderText("Austin"), {
      target: { value: "Austin" },
    });
    fireEvent.change(screen.getByPlaceholderText("78704"), {
      target: { value: "78704" },
    });

    // Switch to Test Mode card payment
    fireEvent.click(screen.getByText("Card Payment (Test Mode)"));
    fireEvent.click(screen.getByRole("button", { name: /Place Order/i }));

    await waitFor(() => {
      expect(ordersApi.placeOrder).toHaveBeenCalledTimes(1);
    });

    const submittedPayload = ordersApi.placeOrder.mock.calls[0][0];
    expect(submittedPayload.idempotency_key).toBeTruthy();
    expect(submittedPayload.payment_method).toBe("test_card");
    expect(submittedPayload.payment_reference).toMatch(/^TEST-CARD-/);
    expect(submittedPayload).not.toHaveProperty("card_number");
    expect(submittedPayload).not.toHaveProperty("cvc");
  });
});
