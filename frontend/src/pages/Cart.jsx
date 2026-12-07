import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  ShoppingCart,
  Trash2,
  ShieldCheck,
  Package,
  X,
} from "lucide-react";

const CART_KEY = "markethub_cart";

const formatPrice = (amount) =>
  new Intl.NumberFormat("en-MW", {
    style: "currency",
    currency: "MWK",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

const readCart = () => {
  try {
    const savedCart = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    return Array.isArray(savedCart) ? savedCart : [];
  } catch {
    return [];
  }
};

const saveCart = (cart) => {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  window.dispatchEvent(new Event("markethub-cart-updated"));
};

const Cart = () => {
  const navigate = useNavigate();
  const [cart, setCart] = useState(readCart);

  useEffect(() => {
    const syncCart = () => setCart(readCart());

    window.addEventListener("markethub-cart-updated", syncCart);
    window.addEventListener("storage", syncCart);

    return () => {
      window.removeEventListener("markethub-cart-updated", syncCart);
      window.removeEventListener("storage", syncCart);
    };
  }, []);

  const subtotal = useMemo(
    () =>
      cart.reduce(
        (total, item) =>
          total + (Number(item.price) || 0) * (Number(item.quantity) || 0),
        0
      ),
    [cart]
  );

  const totalItems = useMemo(
    () =>
      cart.reduce(
        (total, item) => total + (Number(item.quantity) || 0),
        0
      ),
    [cart]
  );

  const updateCart = (updatedCart) => {
    setCart(updatedCart);
    saveCart(updatedCart);
  };

  const increaseQuantity = (productId) => {
    const updatedCart = cart.map((item) => {
      if (item.productId !== productId) return item;

      const stock = Number(item.stock);
      const currentQuantity = Number(item.quantity) || 1;

      if (Number.isFinite(stock) && stock >= 0 && currentQuantity >= stock) {
        return item;
      }

      return { ...item, quantity: currentQuantity + 1 };
    });

    updateCart(updatedCart);
  };

  const decreaseQuantity = (productId) => {
    const updatedCart = cart.map((item) => {
      if (item.productId !== productId) return item;

      return {
        ...item,
        quantity: Math.max(1, (Number(item.quantity) || 1) - 1),
      };
    });

    updateCart(updatedCart);
  };

  const removeItem = (productId) => {
    updateCart(cart.filter((item) => item.productId !== productId));
  };

  const clearCart = () => {
    updateCart([]);
  };

  const handleCheckout = () => {
    navigate("/checkout");
  };

  return (
    <div className="min-h-screen bg-page pb-16">
      {/* Page Header */}
      <section className="bg-ink px-4 py-12 text-white sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <Link
            to="/shop"
            className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-gray-400 transition hover:text-lime"
          >
            <ArrowLeft size={17} />
            Continue shopping
          </Link>

          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-lime">
                Your shopping bag
              </p>

              <h1 className="font-display text-5xl leading-none sm:text-6xl">
                MY CART<span className="text-lime">.</span>
              </h1>

              <p className="mt-4 text-sm text-gray-400">
                Review your items before proceeding to checkout.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-lime text-ink">
                <ShoppingBag size={22} />
              </div>

              <div>
                <p className="text-2xl font-black text-white">{totalItems}</p>
                <p className="text-xs text-gray-400">
                  {totalItems === 1 ? "Item in cart" : "Items in cart"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {cart.length === 0 ? (
          <div className="rounded-3xl bg-white px-5 py-20 text-center shadow-sm sm:px-10">
            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-gray-100">
              <ShoppingCart size={42} className="text-gray-400" />
            </div>

            <h2 className="mt-7 font-display text-3xl sm:text-4xl">
              YOUR CART IS EMPTY
            </h2>

            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-body">
              Looks like you haven't added anything to your cart yet.
              Discover products from different sellers and find something you
              love.
            </p>

            <Link
              to="/shop"
              className="mt-8 inline-flex items-center gap-3 rounded-full bg-lime px-8 py-4 text-sm font-black uppercase tracking-wide text-ink transition hover:bg-ink hover:text-white"
            >
              Explore products
              <ArrowRight size={18} />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1fr_360px]">
            {/* Cart Items */}
            <section className="min-w-0">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-black text-ink">
                    Cart items
                  </h2>
                  <p className="mt-1 text-sm text-body">
                    {totalItems} {totalItems === 1 ? "product" : "products"}
                  </p>
                </div>

                <button
                  onClick={clearCart}
                  className="inline-flex items-center gap-2 text-xs font-bold text-red-500 transition hover:text-red-700"
                >
                  <Trash2 size={15} />
                  Clear cart
                </button>
              </div>

              <div className="space-y-4">
                {cart.map((item) => {
                  const stock = Number(item.stock);
                  const quantity = Number(item.quantity) || 1;
                  const price = Number(item.price) || 0;
                  const isOutOfStock = stock <= 0;
                  const reachedStockLimit =
                    Number.isFinite(stock) && stock >= 0 && quantity >= stock;

                  return (
                    <article
                      key={item.productId}
                      className="rounded-2xl bg-white p-4 shadow-sm sm:p-5"
                    >
                      <div className="flex flex-col gap-5 sm:flex-row">
                        {/* Product Image */}
                        <Link
                          to={`/product/${item.productId}`}
                          className="h-36 w-full shrink-0 overflow-hidden rounded-xl bg-gray-100 sm:h-32 sm:w-32"
                        >
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.name}
                              className="h-full w-full object-cover transition duration-300 hover:scale-105"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center text-gray-400">
                              <Package size={36} />
                            </div>
                          )}
                        </Link>

                        {/* Product Information */}
                        <div className="flex min-w-0 flex-1 flex-col justify-between gap-4">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <Link
                                to={`/product/${item.productId}`}
                                className="line-clamp-2 text-base font-black text-ink transition hover:text-gray-500"
                              >
                                {item.name}
                              </Link>

                              <p className="mt-2 text-xs text-body">
                                Sold by{" "}
                                <span className="font-bold text-ink">
                                  {item.seller || "MarketHub Seller"}
                                </span>
                              </p>

                              <p className="mt-2 text-sm font-bold text-ink">
                                {formatPrice(price)}
                              </p>
                            </div>

                            <button
                              onClick={() => removeItem(item.productId)}
                              aria-label={`Remove ${item.name}`}
                              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-500 transition hover:bg-red-50 hover:text-red-500"
                            >
                              <X size={17} />
                            </button>
                          </div>

                          <div className="flex flex-wrap items-end justify-between gap-4">
                            <div>
                              <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-muted">
                                Quantity
                              </p>

                              <div className="flex items-center rounded-full border border-gray-200">
                                <button
                                  onClick={() =>
                                    decreaseQuantity(item.productId)
                                  }
                                  disabled={quantity <= 1}
                                  aria-label="Decrease quantity"
                                  className="flex h-9 w-10 items-center justify-center rounded-l-full transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-30"
                                >
                                  <Minus size={14} />
                                </button>

                                <span className="min-w-9 text-center text-sm font-black">
                                  {quantity}
                                </span>

                                <button
                                  onClick={() =>
                                    increaseQuantity(item.productId)
                                  }
                                  disabled={reachedStockLimit || isOutOfStock}
                                  aria-label="Increase quantity"
                                  className="flex h-9 w-10 items-center justify-center rounded-r-full transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-30"
                                >
                                  <Plus size={14} />
                                </button>
                              </div>

                              {Number.isFinite(stock) && (
                                <p className="mt-2 text-[10px] text-body">
                                  {stock} available
                                </p>
                              )}
                            </div>

                            <div className="text-right">
                              <p className="text-[10px] font-bold uppercase tracking-widest text-muted">
                                Item total
                              </p>
                              <p className="mt-1 text-lg font-black text-ink">
                                {formatPrice(price * quantity)}
                              </p>
                            </div>
                          </div>

                          {reachedStockLimit && !isOutOfStock && (
                            <p className="text-xs text-amber-600">
                              You've reached the available stock limit.
                            </p>
                          )}

                          {isOutOfStock && (
                            <p className="text-xs font-semibold text-red-500">
                              This item is currently out of stock.
                            </p>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              <Link
                to="/shop"
                className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-ink transition hover:text-gray-500"
              >
                <ArrowLeft size={17} />
                Continue shopping
              </Link>
            </section>

            {/* Order Summary */}
            <aside className="rounded-3xl bg-white p-6 shadow-sm lg:sticky lg:top-24">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted">
                Order summary
              </p>

              <h2 className="mt-2 font-display text-3xl">
                TOTALS<span className="text-lime">.</span>
              </h2>

              <div className="mt-7 space-y-4 border-b border-gray-100 pb-6">
                <div className="flex justify-between gap-4 text-sm">
                  <span className="text-body">Subtotal ({totalItems} items)</span>
                  <span className="font-bold text-ink">
                    {formatPrice(subtotal)}
                  </span>
                </div>

                <div className="flex justify-between gap-4 text-sm">
                  <span className="text-body">Shipping</span>
                  <span className="text-xs font-semibold text-muted">
                    Calculated at checkout
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 py-6">
                <span className="text-sm font-bold text-ink">Total</span>
                <span className="text-2xl font-black text-ink">
                  {formatPrice(subtotal)}
                </span>
              </div>

              <p className="mb-5 text-xs leading-5 text-body">
                Shipping fees and any applicable charges will be confirmed
                during checkout.
              </p>

              <button
                onClick={handleCheckout}
                className="flex w-full items-center justify-center gap-3 rounded-full bg-lime px-6 py-4 text-sm font-black uppercase tracking-wide text-ink transition hover:bg-ink hover:text-white"
              >
                Proceed to checkout
                <ArrowRight size={18} />
              </button>

              <div className="mt-6 space-y-4 border-t border-gray-100 pt-6">
                <div className="flex items-center gap-3">
                  <ShieldCheck size={20} className="shrink-0 text-lime" />
                  <p className="text-xs text-body">
                    Secure checkout experience
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <Package size={20} className="shrink-0 text-lime" />
                  <p className="text-xs text-body">
                    Shop from multiple sellers
                  </p>
                </div>
              </div>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
};

export default Cart;