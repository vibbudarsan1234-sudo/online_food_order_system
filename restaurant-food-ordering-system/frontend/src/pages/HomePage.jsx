import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Clock, Flame, MapPin, Phone, Utensils } from "lucide-react";
import { fetchCategories, fetchProducts, fetchRestaurantSettings } from "../api/menu";
import ProductCard from "../components/menu/ProductCard";
import { formatCurrency } from "../utils/format";

export default function HomePage() {
  const [categories, setCategories] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetchCategories(),
      fetchProducts({ featuredOnly: true }),
      fetchRestaurantSettings(),
    ])
      .then(([cats, prods, siteSettings]) => {
        if (cancelled) return;
        setCategories(cats);
        setFeatured(prods.slice(0, 6));
        setSettings(siteSettings);
      })
      .catch(() => {
        if (!cancelled) {
          setError("Unable to load featured dishes right now.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div>
      {/* Hero Introduction */}
      <section className="border-b border-beige-200 bg-beige-50">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-16">
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-widest text-terracotta">
              Wood-Fired &amp; Slow-Simmered Kitchen · Austin, TX
            </p>
            <h1 className="mt-3 font-serif text-4xl font-semibold leading-tight text-charcoal sm:text-5xl">
              Crafted over live embers, delivered warm to your table.
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-slateink">
              At Hearth &amp; Spice Kitchen, every dish begins with whole toasted spices, 48-hour
              fermented sourdough, and seasonal local produce. Browse our full menu and customize
              your meal for doorstep delivery.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link to="/menu" className="btn-primary px-6 py-3">
                View Menu
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/about" className="btn-secondary px-5 py-3">
                Our Story
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-3 gap-4 border-t border-beige-200 pt-6 text-sm">
              <div>
                <p className="font-semibold text-charcoal">
                  {settings ? `${settings.estimated_delivery_minutes} mins` : "35 mins"}
                </p>
                <p className="text-xs text-slateink">Avg. Delivery</p>
              </div>
              <div>
                <p className="font-semibold text-charcoal">
                  {settings
                    ? `Free over ${formatCurrency(settings.free_delivery_threshold)}`
                    : "Free over $40"}
                </p>
                <p className="text-xs text-slateink">Direct Kitchen Delivery</p>
              </div>
              <div>
                <p className="font-semibold text-charcoal">Open Daily</p>
                <p className="text-xs text-slateink">11:00 AM – 10:00 PM</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-md border border-beige-200 bg-white p-2">
              <img
                src="/images/hero-spread.jpg"
                alt="Wood-fired Margherita pizza, saffron biryani, and garlic naan from Hearth & Spice Kitchen"
                className="aspect-[16/10] w-full rounded object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Category Navigation */}
      <section className="border-b border-beige-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-charcoal">
                Browse by Category
              </h2>
              <p className="mt-1 text-sm text-slateink">
                Jump directly to starters, main courses, biryanis, stone-baked pizza, burgers,
                desserts, or drinks.
              </p>
            </div>
            <Link
              to="/menu"
              className="text-sm font-semibold text-terracotta hover:text-terracotta-hover"
            >
              See all dishes &rarr;
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/menu?category=${cat.slug}`}
                className="surface-card flex flex-col justify-between p-4 transition-colors hover:border-terracotta hover:bg-beige-50"
              >
                <span className="text-sm font-semibold text-charcoal">{cat.name}</span>
                <span className="mt-2 text-xs text-terracotta">Explore &rarr;</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Popular & Recommended Dishes */}
      <section className="bg-white py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-terracotta">
                Kitchen Favorites
              </p>
              <h2 className="mt-1 font-serif text-3xl font-semibold text-charcoal">
                Popular &amp; Recommended
              </h2>
            </div>
            <Link to="/menu" className="btn-secondary">
              Explore Full Menu
            </Link>
          </div>

          {error && (
            <div className="mt-6 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800">
              {error}
            </div>
          )}

          {loading ? (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div key={n} className="surface-card h-80 animate-pulse bg-beige-50" />
              ))}
            </div>
          ) : (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Restaurant Info & Hours */}
      <section className="border-t border-beige-200 bg-beige-50 py-14">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-widest text-terracotta">
              Our Kitchen Philosophy
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-charcoal">
              Small-batch preparation, zero shortcuts.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slateink">
              Our chefs grind whole spices each morning, slow-simmer lentil and tomato bases for
              hours, and ferment pizza dough for two full days before firing it on our stone deck.
              Every delivery order is packed in vented, heat-retaining boxes so food arrives crisp
              and aromatic.
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="surface-card p-4">
                <Flame className="h-5 w-5 text-terracotta" />
                <h3 className="mt-2 text-sm font-semibold text-charcoal">
                  Wood-Fired &amp; Tandoor
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slateink">
                  Authentic charcoal tandoor skewers paired with blistered stone-oven sourdough.
                </p>
              </div>
              <div className="surface-card p-4">
                <Utensils className="h-5 w-5 text-terracotta" />
                <h3 className="mt-2 text-sm font-semibold text-charcoal">
                  Made-to-Order Customization
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slateink">
                  Select your preferred spice level, accompaniments, and dietary notes on any item.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="surface-card p-6">
              <h3 className="font-serif text-xl font-semibold text-charcoal">
                Visit or Contact Us
              </h3>
              <dl className="mt-5 space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" />
                  <div>
                    <dt className="font-semibold text-charcoal">Address</dt>
                    <dd className="text-slateink">
                      742 South Congress Ave, Austin, TX 78704
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" />
                  <div>
                    <dt className="font-semibold text-charcoal">Business Hours</dt>
                    <dd className="text-slateink">
                      Monday – Thursday: 11:00 AM – 10:00 PM
                      <br />
                      Friday – Sunday: 11:00 AM – 11:00 PM
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" />
                  <div>
                    <dt className="font-semibold text-charcoal">Direct Kitchen Line</dt>
                    <dd className="text-slateink">+1 (512) 555-0190</dd>
                  </div>
                </div>
              </dl>
              <Link to="/contact" className="btn-secondary mt-6 w-full justify-center">
                Contact &amp; Catering Details
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
