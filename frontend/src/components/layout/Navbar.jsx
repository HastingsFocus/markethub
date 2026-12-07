
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search,
  ShoppingCart,
  UserRound,
  Menu,
  X,
  Store,
} from "lucide-react";

const Navbar = () => {
  const [search, setSearch] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();

    if (search.trim()) {
      navigate(`/shop?search=${encodeURIComponent(search.trim())}`);
      setMobileMenuOpen(false);
    }
  };

  return (
    <nav className="w-full bg-white shadow-sm">
      {/* Main Navbar */}
      <div className="border-b border-gray-100">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">

          {/* Logo */}
          <Link to="/" className="shrink-0">
            <span className="text-2xl font-extrabold tracking-tight text-gray-900">
              Market<span className="text-orange-500">Hub</span>
            </span>
          </Link>

          {/* Desktop Search */}
          <form
            onSubmit={handleSearch}
            className="hidden max-w-2xl flex-1 md:flex"
          >
            <div className="flex w-full overflow-hidden rounded-lg border border-gray-200 bg-gray-50 focus-within:border-orange-500 focus-within:ring-2 focus-within:ring-orange-100">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search for products..."
                className="w-full bg-transparent px-4 py-3 text-sm outline-none"
              />

              <button
                type="submit"
                className="flex items-center justify-center gap-2 bg-orange-500 px-6 text-sm font-semibold text-white transition hover:bg-orange-600"
              >
                <Search size={18} />
                Search
              </button>
            </div>
          </form>

          {/* Desktop Actions */}
          <div className="hidden shrink-0 items-center gap-6 md:flex">
            <Link
              to="/login"
              className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-orange-500"
            >
              <UserRound size={20} />
              Account
            </Link>

            <Link
              to="/cart"
              className="relative flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-orange-500"
            >
              <ShoppingCart size={21} />
              Cart
            </Link>
          </div>

          {/* Mobile Actions */}
          <div className="flex items-center gap-4 md:hidden">
            <Link to="/cart" aria-label="Shopping cart">
              <ShoppingCart size={22} />
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X size={25} /> : <Menu size={25} />}
            </button>
          </div>
        </div>
      </div>

      {/* Desktop Secondary Navigation */}
      <div className="hidden md:block">
        <div className="mx-auto flex h-12 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-8 text-sm font-medium">
            <Link to="/" className="hover:text-orange-500">
              Home
            </Link>

            <Link to="/shop" className="hover:text-orange-500">
              Shop All
            </Link>

            <Link to="/become-a-seller" className="flex items-center gap-2 hover:text-orange-500">
              <Store size={17} />
              Sell on MarketHub
            </Link>
          </div>

          <span className="text-xs font-medium text-gray-500">
            Your marketplace. Your possibilities.
          </span>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="border-t border-gray-100 bg-white p-4 md:hidden">
          <form onSubmit={handleSearch} className="mb-5 flex">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className="min-w-0 flex-1 rounded-l-lg border border-gray-300 px-3 py-3 text-sm outline-none focus:border-orange-500"
            />

            <button
              type="submit"
              className="rounded-r-lg bg-orange-500 px-4 text-white"
            >
              <Search size={19} />
            </button>
          </form>

          <div className="flex flex-col gap-4 text-sm font-medium">
            <Link to="/" onClick={() => setMobileMenuOpen(false)}>
              Home
            </Link>

            <Link to="/shop" onClick={() => setMobileMenuOpen(false)}>
              Shop All
            </Link>

            <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
              My Account
            </Link>

            <Link to="/become-a-seller" onClick={() => setMobileMenuOpen(false)}>
              Sell on MarketHub
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
