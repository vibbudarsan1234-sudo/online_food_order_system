import { Link } from "react-router-dom";
import { Award, Clock, Flame, Leaf } from "lucide-react";

export default function AboutPage() {
  return (
    <div>
      <section className="border-b border-beige-200 bg-beige-50 py-14">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-widest text-terracotta">
              About Hearth &amp; Spice
            </p>
            <h1 className="mt-2 font-serif text-4xl font-semibold text-charcoal">
              Where slow Indian hearth cooking meets wood-fired sourdough craft.
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-slateink">
              Founded in Austin in 2021, Hearth &amp; Spice Kitchen brings together two culinary
              traditions centered around live fire and patience: charcoal-tandoor slow cooking and
              naturally leavened stone-deck baking.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slateink">
              Every spice blend is dry-roasted in small batches weekly. Our biryanis are sealed and
              steamed to order, while our pizza dough undergoes a 48-hour cold fermentation for a
              light, blistered crumb.
            </p>
            <Link to="/menu" className="btn-primary mt-6">
              Explore Our Menu
            </Link>
          </div>
          <div className="lg:col-span-6">
            <img
              src="/images/main-butter-chicken.jpg"
              alt="Slow-simmered butter chicken and garlic naan prepared in our kitchen"
              className="aspect-[4/3] w-full rounded-md border border-beige-200 object-cover"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Flame,
              title: "Live Fire Kitchen",
              desc: "Charcoal tandoors and a 850°F stone hearth running continuously during service.",
            },
            {
              icon: Leaf,
              title: "Thoughtful Sourcing",
              desc: "Locally milled flours, whole single-origin spices, and fresh market produce.",
            },
            {
              icon: Clock,
              title: "48-Hour Dough & Marinades",
              desc: "No rushed batters or jarred sauces—everything rests for full depth of flavor.",
            },
            {
              icon: Award,
              title: "Transparent Packaging",
              desc: "Vented compostable containers keep naan, crust, and fries crisp in transit.",
            },
          ].map((item) => (
            <div key={item.title} className="surface-card p-5">
              <item.icon className="h-5 w-5 text-terracotta" />
              <h2 className="mt-3 text-base font-semibold text-charcoal">{item.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slateink">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
