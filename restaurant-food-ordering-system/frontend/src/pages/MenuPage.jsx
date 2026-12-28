import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal, UtensilsCrossed } from "lucide-react";
import { fetchCategories, fetchProducts } from "../api/menu";
import EmptyState from "../components/common/EmptyState";
import ProductCard from "../components/menu/ProductCard";

export default function MenuPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get("category") || "";

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState("");
  const [availableOnly, setAvailableOnly] = useState(false);
  const [dietFilter, setDietFilter] = useState("all"); // all | veg | nonveg
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const paramCat = searchParams.get("category") || "";
    setSelectedCategory(paramCat);
  }, [searchParams]);

  useEffect(() => {
    fetchCategories()
      .then((data) => setCategories(data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");

    const timer = setTimeout(() => {
      fetchProducts({
        category: selectedCategory || undefined,
        search: searchQuery.trim() || undefined,
        availableOnly,
        vegOnly: dietFilter === "veg" ? true : dietFilter === "nonveg" ? false : undefined,
      })
        .then((data) => {
          if (!cancelled) setProducts(data);
        })
        .catch(() => {
          if (!cancelled) setError("Could not load menu items. Please check your connection.");
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }, 180);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [selectedCategory, searchQuery, availableOnly, dietFilter]);

  const handleCategorySelect = (slug) => {
    setSelectedCategory(slug);
    if (slug) {
      setSearchParams({ category: slug });
    } else {
      setSearchParams({});
    }
  };

  const resetFilters = () => {
    setSelectedCategory("");
    setSearchQuery("");
    setAvailableOnly(false);
    setDietFilter("all");
    setSearchParams({});
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="border-b border-beige-200 pb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-terracotta">
          Fresh Kitchen Menu
        </p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-charcoal sm:text-4xl">
          Explore Our Dishes
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slateink">
          Filter by category, dietary preference, or availability. Click any dish to customize
          spice levels, portion sizes, and special preparation notes.
        </p>
      </div>

      {/* Category Navigation */}
      <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Food categories">
        <button
          type="button"
          onClick={() => handleCategorySelect("")}
          className={`rounded-md border px-3.5 py-2 text-sm font-medium transition-colors ${
            selectedCategory === ""
              ? "border-charcoal bg-charcoal text-white"
              : "border-beige-200 bg-white text-charcoal hover:bg-beige-50"
          }`}
        >
          All Dishes
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => handleCategorySelect(cat.slug)}
            className={`rounded-md border px-3.5 py-2 text-sm font-medium transition-colors ${
              selectedCategory === cat.slug
                ? "border-charcoal bg-charcoal text-white"
                : "border-beige-200 bg-white text-charcoal hover:bg-beige-50"
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Search & Filters */}
      <div className="mt-5 flex flex-col gap-3 rounded-md border border-beige-200 bg-beige-50 p-4 md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search for biryani, pizza, paneer, burger..."
            aria-label="Search food items"
            className="input-field pl-9"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-1 rounded-md border border-beige-200 bg-white p-1">
            {[
              { id: "all", label: "All" },
              { id: "veg", label: "Veg" },
              { id: "nonveg", label: "Non-Veg" },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setDietFilter(opt.id)}
                className={`rounded px-3 py-1 text-xs font-semibold transition-colors ${
                  dietFilter === opt.id
                    ? "bg-terracotta text-white"
                    : "text-slateink hover:text-charcoal"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-beige-200 bg-white px-3 py-2 text-xs font-semibold text-charcoal">
            <input
              type="checkbox"
              checked={availableOnly}
              onChange={(e) => setAvailableOnly(e.target.checked)}
              className="h-4 w-4 rounded border-beige-300 text-terracotta focus:ring-terracotta"
            />
            <span>Available Only</span>
          </label>
        </div>
      </div>

      {error && (
        <div className="mt-6 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {error}
        </div>
      )}

      {loading ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((idx) => (
            <div key={idx} className="surface-card h-80 animate-pulse bg-beige-50" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={UtensilsCrossed}
            title="No matching dishes found"
            description="Try adjusting your search keywords, category selection, or dietary filters."
            action={
              <button type="button" onClick={resetFilters} className="btn-secondary">
                <SlidersHorizontal className="h-4 w-4" />
                Reset Filters
              </button>
            }
          />
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
