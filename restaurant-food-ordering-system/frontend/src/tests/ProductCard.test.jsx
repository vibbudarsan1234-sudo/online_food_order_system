import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import ProductCard from "../components/menu/ProductCard";
import { CartProvider } from "../context/CartContext";

vi.mock("../api/menu", () => ({
  fetchRestaurantSettings: vi.fn().mockResolvedValue(null),
  fetchProducts: vi.fn().mockResolvedValue([]),
}));

const availableProduct = {
  id: 10,
  name: "Hyderabadi Saffron Chicken Dum Biryani",
  slug: "hyderabadi-saffron-chicken-dum-biryani",
  description: "Aged basmati layered with spiced chicken and saffron.",
  price: "17.50",
  image_url: "/images/biryani-royal.jpg",
  is_veg: false,
  is_available: true,
  is_featured: true,
  prep_time_minutes: 28,
  category: { name: "Biryanis" },
};

describe("ProductCard", () => {
  it("displays food info and handles Add to Cart", () => {
    render(
      <MemoryRouter>
        <CartProvider>
          <ProductCard product={availableProduct} />
        </CartProvider>
      </MemoryRouter>
    );

    expect(screen.getByText("Hyderabadi Saffron Chicken Dum Biryani")).toBeInTheDocument();
    expect(screen.getByText("$17.50")).toBeInTheDocument();
    expect(screen.getByText("Non-Veg")).toBeInTheDocument();

    const addButton = screen.getByRole("button", { name: /add to cart/i });
    fireEvent.click(addButton);
    expect(screen.getByRole("button", { name: /added/i })).toBeInTheDocument();
  });

  it("disables ordering for unavailable products", () => {
    render(
      <MemoryRouter>
        <CartProvider>
          <ProductCard product={{ ...availableProduct, is_available: false }} />
        </CartProvider>
      </MemoryRouter>
    );

    expect(screen.getByText("Currently Unavailable")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /add to cart/i })).toBeDisabled();
  });
});
