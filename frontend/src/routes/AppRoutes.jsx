
import { Routes, Route } from "react-router-dom";

import MainLayout from "../components/layout/MainLayout";
import Home from "../pages/Home";
import Shop from "../pages/Shop";
import ProductDetails from "../pages/ProductDetails";
import Cart from "../pages/Cart";
import Checkout from "../pages/Checkout";
import PaymentResult from "../pages/PaymentResult";

// Temporary placeholders
const PagePlaceholder = ({ title }) => {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold">{title}</h1>
      <p className="mt-3 text-gray-500">
        MarketHub - {title} page
      </p>
    </div>
  );
};

const AppRoutes = () => {
  return (
    <Routes>

      {/* PUBLIC MARKETPLACE LAYOUT */}
      <Route element={<MainLayout />}>

        <Route path="/" element={<Home />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/product/:id" element={<ProductDetails />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/cart" element={<Cart />} />

        {/* PAYMENT RESULT */}
        <Route
          path="/payment/result"
          element={<PaymentResult />}
        />

        <Route
          path="/become-a-seller"
          element={<PagePlaceholder title="Become a Seller" />}
        />

      </Route>

      {/* AUTHENTICATION */}
      <Route
        path="/login"
        element={<PagePlaceholder title="Login" />}
      />

      <Route
        path="/register"
        element={<PagePlaceholder title="Register" />}
      />

      {/* CUSTOMER */}
      <Route
        path="/account/profile"
        element={<PagePlaceholder title="My Profile" />}
      />

      <Route
        path="/account/orders"
        element={<PagePlaceholder title="My Orders" />}
      />

      <Route
        path="/account/wishlist"
        element={<PagePlaceholder title="My Wishlist" />}
      />

      {/* SELLER */}
      <Route
        path="/seller/dashboard"
        element={<PagePlaceholder title="Seller Dashboard" />}
      />

      <Route
        path="/seller/products"
        element={<PagePlaceholder title="My Products" />}
      />

      <Route
        path="/seller/products/new"
        element={<PagePlaceholder title="Create Product" />}
      />

      <Route
        path="/seller/products/:id/edit"
        element={<PagePlaceholder title="Edit Product" />}
      />

      <Route
        path="/seller/profile"
        element={<PagePlaceholder title="Seller Profile" />}
      />

      {/* ADMIN */}
      <Route
        path="/admin/dashboard"
        element={<PagePlaceholder title="Admin Dashboard" />}
      />

      <Route
        path="/admin/sellers"
        element={<PagePlaceholder title="Seller Applications" />}
      />

      <Route
        path="/admin/sellers/:id"
        element={<PagePlaceholder title="Application Details" />}
      />

      <Route
        path="/admin/products"
        element={<PagePlaceholder title="Manage Products" />}
      />

      <Route
        path="/admin/users"
        element={<PagePlaceholder title="Manage Users" />}
      />

      {/* 404 */}
      <Route
        path="*"
        element={<PagePlaceholder title="404 - Page Not Found" />}
      />

    </Routes>
  );
};

export default AppRoutes;
