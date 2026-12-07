
import { Link } from "react-router-dom";
import {
  Mail,
  MapPin,
  Phone,
  ShoppingBag,
  ArrowUpRight,
} from "lucide-react";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-auto w-full bg-ink text-white">
      <div className="container-main py-14">

        {/* Main Footer */}
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-4">

          {/* Brand */}
          <div>
            <Link to="/" className="inline-flex items-center gap-2">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-lime text-ink">
                <ShoppingBag size={21} strokeWidth={2.5} />
              </span>

              <span className="text-2xl font-extrabold tracking-tight">
                Market<span className="text-lime">Hub</span>
              </span>
            </Link>

            <p className="mt-5 max-w-xs text-sm leading-7 text-gray-400">
              Discover great products, connect with trusted sellers
              and enjoy a convenient shopping experience.
            </p>

            <p className="mt-5 inline-flex rounded-full bg-lime px-4 py-2 text-xs font-bold uppercase tracking-wider text-ink">
              Malawi first. Everywhere next.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-6 text-xs font-bold uppercase tracking-[0.2em] text-lime">
              Explore MarketHub
            </h3>

            <ul className="space-y-4 text-sm text-gray-400">
              <li>
                <Link to="/" className="transition hover:text-lime">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/shop" className="transition hover:text-lime">
                  Shop Products
                </Link>
              </li>
              <li>
                <Link to="/login" className="transition hover:text-lime">
                  My Account
                </Link>
              </li>
              <li>
                <Link to="/register" className="transition hover:text-lime">
                  Create Account
                </Link>
              </li>
            </ul>
          </div>

          {/* Sellers */}
          <div>
            <h3 className="mb-6 text-xs font-bold uppercase tracking-[0.2em] text-lime">
              Sell on MarketHub
            </h3>

            <ul className="space-y-4 text-sm text-gray-400">
              <li>
                <Link
                  to="/become-a-seller"
                  className="inline-flex items-center gap-2 transition hover:text-lime"
                >
                  Become a Seller
                  <ArrowUpRight size={14} />
                </Link>
              </li>
              <li>
                <Link
                  to="/seller/dashboard"
                  className="transition hover:text-lime"
                >
                  Seller Dashboard
                </Link>
              </li>
              <li>
                <Link
                  to="/seller/products"
                  className="transition hover:text-lime"
                >
                  Manage Products
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-6 text-xs font-bold uppercase tracking-[0.2em] text-lime">
              Get in Touch
            </h3>

            <ul className="space-y-5 text-sm text-gray-400">
              <li className="flex items-start gap-3">
                <MapPin
                  size={18}
                  className="mt-0.5 shrink-0 text-lime"
                />
                <span>Malawi</span>
              </li>

              <li className="flex items-center gap-3">
                <Mail size={18} className="shrink-0 text-lime" />
                <a
                  href="mailto:support@markethub.mw"
                  className="transition hover:text-lime"
                >
                  support@markethub.mw
                </a>
              </li>

              <li className="flex items-center gap-3">
                <Phone size={18} className="shrink-0 text-lime" />
                <span>Customer Support</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="mt-14 border-t border-white/10 pt-7">
          <div className="flex flex-col items-center justify-between gap-5 sm:flex-row">

            <p className="text-center text-xs text-gray-500">
              © {currentYear} MarketHub. All rights reserved.
            </p>

            <div className="flex items-center gap-2 text-sm font-medium text-gray-400">
              <ShoppingBag size={17} className="text-lime" />
              <span>
                Discover. <span className="text-white">Shop.</span>{" "}
                <span className="text-lime">Connect.</span>
              </span>
            </div>
          </div>
        </div>

      </div>
    </footer>
  );
};

export default Footer;
