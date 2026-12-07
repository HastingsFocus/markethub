
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  ShoppingBag,
  ShieldCheck,
  Store,
  Truck,
  Heart,
  RefreshCw,
  Star,
  Package,
} from "lucide-react";

import { getProducts } from "../services/productService";

// ==========================================
// CATEGORIES
// ==========================================

const categories = [
  {
    name: "Electronics",
    icon: "💻",
    description: "Gadgets and devices",
  },
  {
    name: "Fashion",
    icon: "👕",
    description: "Style and clothing",
  },
  {
    name: "Home & Living",
    icon: "🏠",
    description: "Make yourself at home",
  },
  {
    name: "Beauty",
    icon: "✨",
    description: "Beauty and personal care",
  },
  {
    name: "Sports",
    icon: "⚽",
    description: "Sports and outdoors",
  },
  {
    name: "Accessories",
    icon: "⌚",
    description: "Everyday essentials",
  },
];

// ==========================================
// HELPERS
// ==========================================

const formatPrice = (price) => {
  return `MWK ${Number(price || 0).toLocaleString("en-US")}`;
};

const extractProducts = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.products)) return response.products;
  if (Array.isArray(response?.data?.products)) {
    return response.data.products;
  }
  if (Array.isArray(response?.data)) return response.data;

  return [];
};

// ==========================================
// PRODUCT CARD
// ==========================================

const ProductCard = ({ product }) => {
  const image = product.images?.[0]?.url;

  const hasDiscount =
    Number(product.compareAtPrice) > Number(product.price);

  return (
    <Link
      to={`/product/${product._id}`}
      className="group overflow-hidden rounded-2xl bg-white transition duration-300 hover:-translate-y-1 hover:shadow-lg"
    >
      {/* Product Image */}
      <div className="relative flex aspect-square items-center justify-center overflow-hidden bg-card p-4">
        {image ? (
          <img
            src={image}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-contain transition duration-500 group-hover:scale-105"
          />
        ) : (
          <Package size={48} className="text-muted" />
        )}

        {hasDiscount && (
          <span className="absolute left-3 top-3 rounded-full bg-lime px-3 py-1 text-[10px] font-bold uppercase text-ink">
            Sale
          </span>
        )}

        <span className="absolute right-3 top-3 rounded-full bg-white p-2 text-ink">
          <ShoppingBag size={16} />
        </span>
      </div>

      {/* Product Information */}
      <div className="p-4">
        <p className="text-[10px] font-bold uppercase tracking-widest text-muted">
          {product.category}
        </p>

        <h3 className="mt-2 line-clamp-2 min-h-10 text-sm font-bold text-ink transition group-hover:text-body">
          {product.name}
        </h3>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-sm font-extrabold text-ink">
            {formatPrice(product.price)}
          </span>

          {hasDiscount && (
            <span className="text-xs text-muted line-through">
              {formatPrice(product.compareAtPrice)}
            </span>
          )}
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-body">
            {product.condition || "New"}
          </span>

          <span className="flex items-center gap-1 text-xs font-bold text-ink">
            View product
            <ArrowUpRight size={15} />
          </span>
        </div>
      </div>
    </Link>
  );
};

// ==========================================
// PRODUCT SECTION
// ==========================================

const ProductSection = ({
  eyebrow,
  title,
  description,
  products,
  loading,
  error,
  emptyMessage,
  linkText,
}) => {
  return (
    <section className="container-main py-12 md:py-16">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-[11px] font-bold uppercase tracking-[2px] text-body">
            {eyebrow}
          </p>

          <h2 className="font-display text-4xl leading-none sm:text-5xl">
            {title}
          </h2>

          <p className="mt-3 max-w-md text-sm leading-6 text-body">
            {description}
          </p>
        </div>

        <Link
          to="/shop"
          className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-soft-black"
        >
          {linkText || "View all"}
          <ArrowUpRight size={17} />
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="animate-pulse overflow-hidden rounded-2xl bg-white"
            >
              <div className="aspect-square bg-gray-200" />
              <div className="space-y-3 p-4">
                <div className="h-3 w-1/3 rounded bg-gray-200" />
                <div className="h-4 w-3/4 rounded bg-gray-200" />
                <div className="h-4 w-1/2 rounded bg-gray-200" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl bg-white p-8 text-center">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      ) : products.length > 0 ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl bg-white px-5 py-12 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-lime">
            <ShoppingBag size={25} />
          </div>

          <h3 className="mt-5 font-display text-2xl">
            {emptyMessage}
          </h3>

          <p className="mt-2 text-sm text-body">
            Check back soon for exciting products from our sellers.
          </p>

          <Link
            to="/shop"
            className="mt-5 inline-flex rounded-full bg-ink px-6 py-3 text-xs font-bold uppercase tracking-wider text-white"
          >
            Explore marketplace
          </Link>
        </div>
      )}
    </section>
  );
};

// ==========================================
// HOME PAGE
// ==========================================

const Home = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [productError, setProductError] = useState("");

  // Fetch real products from the backend.
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setProductError("");

        const response = await getProducts({ limit: 12 });
        const availableProducts = extractProducts(response);

        setProducts(availableProducts);
      } catch (error) {
        console.error("Homepage product loading error:", error);

        setProductError(
          error.response?.data?.message ||
            "We couldn't load products right now."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Featured products: first available products.
  const featuredProducts = useMemo(() => {
    return products.slice(0, 4);
  }, [products]);

  // New arrivals: sort products by creation date.
  const newArrivals = useMemo(() => {
    return [...products]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
      )
      .slice(0, 4);
  }, [products]);

  return (
    <main className="bg-page">

      {/* =====================================
          HERO SECTION
      ====================================== */}

      <section className="container-main py-6 md:py-10">
        <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">

          {/* Main Hero */}
          <div className="relative flex min-h-[480px] flex-col justify-between overflow-hidden rounded-[28px] bg-white p-6 sm:p-10 lg:min-h-[570px]">
            <div className="relative z-10 flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-lime" />

              <span className="text-[11px] font-bold uppercase tracking-[2px] text-body">
                Malawi's marketplace
              </span>
            </div>

            <div className="relative z-10 my-10 max-w-3xl">
              <p className="mb-4 text-xs font-semibold uppercase tracking-[2px] text-muted">
                Discover something new
              </p>

              <h1 className="font-display text-6xl leading-[0.95] tracking-tight text-ink sm:text-7xl md:text-8xl xl:text-[100px]">
                YOUR
                <br />
                MARKET.
                <br />

                <span className="inline-block rounded-full bg-lime px-5 py-2">
                  YOUR WORLD.
                </span>
              </h1>

              <p className="mt-7 max-w-md text-sm leading-7 text-body">
                Discover amazing products. Shop with confidence.
                Explore different brands and connect with sellers
                across Malawi, all in one marketplace.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-4 rounded-full bg-ink py-3 pl-6 pr-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-soft-black"
                >
                  Explore Products

                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-lime text-ink">
                    <ArrowUpRight size={19} />
                  </span>
                </Link>

                <Link
                  to="/become-a-seller"
                  className="text-xs font-bold uppercase tracking-wider text-ink underline decoration-lime decoration-2 underline-offset-4 hover:text-body"
                >
                  Become a Seller
                </Link>
              </div>
            </div>

            <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-t border-gray-100 pt-5">
              <div>
                <p className="font-display text-2xl">ONE PLACE.</p>
                <p className="text-[10px] uppercase tracking-widest text-muted">
                  Endless possibilities
                </p>
              </div>

              <div className="flex items-center gap-2 rounded-full bg-lime px-4 py-2">
                <ShoppingBag size={16} />
                <span className="text-[10px] font-bold uppercase tracking-wider">
                  Shop smarter
                </span>
              </div>
            </div>

            <div className="pointer-events-none absolute -right-20 top-28 h-64 w-64 rounded-full bg-lime/30 blur-3xl sm:h-80 sm:w-80" />
          </div>

          {/* Promotional Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">

            <div className="relative flex min-h-[230px] flex-col justify-between overflow-hidden rounded-[28px] bg-ink p-6 text-white lg:min-h-0">
              <div className="relative z-10">
                <span className="rounded-full bg-lime px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-ink">
                  For everyone
                </span>

                <h2 className="mt-6 max-w-xs font-display text-4xl leading-none sm:text-5xl">
                  DISCOVER.
                  <br />
                  COMPARE.
                  <br />
                  SHOP.
                </h2>
              </div>

              <Link
                to="/shop"
                className="relative z-10 mt-8 flex items-center justify-between border-t border-white/20 pt-4 text-xs font-semibold uppercase tracking-wider"
              >
                Explore products
                <ArrowUpRight size={20} className="text-lime" />
              </Link>

              <div className="pointer-events-none absolute -bottom-12 -right-8 h-44 w-44 rounded-full border-[30px] border-lime/20" />
            </div>

            <div className="flex min-h-[230px] flex-col justify-between rounded-[28px] bg-lime p-6 text-ink lg:min-h-0">
              <div>
                <Store size={30} strokeWidth={1.5} />

                <p className="mt-5 text-[10px] font-bold uppercase tracking-[2px]">
                  Have something to sell?
                </p>

                <h2 className="mt-2 font-display text-4xl leading-none sm:text-5xl">
                  GROW YOUR
                  <br />
                  BUSINESS.
                </h2>
              </div>

              <Link
                to="/become-a-seller"
                className="mt-8 flex items-center justify-between rounded-full bg-ink px-5 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-soft-black"
              >
                Become a seller
                <ArrowUpRight size={19} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================
          BENEFITS
      ====================================== */}

      <section className="container-main pb-8">
        <div className="grid gap-3 sm:grid-cols-3">

          {[
            {
              icon: ShoppingBag,
              title: "Easy Shopping",
              description: "Discover products in one place.",
            },
            {
              icon: ShieldCheck,
              title: "Trusted Sellers",
              description: "Connect with marketplace sellers.",
            },
            {
              icon: Truck,
              title: "Convenient Shopping",
              description: "Shop from wherever you are.",
            },
          ].map((benefit) => {
            const Icon = benefit.icon;

            return (
              <div
                key={benefit.title}
                className="flex items-center gap-4 rounded-2xl bg-white p-5"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-lime">
                  <Icon size={20} />
                </div>

                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider">
                    {benefit.title}
                  </h3>

                  <p className="mt-1 text-xs text-body">
                    {benefit.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* =====================================
          CATEGORIES
      ====================================== */}

      <section className="container-main py-12 md:py-16">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-[11px] font-bold uppercase tracking-[2px] text-body">
              Find what you need
            </p>

            <h2 className="font-display text-4xl leading-none sm:text-5xl">
              SHOP BY CATEGORY.
            </h2>
          </div>

          <Link
            to="/shop"
            className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider"
          >
            View all
            <ArrowUpRight size={17} />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((category) => (
            <Link
              key={category.name}
              to={`/shop?category=${encodeURIComponent(category.name)}`}
              className="group rounded-2xl bg-white p-5 transition hover:-translate-y-1 hover:bg-lime"
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-page text-3xl transition group-hover:bg-white">
                {category.icon}
              </span>

              <h3 className="mt-5 text-sm font-bold">
                {category.name}
              </h3>

              <p className="mt-1 text-[11px] leading-5 text-body">
                {category.description}
              </p>

              <div className="mt-4 flex justify-end">
                <ArrowUpRight size={18} />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* =====================================
          FEATURED PRODUCTS
      ====================================== */}

      <ProductSection
        eyebrow="Worth checking out"
        title="FEATURED PRODUCTS."
        description="Explore a selection of products available from our marketplace sellers."
        products={featuredProducts}
        loading={loading}
        error={productError}
        emptyMessage="GREAT FINDS ARE WAITING."
        linkText="Browse products"
      />

      {/* =====================================
          NEW ARRIVALS
      ====================================== */}

      <ProductSection
        eyebrow="Fresh on the marketplace"
        title="NEW ARRIVALS."
        description="Take a look at some of the latest products added by our sellers."
        products={newArrivals}
        loading={loading}
        error={productError}
        emptyMessage="NEW PRODUCTS COMING SOON."
        linkText="Shop all"
      />

      {/* =====================================
          PROMOTIONAL BANNER
      ====================================== */}

      <section className="container-main pb-12 md:pb-16">
        <div className="relative overflow-hidden rounded-[28px] bg-ink p-7 text-white sm:p-12">
          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex rounded-full bg-lime px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-ink">
              Great deals. Great finds.
            </span>

            <h2 className="mt-6 font-display text-5xl leading-[0.95] sm:text-7xl">
              MORE TO
              <br />
              DISCOVER.
              <br />
              MORE TO
              <span className="text-lime"> LOVE.</span>
            </h2>

            <p className="mt-5 max-w-md text-sm leading-7 text-gray-400">
              Explore products, compare prices and discover
              great finds from sellers across Malawi.
            </p>

            <Link
              to="/shop"
              className="mt-7 inline-flex items-center gap-4 rounded-full bg-lime py-3 pl-6 pr-3 text-xs font-bold uppercase tracking-wider text-ink transition hover:bg-white"
            >
              Explore the marketplace

              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ink text-white">
                <ArrowUpRight size={18} />
              </span>
            </Link>
          </div>

          <div className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full border-[45px] border-lime/10 sm:h-[450px] sm:w-[450px]" />

          <div className="pointer-events-none absolute bottom-0 right-20 h-48 w-48 rounded-full bg-lime/10 blur-3xl" />
        </div>
      </section>

      {/* =====================================
          WHY MARKETHUB
      ====================================== */}

      <section className="container-main pb-16 md:pb-20">
        <div className="mb-10 text-center">
          <p className="mb-2 text-[11px] font-bold uppercase tracking-[2px] text-body">
            The MarketHub difference
          </p>

          <h2 className="font-display text-4xl leading-none sm:text-5xl">
            WHY SHOP WITH US?
          </h2>

          <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-body">
            We bring customers and sellers together through
            a convenient marketplace experience.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

          {[
            {
              icon: ShieldCheck,
              title: "Trusted Marketplace",
              description:
                "Seller applications are reviewed before seller accounts are approved.",
            },
            {
              icon: ShoppingBag,
              title: "More Choices",
              description:
                "Discover products from different sellers in one convenient place.",
            },
            {
              icon: RefreshCw,
              title: "Simple Experience",
              description:
                "Browse products and explore what the marketplace has to offer.",
            },
            {
              icon: Heart,
              title: "Made for You",
              description:
                "A marketplace designed to connect shoppers with local businesses.",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="rounded-2xl bg-white p-6 transition hover:-translate-y-1"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-lime">
                  <Icon size={22} />
                </div>

                <h3 className="mt-5 text-sm font-bold">
                  {item.title}
                </h3>

                <p className="mt-2 text-xs leading-6 text-body">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* =====================================
          BECOME A SELLER
      ====================================== */}

      <section className="container-main pb-16 md:pb-20">
        <div className="grid overflow-hidden rounded-[28px] bg-lime md:grid-cols-2">

          <div className="flex flex-col justify-center p-7 sm:p-12">
            <p className="text-[11px] font-bold uppercase tracking-[2px]">
              For entrepreneurs and businesses
            </p>

            <h2 className="mt-5 font-display text-5xl leading-[0.95] sm:text-7xl">
              YOUR BUSINESS.
              <br />
              YOUR NEXT
              <span className="text-white"> MOVE.</span>
            </h2>

            <p className="mt-5 max-w-md text-sm leading-7 text-ink/70">
              Reach more customers, showcase your products
              and grow your business by selling on MarketHub.
            </p>

            <Link
              to="/become-a-seller"
              className="mt-7 inline-flex w-fit items-center gap-4 rounded-full bg-ink py-3 pl-6 pr-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-soft-black"
            >
              Start selling today

              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-lime text-ink">
                <ArrowUpRight size={18} />
              </span>
            </Link>
          </div>

          <div className="relative flex min-h-[300px] items-center justify-center overflow-hidden bg-ink p-8 text-white">
            <div className="absolute h-64 w-64 rounded-full border-[35px] border-lime/20 sm:h-80 sm:w-80" />

            <div className="relative z-10 text-center">
              <Store size={65} className="mx-auto text-lime" strokeWidth={1.2} />

              <h3 className="mt-6 font-display text-5xl sm:text-6xl">
                SELL ON
                <br />
                MARKETHUB.
              </h3>

              <p className="mt-4 text-xs uppercase tracking-[3px] text-gray-400">
                Malawi first. Everywhere next.
              </p>
            </div>
          </div>
        </div>
      </section>

    </main>
  );
};

export default Home;
