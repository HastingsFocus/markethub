
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  MapPin,
  Package,
  ShieldCheck,
  Smartphone,
  Store,
  UserRound,
} from "lucide-react";

import { createCheckout } from "../services/paymentService";

const CART_KEY = "markethub_cart";

const readCart = () => {
  try {
    const savedCart = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    return Array.isArray(savedCart) ? savedCart : [];
  } catch {
    return [];
  }
};

const formatPrice = (amount) =>
  new Intl.NumberFormat("en-MW", {
    style: "currency",
    currency: "MWK",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

const paymentMethods = [
  {
    id: "airtel_money",
    name: "Airtel Money",
    description: "Pay using your Airtel Money wallet",
    icon: Smartphone,
  },
  {
    id: "tnm_mpamba",
    name: "TNM Mpamba",
    description: "Pay using your TNM Mpamba wallet",
    icon: Smartphone,
  },
  {
    id: "card",
    name: "Bank Card",
    description: "Visa, Mastercard and supported cards",
    icon: CreditCard,
  },
];

const Checkout = () => {
  const navigate = useNavigate();

  const [cart, setCart] = useState(readCart);
  const [paymentMethod, setPaymentMethod] = useState("airtel_money");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    district: "",
    city: "",
    address: "",
    deliveryInstructions: "",
  });

  useEffect(() => {
    const syncCart = () => {
      setCart(readCart());
      setError("");
    };

    window.addEventListener("markethub-cart-updated", syncCart);
    window.addEventListener("storage", syncCart);

    return () => {
      window.removeEventListener("markethub-cart-updated", syncCart);
      window.removeEventListener("storage", syncCart);
    };
  }, []);

  const groupedOrders = useMemo(() => {
    return cart.reduce((groups, item) => {
      const sellerName =
        typeof item.seller === "string"
          ? item.seller
          : item.seller?.fullName || "MarketHub Seller";

      if (!groups[sellerName]) {
        groups[sellerName] = [];
      }

      groups[sellerName].push(item);
      return groups;
    }, {});
  }, [cart]);

  const subtotal = useMemo(
    () =>
      cart.reduce(
        (total, item) =>
          total +
          (Number(item.price) || 0) * (Number(item.quantity) || 0),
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

  const sellerCount = Object.keys(groupedOrders).length;

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (submitting) return;

    setError("");

    if (cart.length === 0) {
      setError("Your cart is empty. Please add products before checkout.");
      return;
    }

    // Validate the product identifiers and quantities before sending.
    const invalidItems = cart.some(
      (item) =>
        !item.productId ||
        !Number.isInteger(Number(item.quantity)) ||
        Number(item.quantity) < 1
    );

    if (invalidItems) {
      setError(
        "Your cart contains an invalid product or quantity. Please review your cart."
      );
      return;
    }

    setSubmitting(true);

    try {
      const checkoutData = {
        items: cart.map((item) => ({
          productId: item.productId,
          quantity: Number(item.quantity),
        })),

        customer: {
          fullName: formData.fullName.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
        },

        delivery: {
          district: formData.district.trim(),
          city: formData.city.trim(),
          address: formData.address.trim(),
          deliveryInstructions: formData.deliveryInstructions.trim(),
        },

        paymentMethod,
      };

      const response = await createCheckout(checkoutData);

      if (!response?.success || !response?.data?.txRef) {
        throw new Error(
          response?.message || "Unable to create your checkout."
        );
      }

      const {
        txRef,
        checkoutUrl,
        mockMode,
      } = response.data;

      // Development: open the payment result page with mock controls.
      if (mockMode) {
        navigate(
          `/payment/result?tx_ref=${encodeURIComponent(txRef)}&mock=true`
        );
        return;
      }

      // Production: redirect to the PayChangu hosted checkout.
      if (checkoutUrl) {
        window.location.assign(checkoutUrl);
        return;
      }

      throw new Error(
        "Checkout was created, but no payment destination was provided. Please contact support."
      );
    } catch (err) {
      console.error("Checkout error:", err);

      const message =
        err.response?.data?.message ||
        err.message ||
        "Something went wrong while creating your checkout. Please try again.";

      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-page px-4 py-20">
        <div className="mx-auto max-w-xl rounded-3xl bg-white px-6 py-16 text-center shadow-sm">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gray-100">
            <Package size={36} className="text-gray-400" />
          </div>

          <h1 className="mt-6 font-display text-3xl">
            YOUR CART IS EMPTY
          </h1>

          <p className="mt-3 text-sm leading-6 text-body">
            Add some products to your cart before proceeding to checkout.
          </p>

          <Link
            to="/shop"
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-lime px-7 py-4 text-sm font-black uppercase text-ink transition hover:bg-ink hover:text-white"
          >
            Explore products
            <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-page pb-16">
      {/* Header */}
      <section className="bg-ink px-4 py-12 text-white sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <Link
            to="/cart"
            className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-gray-400 transition hover:text-lime"
          >
            <ArrowLeft size={17} />
            Back to cart
          </Link>

          <p className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-lime">
            Almost there
          </p>

          <h1 className="font-display text-5xl leading-none sm:text-6xl">
            CHECKOUT<span className="text-lime">.</span>
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-6 text-gray-400">
            Enter your delivery details, review your products and choose how
            you'd like to pay.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3 text-xs font-semibold text-gray-300">
            <span className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-lime text-ink">
                <CheckCircle2 size={15} />
              </span>
              Cart
            </span>

            <span className="h-px w-8 bg-gray-700" />

            <span className="flex items-center gap-2 text-lime">
              <span className="flex h-6 w-6 items-center justify-center rounded-full border border-lime">
                2
              </span>
              Checkout
            </span>

            <span className="h-px w-8 bg-gray-700" />

            <span className="flex items-center gap-2 text-gray-500">
              <span className="flex h-6 w-6 items-center justify-center rounded-full border border-gray-700">
                3
              </span>
              Payment
            </span>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1fr_390px]"
        >
          <div className="space-y-7">
            {/* Customer Information */}
            <section className="rounded-3xl bg-white p-6 shadow-sm sm:p-8">
              <div className="mb-7 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-lime text-ink">
                  <UserRound size={21} />
                </div>

                <div>
                  <h2 className="text-lg font-black text-ink">
                    Customer information
                  </h2>
                  <p className="mt-1 text-xs text-body">
                    Who should we contact about your order?
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="fullName" className="mb-2 block text-xs font-bold text-ink">
                    Full name *
                  </label>

                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    autoComplete="name"
                    value={formData.fullName}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    required
                    maxLength={100}
                    className="w-full rounded-xl border border-gray-200 bg-page px-4 py-3.5 text-sm outline-none transition focus:border-ink focus:ring-2 focus:ring-lime/50"
                  />
                </div>

                <div>
                  <label htmlFor="email" className="mb-2 block text-xs font-bold text-ink">
                    Email address *
                  </label>

                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    required
                    className="w-full rounded-xl border border-gray-200 bg-page px-4 py-3.5 text-sm outline-none transition focus:border-ink focus:ring-2 focus:ring-lime/50"
                  />
                </div>

                <div>
                  <label htmlFor="phone" className="mb-2 block text-xs font-bold text-ink">
                    Phone number *
                  </label>

                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+265 999 123 456"
                    required
                    className="w-full rounded-xl border border-gray-200 bg-page px-4 py-3.5 text-sm outline-none transition focus:border-ink focus:ring-2 focus:ring-lime/50"
                  />
                </div>
              </div>
            </section>

            {/* Delivery Information */}
            <section className="rounded-3xl bg-white p-6 shadow-sm sm:p-8">
              <div className="mb-7 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-lime text-ink">
                  <MapPin size={21} />
                </div>

                <div>
                  <h2 className="text-lg font-black text-ink">
                    Delivery information
                  </h2>
                  <p className="mt-1 text-xs text-body">
                    Where should we deliver your products?
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="district" className="mb-2 block text-xs font-bold text-ink">
                    District *
                  </label>

                  <input
                    id="district"
                    name="district"
                    type="text"
                    autoComplete="address-level2"
                    value={formData.district}
                    onChange={handleChange}
                    placeholder="e.g. Blantyre"
                    required
                    className="w-full rounded-xl border border-gray-200 bg-page px-4 py-3.5 text-sm outline-none transition focus:border-ink focus:ring-2 focus:ring-lime/50"
                  />
                </div>

                <div>
                  <label htmlFor="city" className="mb-2 block text-xs font-bold text-ink">
                    City / Town *
                  </label>

                  <input
                    id="city"
                    name="city"
                    type="text"
                    autoComplete="address-level1"
                    value={formData.city}
                    onChange={handleChange}
                    placeholder="e.g. Blantyre City"
                    required
                    className="w-full rounded-xl border border-gray-200 bg-page px-4 py-3.5 text-sm outline-none transition focus:border-ink focus:ring-2 focus:ring-lime/50"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="address" className="mb-2 block text-xs font-bold text-ink">
                    Physical delivery address *
                  </label>

                  <textarea
                    id="address"
                    name="address"
                    rows={3}
                    autoComplete="street-address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Enter your area, street, building or house number..."
                    required
                    maxLength={500}
                    className="w-full resize-none rounded-xl border border-gray-200 bg-page px-4 py-3.5 text-sm outline-none transition focus:border-ink focus:ring-2 focus:ring-lime/50"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="deliveryInstructions" className="mb-2 block text-xs font-bold text-ink">
                    Additional delivery instructions
                    <span className="ml-2 font-normal text-muted">
                      (Optional)
                    </span>
                  </label>

                  <textarea
                    id="deliveryInstructions"
                    name="deliveryInstructions"
                    rows={2}
                    value={formData.deliveryInstructions}
                    onChange={handleChange}
                    placeholder="Any directions that will help us find you?"
                    maxLength={500}
                    className="w-full resize-none rounded-xl border border-gray-200 bg-page px-4 py-3.5 text-sm outline-none transition focus:border-ink focus:ring-2 focus:ring-lime/50"
                  />
                </div>
              </div>
            </section>

            {/* Payment Method */}
            <section className="rounded-3xl bg-white p-6 shadow-sm sm:p-8">
              <div className="mb-7 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-lime text-ink">
                  <CreditCard size={21} />
                </div>

                <div>
                  <h2 className="text-lg font-black text-ink">
                    Payment method
                  </h2>
                  <p className="mt-1 text-xs text-body">
                    Choose your preferred payment option.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {paymentMethods.map((method) => {
                  const Icon = method.icon;
                  const selected = paymentMethod === method.id;

                  return (
                    <label
                      key={method.id}
                      className={`flex cursor-pointer items-center gap-4 rounded-2xl border p-4 transition ${
                        selected
                          ? "border-ink bg-lime/10 ring-1 ring-ink"
                          : "border-gray-200 hover:border-gray-400"
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={method.id}
                        checked={selected}
                        onChange={() => {
                          setPaymentMethod(method.id);
                          setError("");
                        }}
                        className="h-4 w-4 accent-black"
                      />

                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-page text-ink">
                        <Icon size={21} />
                      </div>

                      <div className="flex-1">
                        <p className="text-sm font-black text-ink">
                          {method.name}
                        </p>
                        <p className="mt-1 text-xs text-body">
                          {method.description}
                        </p>
                      </div>

                      {selected && (
                        <CheckCircle2 size={20} className="text-ink" />
                      )}
                    </label>
                  );
                })}
              </div>

              <p className="mt-5 rounded-xl bg-page p-4 text-xs leading-5 text-body">
                Your payment will be processed securely through PayChangu.
                No card details or mobile money PINs are collected on this page.
              </p>
            </section>
          </div>

          {/* Order Summary */}
          <aside className="space-y-5 lg:sticky lg:top-24">
            <section className="rounded-3xl bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-black text-ink">
                  Your order
                </h2>

                <span className="rounded-full bg-lime px-3 py-1 text-xs font-black text-ink">
                  {totalItems} items
                </span>
              </div>

              <p className="mt-2 text-xs text-body">
                Products from {sellerCount}{" "}
                {sellerCount === 1 ? "seller" : "sellers"}
              </p>

              <div className="mt-6 space-y-6">
                {Object.entries(groupedOrders).map(([sellerName, items]) => (
                  <div key={sellerName}>
                    <div className="mb-3 flex items-center gap-2">
                      <Store size={15} className="text-body" />
                      <p className="text-xs font-black text-ink">
                        {sellerName}
                      </p>
                    </div>

                    <div className="space-y-4">
                      {items.map((item) => (
                        <div
                          key={item.productId}
                          className="flex items-center gap-3"
                        >
                          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-gray-100">
                            {item.image ? (
                              <img
                                src={item.image}
                                alt={item.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center text-gray-400">
                                <Package size={22} />
                              </div>
                            )}

                            <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1 text-[10px] font-bold text-white">
                              {item.quantity}
                            </span>
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="line-clamp-2 text-xs font-bold text-ink">
                              {item.name}
                            </p>

                            <p className="mt-1 text-[11px] text-body">
                              Qty: {item.quantity}
                            </p>
                          </div>

                          <p className="shrink-0 text-xs font-black text-ink">
                            {formatPrice(
                              (Number(item.price) || 0) *
                                (Number(item.quantity) || 0)
                            )}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 space-y-4 border-t border-gray-100 pt-5">
                <div className="flex justify-between gap-3 text-sm">
                  <span className="text-body">Subtotal</span>
                  <span className="font-bold text-ink">
                    {formatPrice(subtotal)}
                  </span>
                </div>

                <div className="flex justify-between gap-3 text-sm">
                  <span className="text-body">Delivery fee</span>
                  <span className="text-xs font-semibold text-muted">
                    To be confirmed
                  </span>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between gap-3 border-t border-gray-100 pt-5">
                <span className="text-sm font-black text-ink">
                  Items total
                </span>

                <span className="text-xl font-black text-ink">
                  {formatPrice(subtotal)}
                </span>
              </div>

              <p className="mt-3 text-[11px] leading-5 text-body">
                Delivery charges are not included in this amount and will
                need to be confirmed before payment.
              </p>

              {error && (
                <div
                  role="alert"
                  className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-700"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="mt-7 flex w-full items-center justify-center gap-3 rounded-full bg-lime px-6 py-4 text-sm font-black uppercase tracking-wide text-ink transition hover:bg-ink hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-ink border-t-transparent" />
                    Creating checkout...
                  </>
                ) : (
                  <>
                    Continue to payment
                    <ArrowRight size={18} />
                  </>
                )}
              </button>

              <div className="mt-5 flex items-center justify-center gap-2 text-xs text-body">
                <ShieldCheck size={17} className="text-lime" />
                Secure checkout experience
              </div>
            </section>

            <div className="rounded-2xl bg-ink p-5 text-white">
              <div className="flex items-center gap-3">
                <Store size={20} className="text-lime" />
                <p className="text-sm font-black">
                  Multi-vendor checkout
                </p>
              </div>

              <p className="mt-3 text-xs leading-6 text-gray-400">
                Shop from multiple sellers in one checkout. MarketHub
                automatically organises your purchase into separate seller
                orders while processing one payment.
              </p>
            </div>
          </aside>
        </form>
      </main>
    </div>
  );
};

export default Checkout;
