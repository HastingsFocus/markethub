
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search,
  ShoppingCart,
  UserRound,
  Menu,
  X,
  Store,
  ShoppingBag,
  ArrowUpRight,
} from "lucide-react";

const CART_KEY = "markethub_cart";

const getCartCount = () => {
  try {
    const cart = JSON.parse(localStorage.getItem(CART_KEY) || "[]");

    if (!Array.isArray(cart)) return 0;

    return cart.reduce(
      (total, item) => total + (Number(item.quantity) || 0),
      0
    );
  } catch {
    return 0;
  }
};

const CartIcon = ({ count, mobile = false }) => (
  <span className="relative inline-flex">
    <ShoppingCart
      size={mobile ? 23 : 22}
      className="transition group-hover:text-lime"
    />

    {count > 0 && (
      <span className="absolute -right-3 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-lime px-1 text-[10px] font-black leading-none text-ink">
        {count > 99 ? "99+" : count}
      </span>
    )}
  </span>
);

const Navbar = () => {
  const [search, setSearch] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cartCount, setCartCount] = useState(getCartCount);

  const navigate = useNavigate();

  useEffect(() => {
    const syncCartCount = () => {
      setCartCount(getCartCount());
    };

    syncCartCount();

    window.addEventListener("markethub-cart-updated", syncCartCount);
    window.addEventListener("storage", syncCartCount);

    return () => {
      window.removeEventListener("markethub-cart-updated", syncCartCount);
      window.removeEventListener("storage", syncCartCount);
    };
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();

    const searchTerm = search.trim();

    if (searchTerm) {
      navigate(`/shop?search=${encodeURIComponent(searchTerm)}`);
      setMobileMenuOpen(false);
    }
  };

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-white">
      <nav className="w-full">
        {/* Main Navbar */}
        <div className="border-b border-gray-100">
          <div className="container-main flex min-h-[76px] items-center justify-between gap-5">
            {/* Logo */}
            <Link
              to="/"
              onClick={closeMobileMenu}
              className="flex shrink-0 items-center gap-2"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-lime text-ink">
                <ShoppingBag size={21} strokeWidth={2.5} />
              </span>

              <span className="text-2xl font-extrabold tracking-tight text-ink">
                Market<span className="bg-ink px-1 text-lime">Hub</span>
              </span>
            </Link>

            {/* Desktop Search */}
            <form
              onSubmit={handleSearch}
              className="hidden max-w-2xl flex-1 md:flex"
            >
              <div className="flex w-full overflow-hidden rounded-full border border-gray-200 bg-page transition focus-within:border-ink focus-within:ring-2 focus-within:ring-lime/50">
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search for products, brands and more..."
                  className="w-full min-w-0 bg-transparent px-5 py-3 text-sm text-ink outline-none placeholder:text-muted"
                />

                <button
                  type="submit"
                  className="flex shrink-0 items-center justify-center gap-2 bg-lime px-6 text-sm font-bold text-ink transition hover:bg-ink hover:text-lime"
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
                className="group flex items-center gap-2 text-sm font-semibold text-ink transition hover:text-body"
              >
                <UserRound
                  size={21}
                  className="transition group-hover:text-lime"
                />
                Account
              </Link>

              <Link
                to="/cart"
                aria-label={`Shopping cart, ${cartCount} items`}
                className="group flex items-center gap-2 text-sm font-semibold text-ink transition hover:text-body"
              >
                <CartIcon count={cartCount} />
                Cart
              </Link>
            </div>

            {/* Mobile Actions */}
            <div className="flex items-center gap-4 md:hidden">
              <Link
                to="/cart"
                onClick={closeMobileMenu}
                aria-label={`Shopping cart, ${cartCount} items`}
                className="text-ink transition hover:text-body"
              >
                <CartIcon count={cartCount} mobile />
              </Link>

              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                aria-expanded={mobileMenuOpen}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-page text-ink transition hover:bg-lime"
              >
                {mobileMenuOpen ? <X size={23} /> : <Menu size={23} />}
              </button>
            </div>
          </div>
        </div>

        {/* Desktop Secondary Navigation */}
        <div className="hidden border-b border-gray-100 md:block">
          <div className="container-main flex h-12 items-center justify-between">
            <div className="flex h-full items-center gap-8 text-xs font-bold uppercase tracking-wider text-ink">
              <Link
                to="/"
                className="flex h-full items-center border-b-2 border-transparent transition hover:border-lime"
              >
                Home
              </Link>

              <Link
                to="/shop"
                className="flex h-full items-center border-b-2 border-transparent transition hover:border-lime"
              >
                Shop All
              </Link>

              <Link
                to="/become-a-seller"
                className="flex h-full items-center gap-2 border-b-2 border-transparent transition hover:border-lime"
              >
                <Store size={16} />
                Sell on MarketHub
                <ArrowUpRight size={13} />
              </Link>
            </div>

            <span className="text-[11px] font-semibold uppercase tracking-widest text-muted">
              Your marketplace. Your possibilities.
            </span>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="border-b border-gray-200 bg-white p-5 shadow-lg md:hidden">
            {/* Mobile Search */}
            <form onSubmit={handleSearch} className="mb-6">
              <div className="flex overflow-hidden rounded-full border border-gray-200 bg-page focus-within:border-ink">
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search products..."
                  className="min-w-0 flex-1 bg-transparent px-4 py-3 text-sm outline-none placeholder:text-muted"
                />

                <button
                  type="submit"
                  aria-label="Search products"
                  className="flex items-center justify-center bg-lime px-5 text-ink transition hover:bg-ink hover:text-lime"
                >
                  <Search size={19} />
                </button>
              </div>
            </form>

            {/* Mobile Navigation Links */}
            <div className="flex flex-col gap-1">
              <Link
                to="/"
                onClick={closeMobileMenu}
                className="rounded-xl px-4 py-3 text-sm font-semibold text-ink transition hover:bg-page"
              >
                Home
              </Link>

              <Link
                to="/shop"
                onClick={closeMobileMenu}
                className="rounded-xl px-4 py-3 text-sm font-semibold text-ink transition hover:bg-page"
              >
                Shop All Products
              </Link>

              <Link
                to="/login"
                onClick={closeMobileMenu}
                className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-ink transition hover:bg-page"
              >
                <UserRound size={18} />
                My Account
              </Link>

              <Link
                to="/become-a-seller"
                onClick={closeMobileMenu}
                className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-ink transition hover:bg-page"
              >
                <Store size={18} />
                Sell on MarketHub
              </Link>
            </div>

            {/* Mobile Branding */}
            <div className="mt-5 rounded-xl bg-ink p-4">
              <p className="text-xs font-bold uppercase tracking-widest text-lime">
                MarketHub
              </p>
              <p className="mt-1 text-sm text-white">
                Discover. Shop. Connect.
              </p>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
};

export default Navbar;
