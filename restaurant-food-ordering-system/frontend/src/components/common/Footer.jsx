import { Link } from "react-router-dom";
import { Clock, Mail, MapPin, Phone } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-beige-200 bg-charcoal text-beige-100">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-1">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-terracotta text-xs font-bold text-white">
                H&amp;S
              </span>
              <span className="font-serif text-lg font-semibold text-white">
                Hearth &amp; Spice Kitchen
              </span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-stone-300">
              Wood-fired sourdough pizzas, slow-cooked biryanis, and hearth-roasted classics
              prepared fresh to order every day.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-400">
              Explore
            </h4>
            <ul className="mt-3 space-y-2 text-sm text-stone-300">
              <li>
                <Link to="/menu" className="hover:text-white">
                  Full Menu
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white">
                  Our Kitchen Story
                </Link>
              </li>
              <li>
                <Link to="/my-orders" className="hover:text-white">
                  Track My Order
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white">
                  Contact &amp; Catering
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-400">
              Hours &amp; Location
            </h4>
            <ul className="mt-3 space-y-2.5 text-sm text-stone-300">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" />
                <span>742 South Congress Ave, Austin, TX 78704</span>
              </li>
              <li className="flex items-start gap-2">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" />
                <span>
                  Mon–Thu: 11:00 AM – 10:00 PM
                  <br />
                  Fri–Sun: 11:00 AM – 11:00 PM
                </span>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-400">
              Get in Touch
            </h4>
            <ul className="mt-3 space-y-2.5 text-sm text-stone-300">
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-terracotta" />
                <span>+1 (512) 555-0190</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-terracotta" />
                <span>hello@hearthandspice.com</span>
              </li>
              <li className="pt-2">
                <Link
                  to="/admin/login"
                  className="inline-block text-xs font-medium text-stone-400 underline underline-offset-4 hover:text-white"
                >
                  Restaurant Staff &amp; Admin Portal
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-stone-700 pt-6 text-xs text-stone-400 sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} Hearth &amp; Spice Kitchen. All rights reserved.</p>
          <p>Fresh ingredients, transparent pricing, direct kitchen delivery.</p>
        </div>
      </div>
    </footer>
  );
}
