
import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  CheckCircle2,
  XCircle,
  Clock3,
  RefreshCw,
  ShoppingBag,
  ArrowLeft,
  ShieldCheck,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import {
  verifyPayment,
  simulateMockPayment,
} from "../services/paymentService";

const formatMoney = (amount) => {
  return new Intl.NumberFormat("en-MW", {
    style: "currency",
    currency: "MWK",
    maximumFractionDigits: 0,
  }).format(amount || 0);
};

const PaymentResult = () => {
  const [searchParams] = useSearchParams();

  const txRef = searchParams.get("tx_ref");
  const isMockMode = searchParams.get("mock") === "true";

  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionLoading, setActionLoading] = useState("");
  const [error, setError] = useState("");

  const loadPayment = useCallback(async (showLoader = false) => {
    if (!txRef) {
      setError("No transaction reference was provided.");
      setLoading(false);
      return;
    }

    try {
      if (showLoader) {
        setRefreshing(true);
      }

      setError("");

      const response = await verifyPayment(txRef);

      if (!response?.success || !response?.data) {
        throw new Error(
          response?.message || "Unable to verify your payment."
        );
      }

      const paymentData = response.data;

      setPayment(paymentData);

      // Only clear the cart after the backend confirms payment.
      if (paymentData.status === "paid") {
        localStorage.removeItem("markethub_cart");
        window.dispatchEvent(
          new Event("markethub-cart-updated")
        );
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Something went wrong while checking your payment."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [txRef]);

  useEffect(() => {
    loadPayment();

  }, [loadPayment]);

  // Automatically check again while payment is pending.
  useEffect(() => {
    if (!payment || payment.status !== "pending" || payment.expired) {
      return;
    }

    const interval = setInterval(() => {
      loadPayment();
    }, 7000);

    return () => clearInterval(interval);
  }, [payment, loadPayment]);

  const handleMockPayment = async (status) => {
    try {
      setActionLoading(status);
      setError("");

      const response = await simulateMockPayment(txRef, status);

      if (!response?.success) {
        throw new Error(
          response?.message || "Unable to simulate payment."
        );
      }

      // Always ask the backend for the actual payment status.
      await loadPayment();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Mock payment simulation failed."
      );
    } finally {
      setActionLoading("");
    }
  };

  const status = payment?.expired
    ? "expired"
    : payment?.status;

  const statusConfig = {
    paid: {
      title: "Payment successful!",
      message:
        "Your payment has been confirmed. Thank you for shopping with MarketHub.",
      icon: CheckCircle2,
      iconColor: "text-green-600",
      background: "bg-green-50",
      textColor: "text-green-700",
    },
    failed: {
      title: "Payment failed",
      message:
        "We could not confirm your payment. Your cart is still saved so you can try again.",
      icon: XCircle,
      iconColor: "text-red-600",
      background: "bg-red-50",
      textColor: "text-red-700",
    },
    expired: {
      title: "Payment session expired",
      message:
        "This payment session has expired. Please return to your cart and start checkout again.",
      icon: Clock3,
      iconColor: "text-orange-600",
      background: "bg-orange-50",
      textColor: "text-orange-700",
    },
    pending: {
      title: "Payment processing",
      message:
        "We're waiting for payment confirmation. This page will check for updates automatically.",
      icon: Clock3,
      iconColor: "text-yellow-600",
      background: "bg-yellow-50",
      textColor: "text-yellow-700",
    },
  };

  const currentStatus = statusConfig[status] || {
    title: "Checking your payment",
    message: "Please wait while we retrieve your payment details.",
    icon: Clock3,
    iconColor: "text-gray-500",
    background: "bg-gray-100",
    textColor: "text-gray-700",
  };

  const StatusIcon = currentStatus.icon;

  if (loading) {
    return (
      <div className="min-h-[75vh] flex flex-col items-center justify-center px-4">
        <LoaderCircle className="w-12 h-12 animate-spin text-lime-500" />
        <h2 className="mt-5 text-xl font-bold text-ink">
          Checking your payment...
        </h2>
        <p className="mt-2 text-sm text-gray-500">
          Please don't close this page.
        </p>
      </div>
    );
  }

  if (!txRef) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-4">
        <div className="max-w-md text-center">
          <AlertCircle className="w-14 h-14 text-red-500 mx-auto" />
          <h1 className="mt-5 text-2xl font-bold">
            Invalid payment reference
          </h1>
          <p className="mt-3 text-gray-500">
            We couldn't find a transaction reference.
          </p>
          <Link
            to="/shop"
            className="inline-flex mt-7 bg-ink text-white px-6 py-3 rounded-full font-semibold"
          >
            Continue shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] bg-page px-4 py-12 sm:px-6">
      <div className="max-w-2xl mx-auto">

        {/* Brand */}
        <div className="text-center mb-8">
          <Link
            to="/"
            className="inline-block text-3xl font-display tracking-tight"
          >
            MARKET<span className="text-lime-600">HUB</span>
          </Link>

          <p className="mt-2 text-sm text-gray-500">
            Payment confirmation
          </p>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-3xl shadow-sm overflow-hidden">

          {/* Status */}
          <div className="px-6 sm:px-10 pt-10 pb-8 text-center">
            <div
              className={`w-20 h-20 mx-auto rounded-full flex items-center justify-center ${currentStatus.background}`}
            >
              <StatusIcon
                className={`w-10 h-10 ${currentStatus.iconColor}`}
              />
            </div>

            <h1 className="mt-6 text-3xl sm:text-4xl font-display">
              {currentStatus.title}
            </h1>

            <p className="mt-3 text-sm sm:text-base text-gray-500 max-w-md mx-auto leading-relaxed">
              {currentStatus.message}
            </p>

            {status === "pending" && (
              <div className="mt-5 inline-flex items-center gap-2 text-sm text-yellow-700 bg-yellow-50 px-4 py-2 rounded-full">
                <LoaderCircle className="w-4 h-4 animate-spin" />
                Waiting for confirmation
              </div>
            )}
          </div>

          <div className="border-t border-dashed border-gray-200" />

          {/* Transaction details */}
          <div className="px-6 sm:px-10 py-8">
            <h2 className="text-sm font-bold uppercase tracking-wider text-gray-400 mb-6">
              Transaction details
            </h2>

            <div className="space-y-5">

              <div className="flex justify-between gap-4">
                <span className="text-sm text-gray-500">
                  Transaction reference
                </span>
                <span className="text-sm font-semibold text-right break-all max-w-[60%]">
                  {payment?.txRef || txRef}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-sm text-gray-500">
                  Amount
                </span>
                <span className="text-sm font-bold">
                  {formatMoney(payment?.amount)}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-sm text-gray-500">
                  Currency
                </span>
                <span className="text-sm font-semibold">
                  {payment?.currency || "MWK"}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-sm text-gray-500">
                  Payment status
                </span>
                <span
                  className={`text-sm font-bold uppercase ${currentStatus.textColor}`}
                >
                  {status || "Unknown"}
                </span>
              </div>
            </div>

            {error && (
              <div className="mt-6 flex items-start gap-3 bg-red-50 border border-red-100 text-red-700 p-4 rounded-xl">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <p className="text-sm">{error}</p>
              </div>
            )}

            {/* Mock payment controls */}
            {isMockMode && status === "pending" && (
              <div className="mt-8 p-5 rounded-2xl border border-dashed border-yellow-400 bg-yellow-50">
                <p className="text-xs font-bold uppercase tracking-wider text-yellow-800">
                  Development testing
                </p>

                <p className="mt-2 text-sm text-yellow-800">
                  These controls simulate payment results while MarketHub is using mock payment mode.
                </p>

                <div className="grid sm:grid-cols-2 gap-3 mt-5">
                  <button
                    onClick={() => handleMockPayment("success")}
                    disabled={!!actionLoading}
                    className="flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white py-3 px-4 rounded-xl font-semibold text-sm transition"
                  >
                    {actionLoading === "success" ? (
                      <LoaderCircle className="w-4 h-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4" />
                    )}
                    Simulate success
                  </button>

                  <button
                    onClick={() => handleMockPayment("failed")}
                    disabled={!!actionLoading}
                    className="flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white py-3 px-4 rounded-xl font-semibold text-sm transition"
                  >
                    {actionLoading === "failed" ? (
                      <LoaderCircle className="w-4 h-4 animate-spin" />
                    ) : (
                      <XCircle className="w-4 h-4" />
                    )}
                    Simulate failure
                  </button>
                </div>
              </div>
            )}

            {/* Refresh */}
            {(status === "pending" || error) && (
              <button
                onClick={() => loadPayment(true)}
                disabled={refreshing}
                className="w-full mt-6 flex items-center justify-center gap-2 border border-gray-200 hover:bg-gray-50 disabled:opacity-50 py-3 rounded-xl font-semibold text-sm transition"
              >
                <RefreshCw
                  className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`}
                />
                {refreshing ? "Checking..." : "Check payment status"}
              </button>
            )}
          </div>

          {/* Footer actions */}
          <div className="bg-gray-50 px-6 sm:px-10 py-7">
            <div className="flex items-center gap-2 justify-center text-xs text-gray-500 mb-6">
              <ShieldCheck className="w-4 h-4" />
              Your payment status is verified securely by MarketHub.
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              {status === "paid" ? (
                <Link
                  to="/shop"
                  className="flex-1 flex items-center justify-center gap-2 bg-ink hover:bg-gray-800 text-white py-3.5 rounded-full font-bold transition"
                >
                  <ShoppingBag className="w-4 h-4" />
                  Continue shopping
                </Link>
              ) : (
                <Link
                  to="/cart"
                  className="flex-1 flex items-center justify-center gap-2 bg-lime hover:bg-lime-alt text-ink py-3.5 rounded-full font-bold transition"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Return to cart
                </Link>
              )}

              <Link
                to="/"
                className="flex-1 flex items-center justify-center border border-gray-200 hover:bg-white py-3.5 rounded-full font-bold transition text-sm"
              >
                Back to home
              </Link>
            </div>
          </div>
        </div>

        <p className="text-center text-xs text-gray-400 mt-7">
          MarketHub — Malawi first. Everywhere next.
        </p>
      </div>
    </div>
  );
};

export default PaymentResult;
