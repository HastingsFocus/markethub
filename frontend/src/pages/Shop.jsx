
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowDownUp,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Filter,
  Heart,
  LayoutGrid,
  List,
  LoaderCircle,
  Package,
  Search,
  SlidersHorizontal,
  X,
  RotateCcw,
  ShoppingBag,
  Sparkles,
} from "lucide-react";

import { getProducts } from "../services/productService";

const categories = [
  { name: "Electronics", icon: "💻" },
  { name: "Fashion", icon: "👕" },
  { name: "Home & Living", icon: "🏠" },
  { name: "Beauty", icon: "✨" },
  { name: "Sports", icon: "⚽" },
  { name: "Accessories", icon: "⌚" },
];

const conditions = ["new", "used", "refurbished"];

const sortOptions = [
  { label: "Newest arrivals", value: "newest" },
  { label: "Price: Low to High", value: "price-low" },
  { label: "Price: High to Low", value: "price-high" },
  { label: "Name: A to Z", value: "name" },
];

const PRODUCTS_PER_PAGE = 12;

const formatPrice = (price) =>
  `MWK ${Number(price || 0).toLocaleString("en-US")}`;

const extractProducts = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.products)) return response.products;
  if (Array.isArray(response?.data?.products)) return response.data.products;
  if (Array.isArray(response?.data)) return response.data;
  return [];
};

const ProductCard = ({ product }) => {
  const image = product.images?.[0]?.url;
  const hasDiscount =
    product.compareAtPrice && product.compareAtPrice > product.price;

  const discount = hasDiscount
    ? Math.round(
        ((product.compareAtPrice - product.price) /
          product.compareAtPrice) *
          100
      )
    : 0;

  return (
    <article className="group min-w-0">
      <Link
        to={`/product/${product._id}`}
        className="relative block overflow-hidden rounded-[20px] bg-white"
      >
        <div className="relative aspect-[4/4.4] overflow-hidden bg-[#F1F1EF]">
          {image ? (
            <img
              src={image}
              alt={product.name}
              loading="lazy"
              className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-gray-400">
              <Package size={48} strokeWidth={1} />
            </div>
          )}

          {hasDiscount && (
            <span className="absolute left-3 top-3 rounded-full bg-lime px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-ink">
              -{discount}% OFF
            </span>
          )}

          {product.stock <= 0 && (
            <span className="absolute inset-0 flex items-center justify-center bg-black/45 text-xs font-bold uppercase tracking-widest text-white">
              Out of stock
            </span>
          )}

          <span className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-white text-ink shadow-sm transition group-hover:bg-lime">
            <ArrowRight size={18} />
          </span>
        </div>
      </Link>

      <div className="px-1 pt-4">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-[10px] font-bold uppercase tracking-[1.5px] text-body">
            {product.category || "Marketplace"}
          </p>

          {product.condition && (
            <span className="shrink-0 rounded-full bg-white px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-body">
              {product.condition}
            </span>
          )}
        </div>

        <Link to={`/product/${product._id}`}>
          <h3 className="mt-2 line-clamp-2 min-h-10 text-sm font-bold leading-5 text-ink transition group-hover:text-gray-500">
            {product.name}
          </h3>
        </Link>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-sm font-black text-ink">
            {formatPrice(product.price)}
          </span>

          {hasDiscount && (
            <span className="text-xs text-muted line-through">
              {formatPrice(product.compareAtPrice)}
            </span>
          )}
        </div>

        <p className="mt-2 text-[10px] text-body">
          {product.stock > 0
            ? `${product.stock} available`
            : "Currently unavailable"}
        </p>
      </div>
    </article>
  );
};

const ProductSkeleton = () => (
  <div className="animate-pulse">
    <div className="aspect-[4/4.4] rounded-[20px] bg-gray-200" />
    <div className="mt-4 h-3 w-1/3 rounded bg-gray-200" />
    <div className="mt-3 h-4 w-4/5 rounded bg-gray-200" />
    <div className="mt-3 h-4 w-1/2 rounded bg-gray-200" />
  </div>
);

const FilterSection = ({ title, children }) => (
  <div className="border-b border-gray-100 py-6 last:border-0">
    <h3 className="mb-4 text-xs font-black uppercase tracking-[1.5px]">
      {title}
    </h3>
    {children}
  </div>
);

const Shop = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(
    searchParams.get("category") || "All"
  );
  const [selectedConditions, setSelectedConditions] = useState([]);
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [gridView, setGridView] = useState(true);

  useEffect(() => {
    const categoryFromUrl = searchParams.get("category") || "All";
    setCategory(categoryFromUrl);
  }, [searchParams]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getProducts();
        setProducts(extractProducts(response));
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "We couldn't load the products. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const updateCategory = (value) => {
    setCategory(value);
    setPage(1);

    const nextParams = new URLSearchParams(searchParams);

    if (value === "All") {
      nextParams.delete("category");
    } else {
      nextParams.set("category", value);
    }

    setSearchParams(nextParams);
  };

  const toggleCondition = (value) => {
    setSelectedConditions((current) =>
      current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value]
    );

    setPage(1);
  };

  const clearFilters = () => {
    setSearch("");
    setSelectedConditions([]);
    setMaxPrice("");
    setSort("newest");
    setPage(1);
    updateCategory("All");
  };

  const filteredProducts = useMemo(() => {
    let result = [...products];

    const searchTerm = search.trim().toLowerCase();

    if (searchTerm) {
      result = result.filter((product) => {
        const searchableText = [
          product.name,
          product.description,
          product.category,
          product.brand,
          product.sku,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        return searchableText.includes(searchTerm);
      });
    }

    if (category !== "All") {
      result = result.filter(
        (product) =>
          product.category?.toLowerCase() === category.toLowerCase()
      );
    }

    if (selectedConditions.length > 0) {
      result = result.filter((product) =>
        selectedConditions.includes(product.condition)
      );
    }

    if (maxPrice !== "") {
      result = result.filter(
        (product) => Number(product.price) <= Number(maxPrice)
      );
    }

    switch (sort) {
      case "price-low":
        result.sort((a, b) => a.price - b.price);
        break;

      case "price-high":
        result.sort((a, b) => b.price - a.price);
        break;

      case "name":
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;

      case "newest":
      default:
        result.sort(
          (a, b) =>
            new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
        );
        break;
    }

    return result;
  }, [products, search, category, selectedConditions, maxPrice, sort]);

  const totalPages = Math.ceil(
    filteredProducts.length / PRODUCTS_PER_PAGE
  );

  const displayedProducts = filteredProducts.slice(
    (page - 1) * PRODUCTS_PER_PAGE,
    page * PRODUCTS_PER_PAGE
  );

  const activeFiltersCount =
    (category !== "All" ? 1 : 0) +
    selectedConditions.length +
    (maxPrice !== "" ? 1 : 0);

  const FilterContent = () => (
    <>
      <FilterSection title="Categories">
        <div className="space-y-1">
          <button
            onClick={() => updateCategory("All")}
            className={`flex w-full items-center justify-between rounded-xl px-3 py-3 text-left text-sm transition ${
              category === "All"
                ? "bg-lime font-bold text-ink"
                : "text-body hover:bg-page"
            }`}
          >
            All products
            {category === "All" && <Check size={16} />}
          </button>

          {categories.map((item) => (
            <button
              key={item.name}
              onClick={() => updateCategory(item.name)}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-3 text-left text-sm transition ${
                category === item.name
                  ? "bg-lime font-bold text-ink"
                  : "text-body hover:bg-page"
              }`}
            >
              <span className="flex items-center gap-3">
                <span>{item.icon}</span>
                {item.name}
              </span>

              {category === item.name && <Check size={16} />}
            </button>
          ))}
        </div>
      </FilterSection>

      <FilterSection title="Product condition">
        <div className="space-y-4">
          {conditions.map((condition) => (
            <label
              key={condition}
              className="flex cursor-pointer items-center gap-3 text-sm capitalize text-body"
            >
              <input
                type="checkbox"
                checked={selectedConditions.includes(condition)}
                onChange={() => toggleCondition(condition)}
                className="h-4 w-4 accent-black"
              />
              {condition}
            </label>
          ))}
        </div>
      </FilterSection>

      <FilterSection title="Maximum price">
        <p className="mb-3 text-xs leading-5 text-body">
          Show products up to your preferred budget.
        </p>

        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-body">
            MWK
          </span>

          <input
            type="number"
            min="0"
            value={maxPrice}
            onChange={(e) => {
              setMaxPrice(e.target.value);
              setPage(1);
            }}
            placeholder="Enter maximum price"
            className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-14 pr-3 text-sm outline-none transition focus:border-ink"
          />
        </div>

        {maxPrice && (
          <button
            onClick={() => setMaxPrice("")}
            className="mt-3 text-xs font-bold text-body underline"
          >
            Clear price
          </button>
        )}
      </FilterSection>

      <button
        onClick={clearFilters}
        className="flex w-full items-center justify-center gap-2 rounded-full border border-gray-200 py-3 text-xs font-bold uppercase tracking-wider transition hover:border-ink hover:bg-ink hover:text-white"
      >
        <RotateCcw size={14} />
        Reset all filters
      </button>
    </>
  );

  return (
    <div className="min-h-screen bg-page">
      {/* SHOP HERO */}
      <section className="container-main pt-7 md:pt-10">
        <div className="relative overflow-hidden rounded-[28px] bg-ink px-6 py-10 text-white sm:px-10 md:py-14">
          <div className="relative z-10 max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2">
              <Sparkles size={14} className="text-lime" />
              <span className="text-[10px] font-bold uppercase tracking-[2px]">
                Explore the marketplace
              </span>
            </div>

            <h1 className="font-display text-5xl leading-[0.95] sm:text-6xl md:text-7xl">
              FIND YOUR
              <br />
              NEXT <span className="text-lime">FAVOURITE.</span>
            </h1>

            <p className="mt-5 max-w-lg text-sm leading-7 text-white/60">
              From everyday essentials to exciting new finds, explore
              products from sellers across MarketHub.
            </p>
          </div>

          <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full border-[45px] border-lime/10 sm:-right-10 sm:h-[450px] sm:w-[450px]" />
          <div className="pointer-events-none absolute -bottom-28 right-32 h-64 w-64 rounded-full bg-lime/10 blur-3xl" />

          <div className="relative z-10 mt-9 flex flex-wrap gap-3">
            <div className="rounded-full bg-lime px-4 py-2 text-[10px] font-black uppercase tracking-wider text-ink">
              Discover
            </div>
            <div className="rounded-full border border-white/20 px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-white/70">
              Compare
            </div>
            <div className="rounded-full border border-white/20 px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-white/70">
              Shop
            </div>
          </div>
        </div>
      </section>

      {/* MAIN SHOP CONTENT */}
      <section className="container-main py-10 md:py-14">
        {/* Heading */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="mb-2 text-[10px] font-bold uppercase tracking-[2px] text-body">
              Your next great find is here
            </p>

            <h2 className="font-display text-4xl leading-none sm:text-5xl">
              SHOP ALL PRODUCTS.
            </h2>

            <p className="mt-3 text-sm text-body">
              Explore the full MarketHub collection.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-full bg-white px-4 py-2.5">
            <ShoppingBag size={15} />
            <span className="text-xs font-bold">
              {loading ? "..." : `${filteredProducts.length} products`}
            </span>
          </div>
        </div>

        {/* Search Bar */}
        <div className="mb-6 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={19}
              className="absolute left-5 top-1/2 -translate-y-1/2 text-muted"
            />

            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search products, brands and more..."
              className="h-14 w-full rounded-full border border-transparent bg-white pl-14 pr-5 text-sm outline-none transition placeholder:text-muted focus:border-ink"
            />

            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-5 top-1/2 -translate-y-1/2 text-muted hover:text-ink"
              >
                <X size={17} />
              </button>
            )}
          </div>

          <button
            onClick={() => setMobileFiltersOpen(true)}
            className="flex h-14 items-center justify-center gap-3 rounded-full bg-white px-6 text-xs font-bold uppercase tracking-wider transition hover:bg-lime lg:hidden"
          >
            <SlidersHorizontal size={17} />
            Filters
            {activeFiltersCount > 0 && (
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-ink text-[10px] text-white">
                {activeFiltersCount}
              </span>
            )}
          </button>
        </div>

        {/* Category Quick Links */}
        <div className="mb-8 flex gap-2 overflow-x-auto pb-2">
          <button
            onClick={() => updateCategory("All")}
            className={`shrink-0 rounded-full px-5 py-3 text-[11px] font-bold uppercase tracking-wider transition ${
              category === "All"
                ? "bg-lime text-ink"
                : "bg-white text-body hover:bg-gray-100"
            }`}
          >
            All products
          </button>

          {categories.map((item) => (
            <button
              key={item.name}
              onClick={() => updateCategory(item.name)}
              className={`flex shrink-0 items-center gap-2 rounded-full px-5 py-3 text-[11px] font-bold uppercase tracking-wider transition ${
                category === item.name
                  ? "bg-lime text-ink"
                  : "bg-white text-body hover:bg-gray-100"
              }`}
            >
              <span>{item.icon}</span>
              {item.name}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between gap-4 border-b border-gray-200 pb-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider">
              {category === "All" ? "All products" : category}
            </p>
            <p className="mt-1 text-xs text-body">
              {loading
                ? "Finding products..."
                : `${filteredProducts.length} items found`}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-1 rounded-full bg-white p-1 sm:flex">
              <button
                onClick={() => setGridView(true)}
                title="Grid view"
                className={`rounded-full p-2 ${
                  gridView ? "bg-lime text-ink" : "text-body"
                }`}
              >
                <LayoutGrid size={16} />
              </button>

              <button
                onClick={() => setGridView(false)}
                title="List view"
                className={`rounded-full p-2 ${
                  !gridView ? "bg-lime text-ink" : "text-body"
                }`}
              >
                <List size={16} />
              </button>
            </div>

            <div className="relative">
              <ArrowDownUp
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-body"
              />

              <select
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
                className="h-10 max-w-[170px] appearance-none rounded-full border-0 bg-white pl-9 pr-8 text-[11px] font-bold outline-none"
              >
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>

              <ChevronDown
                size={13}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-body"
              />
            </div>
          </div>
        </div>

        {/* Products + Desktop Filters */}
        <div className="grid gap-8 pt-8 lg:grid-cols-[245px_1fr]">
          {/* DESKTOP FILTER SIDEBAR */}
          <aside className="hidden self-start rounded-[22px] bg-white p-5 lg:sticky lg:top-28 lg:block">
            <div className="flex items-center justify-between border-b border-gray-100 pb-5">
              <div className="flex items-center gap-2">
                <Filter size={17} />
                <h3 className="text-xs font-black uppercase tracking-[1.5px]">
                  Filters
                </h3>
              </div>

              {activeFiltersCount > 0 && (
                <span className="rounded-full bg-lime px-2.5 py-1 text-[10px] font-black">
                  {activeFiltersCount}
                </span>
              )}
            </div>

            <FilterContent />
          </aside>

          {/* PRODUCT GRID */}
          <div className="min-w-0">
            {loading ? (
              <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 xl:grid-cols-4">
                {Array.from({ length: 8 }).map((_, index) => (
                  <ProductSkeleton key={index} />
                ))}
              </div>
            ) : error ? (
              <div className="rounded-[24px] bg-white px-6 py-16 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-500">
                  <Package size={28} />
                </div>

                <h3 className="mt-5 font-display text-3xl">
                  SOMETHING WENT WRONG.
                </h3>

                <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-body">
                  {error}
                </p>

                <button
                  onClick={() => window.location.reload()}
                  className="mt-6 rounded-full bg-ink px-7 py-3 text-xs font-bold uppercase tracking-wider text-white"
                >
                  Try again
                </button>
              </div>
            ) : displayedProducts.length === 0 ? (
              <div className="rounded-[24px] bg-white px-6 py-16 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-lime">
                  <Search size={27} />
                </div>

                <h3 className="mt-5 font-display text-3xl">
                  NO PRODUCTS FOUND.
                </h3>

                <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-body">
                  We couldn't find products matching your search or filters.
                  Try changing your search or clearing your filters.
                </p>

                <button
                  onClick={clearFilters}
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-ink px-7 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-soft-black"
                >
                  <RotateCcw size={14} />
                  Clear filters
                </button>
              </div>
            ) : (
              <>
                <div
                  className={`grid gap-x-4 gap-y-10 sm:gap-x-5 ${
                    gridView
                      ? "grid-cols-2 sm:grid-cols-3 xl:grid-cols-4"
                      : "grid-cols-1 sm:grid-cols-2"
                  }`}
                >
                  {displayedProducts.map((product) => (
                    <ProductCard key={product._id} product={product} />
                  ))}
                </div>

                {/* PAGINATION */}
                {totalPages > 1 && (
                  <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-gray-200 pt-7">
                    <p className="text-xs text-body">
                      Showing{" "}
                      <span className="font-bold text-ink">
                        {(page - 1) * PRODUCTS_PER_PAGE + 1}–
                        {Math.min(
                          page * PRODUCTS_PER_PAGE,
                          filteredProducts.length
                        )}
                      </span>{" "}
                      of{" "}
                      <span className="font-bold text-ink">
                        {filteredProducts.length}
                      </span>{" "}
                      products
                    </p>

                    <div className="flex items-center gap-2">
                      <button
                        disabled={page === 1}
                        onClick={() => {
                          setPage((current) => current - 1);
                          window.scrollTo({ top: 450, behavior: "smooth" });
                        }}
                        className="flex h-10 w-10 items-center justify-center rounded-full bg-white transition hover:bg-lime disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <ChevronLeft size={18} />
                      </button>

                      {Array.from(
                        { length: totalPages },
                        (_, index) => index + 1
                      ).map((number) => (
                        <button
                          key={number}
                          onClick={() => {
                            setPage(number);
                            window.scrollTo({ top: 450, behavior: "smooth" });
                          }}
                          className={`h-10 w-10 rounded-full text-xs font-bold transition ${
                            page === number
                              ? "bg-ink text-white"
                              : "bg-white text-body hover:bg-lime hover:text-ink"
                          }`}
                        >
                          {number}
                        </button>
                      ))}

                      <button
                        disabled={page === totalPages}
                        onClick={() => {
                          setPage((current) => current + 1);
                          window.scrollTo({ top: 450, behavior: "smooth" });
                        }}
                        className="flex h-10 w-10 items-center justify-center rounded-full bg-white transition hover:bg-lime disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <ChevronRight size={18} />
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </section>

      {/* MOBILE FILTER DRAWER */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-[100] lg:hidden">
          <button
            aria-label="Close filters"
            onClick={() => setMobileFiltersOpen(false)}
            className="absolute inset-0 bg-black/50"
          />

          <div className="absolute bottom-0 left-0 right-0 max-h-[88vh] overflow-y-auto rounded-t-[28px] bg-white p-6">
            <div className="mb-5 flex items-center justify-between border-b border-gray-100 pb-5">
              <div>
                <h2 className="font-display text-3xl">FILTER PRODUCTS.</h2>
                <p className="mt-1 text-xs text-body">
                  Refine your marketplace search.
                </p>
              </div>

              <button
                onClick={() => setMobileFiltersOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-page"
              >
                <X size={19} />
              </button>
            </div>

            <FilterContent />

            <button
              onClick={() => setMobileFiltersOpen(false)}
              className="mt-5 w-full rounded-full bg-lime py-4 text-xs font-black uppercase tracking-wider text-ink"
            >
              Show {filteredProducts.length} products
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Shop;
