import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import MenuPage from "../pages/MenuPage";
import { CartProvider } from "../context/CartContext";

vi.mock("../api/menu", () => ({
  fetchCategories: vi.fn().mockResolvedValue([
    { id: 1, name: "Starters", slug: "starters" },
    { id: 2, name: "Main Course", slug: "main-course" },
    { id: 3, name: "Biryanis", slug: "biryanis" },
    { id: 4, name: "Pizza", slug: "pizza" },
    { id: 5, name: "Burgers", slug: "burgers" },
    { id: 6, name: "Desserts", slug: "desserts" },
    { id: 7, name: "Beverages", slug: "beverages" },
  ]),
  fetchProducts: vi.fn().mockResolvedValue([
    {
      id: 1,
      name: "Charred Paneer Tikka",
      slug: "charred-paneer-tikka",
      description: "Cubes of cottage cheese marinated in spices.",
      price: "11.50",
      image_url: "/images/main-butter-chicken.jpg",
      is_veg: true,
      is_available: true,
      is_featured: false,
      prep_time_minutes: 18,
      category: { name: "Starters" },
    },
  ]),
  fetchRestaurantSettings: vi.fn().mockResolvedValue(null),
}));

describe("MenuPage", () => {
  it("renders all 7 categories and fetched food items", async () => {
    render(
      <MemoryRouter>
        <CartProvider>
          <MenuPage />
        </CartProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText("Charred Paneer Tikka")).toBeInTheDocument();
    });

    for (const category of [
      "Starters",
      "Main Course",
      "Biryanis",
      "Pizza",
      "Burgers",
      "Desserts",
      "Beverages",
    ]) {
      expect(screen.getByRole("button", { name: category })).toBeInTheDocument();
    }
  });
});
