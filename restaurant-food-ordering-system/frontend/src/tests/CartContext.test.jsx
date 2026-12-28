import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { CartProvider, useCart } from "../context/CartContext";

vi.mock("../api/menu", () => ({
  fetchRestaurantSettings: vi.fn().mockResolvedValue({
    restaurant_name: "Hearth & Spice Kitchen",
    delivery_fee: 4.5,
    free_delivery_threshold: 40.0,
    tax_rate: 8.0,
    is_accepting_orders: true,
    estimated_delivery_minutes: 35,
  }),
  fetchProducts: vi.fn().mockResolvedValue([]),
}));

const sampleDish = {
  id: 1,
  name: "Wood-Fired Margherita Classica",
  slug: "wood-fired-margherita-classica",
  price: 15.5,
  image_url: "/images/pizza-margherita.jpg",
  is_veg: true,
  is_available: true,
  customization_options: [
    {
      name: "Size",
      choices: [
        { label: "11-inch Personal", price_delta: 0 },
        { label: "14-inch Sharing", price_delta: 4.5 },
      ],
    },
  ],
};

function CartHarness() {
  const { items, summary, addItem, updateQuantity, removeItem } = useCart();
  return (
    <div>
      <button
        type="button"
        onClick={() =>
          addItem(sampleDish, {
            quantity: 1,
            customizations: { Size: "14-inch Sharing" },
          })
        }
      >
        Add Large Pizza
      </button>
      <button
        type="button"
        onClick={() =>
          addItem({ ...sampleDish, id: 2, is_available: false }, { quantity: 1 })
        }
      >
        Add Unavailable
      </button>
      {items.map((item) => (
        <div key={item.cartKey}>
          <span data-testid="qty">{item.quantity}</span>
          <button type="button" onClick={() => updateQuantity(item.cartKey, item.quantity + 1)}>
            Inc
          </button>
          <button type="button" onClick={() => removeItem(item.cartKey)}>
            Remove
          </button>
        </div>
      ))}
      <span data-testid="subtotal">{summary.subtotal}</span>
      <span data-testid="delivery">{summary.deliveryFee}</span>
      <span data-testid="tax">{summary.taxAmount}</span>
      <span data-testid="total">{summary.totalAmount}</span>
    </div>
  );
}

describe("CartContext", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("adds customized items, updates totals, and rejects unavailable items", async () => {
    render(
      <CartProvider>
        <CartHarness />
      </CartProvider>
    );

    fireEvent.click(screen.getByText("Add Unavailable"));
    expect(screen.queryByTestId("qty")).not.toBeInTheDocument();

    fireEvent.click(screen.getByText("Add Large Pizza"));
    await waitFor(() => {
      expect(screen.getByTestId("subtotal")).toHaveTextContent("20");
      expect(screen.getByTestId("delivery")).toHaveTextContent("4.5");
      expect(screen.getByTestId("tax")).toHaveTextContent("1.6");
    });

    // Increasing quantity to 2 reaches $40 free delivery threshold
    fireEvent.click(screen.getByText("Inc"));
    await waitFor(() => {
      expect(screen.getByTestId("qty")).toHaveTextContent("2");
      expect(screen.getByTestId("subtotal")).toHaveTextContent("40");
      expect(screen.getByTestId("delivery")).toHaveTextContent("0");
    });

    fireEvent.click(screen.getByText("Remove"));
    expect(screen.getByTestId("subtotal")).toHaveTextContent("0");
  });
});
