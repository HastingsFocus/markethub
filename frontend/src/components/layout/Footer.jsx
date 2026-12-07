
import { Link } from "react-router-dom";
import {
  Mail,
  MapPin,
  Phone,
  ShoppingBag,
} from "lucide-react";

const Footer = () => {
  return (
    <footer className="mt-auto w-full bg-gray-950 text-gray-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">

        {/* Footer Columns */}
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">

          {/* Brand */}
          <div>
            <Link to="/" className="inline-block">
              <h2 className="text-2xl font-extrabold text-white">
                Market<span className="text-orange-500">Hub</span>
              </h2>
            </Link>

            <p className="mt-4 max-w-xs text-sm leading-7 text-gray-400">
              Discover great products, connect with trusted sellers
              and enjoy a convenient shopping experience.
            </p>

            <p className="mt-4 text-sm font-semibold text-orange-400">
              Malawi first. Everywhere next.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-5 text-sm font-bold uppercase tracking-wider text-white">
              Quick Links
            </h3>

            <ul className="space-y-3 text-sm">
              <li><Link to="/" className="transition hover:text-orange-400">Home</Link></li>
              <li><Link to="/shop" className="transition hover:text-orange-400">Shop Products</Link></li>
              <li><Link to="/login" className="transition hover:text-orange-400">My Account</Link></li>
              <li><Link to="/register" className="transition hover:text-orange-400">Create Account</Link></li>
            </ul>
          </div>

          {/* Sellers */}
          <div>
            <h3 className="mb-5 text-sm font-bold uppercase tracking-wider text-white">
              For Sellers
            </h3>

            <ul className="space-y-3 text-sm">
              <li><Link to="/become-a-seller" className="transition hover:text-orange-400">Become a Seller</Link></li>
              <li><Link to="/seller/dashboard" className="transition hover:text-orange-400">Seller Dashboard</Link></li>
              <li><Link to="/seller/products" className="transition hover:text-orange-400">Manage Products</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-5 text-sm font-bold uppercase tracking-wider text-white">
              Contact Us
            </h3>

            <ul className="space-y-4 text-sm">
              <li className="flex items-start gap-3">
                <MapPin size={18} className="mt-0.5 shrink-0 text-orange-500" />
                <span>Malawi</span>
              </li>

              <li className="flex items-center gap-3">
                <Mail size={18} className="shrink-0 text-orange-500" />
                <a href="mailto:support@markethub.mw" className="transition hover:text-orange-400">
                  support@markethub.mw
                </a>
              </li>

              <li className="flex items-center gap-3">
                <Phone size={18} className="shrink-0 text-orange-500" />
                <span>Customer Support</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-gray-800 pt-7 sm:flex-row">
          <p className="text-center text-xs text-gray-500">
            © {new Date().getFullYear()} MarketHub. All rights reserved.
          </p>

          <div className="flex items-center gap-2 text-sm text-gray-400">
            <ShoppingBag size={17} className="text-orange-500" />
            <span>Shop smarter with MarketHub</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
