
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  Minus,
  Package,
  Plus,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Store,
  Truck,
  X,
} from "lucide-react";

import {
  getProductById,
  getProducts,
} from "../services/productService";

const CART_STORAGE_KEY = "markethub_cart";

const formatPrice = (price) =>
  `MWK ${Number(price || 0).toLocaleString("en-US")}`;

const extractProducts = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.products)) return response.products;
  if (Array.isArray(response?.data?.products)) return response.data.products;
  if (Array.isArray(response?.data)) return response.data;
  return [];
};

const ProductImagePlaceholder = () => (
  <div className="flex h-full w-full items-center justify-center bg-[#F1F1EF] text-gray-400">
    <Package size={70} strokeWidth={1} />
  </div>
);

const RelatedProductCard = ({ product }) => {
  const image = product.images?.[0]?.url;

  return (
    <article className="group min-w-0">
      <Link
        to={`/product/${product._id}`}
        className="block overflow-hidden rounded-[20px] bg-white"
      >
        <div className="aspect-[4/4.2] overflow-hidden bg-[#F1F1EF]">
          {image ? (
            <img
              src={image}
              alt={product.name}
              loading="lazy"
              className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
            />
          ) : (
            <ProductImagePlaceholder />
          )}
        </div>
      </Link>

      <div className="px-1 pt-3">
        <p className="truncate text-[10px] font-bold uppercase tracking-wider text-body">
          {product.category}
        </p>

        <Link to={`/product/${product._id}`}>
          <h3 className="mt-2 line-clamp-2 text-sm font-bold leading-5 transition group-hover:text-body">
            {product.name}
          </h3>
        </Link>

        <p className="mt-2 text-sm font-black">
          {formatPrice(product.price)}
        </p>
      </div>
    </article>
  );
};

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [addingToCart, setAddingToCart] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError("");
        setProduct(null);
        setSelectedImage(0);
        setQuantity(1);
        setNotice("");

        const productData = await getProductById(id);
        setProduct(productData);

        try {
          const response = await getProducts();
          const allProducts = extractProducts(response);

          const related = allProducts
            .filter(
              (item) =>
                item._id !== productData._id &&
                item.category?.toLowerCase() ===
                  productData.category?.toLowerCase()
            )
            .slice(0, 4);

          setRelatedProducts(related);
        } catch {
          setRelatedProducts([]);
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "We couldn't find this product. It may have been removed."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const images = product?.images || [];
  const currentImage = images[selectedImage]?.url;
  const hasDiscount =
    product?.compareAtPrice > product?.price;

  const discountPercentage = hasDiscount
    ? Math.round(
        ((product.compareAtPrice - product.price) /
          product.compareAtPrice) *
          100
      )
    : 0;

  const isInStock = Number(product?.stock) > 0;

  const handleQuantityChange = (value) => {
    if (!product) return;

    const nextQuantity = Math.max(
      1,
      Math.min(Number(product.stock), value)
    );

    setQuantity(nextQuantity);
  };

  const handleAddToCart = () => {
    if (!product || !isInStock || addingToCart) return;

    try {
      setAddingToCart(true);

      const existingCart = JSON.parse(
        localStorage.getItem(CART_STORAGE_KEY) || "[]"
      );

      const cart = Array.isArray(existingCart) ? existingCart : [];

      const existingItemIndex = cart.findIndex(
        (item) => item.productId === product._id
      );

      if (existingItemIndex >= 0) {
        const currentQuantity = Number(
          cart[existingItemIndex].quantity || 0
        );

        const newQuantity = currentQuantity + quantity;

        if (newQuantity > product.stock) {
          setNotice(
            `Only ${product.stock} item(s) are currently available.`
          );
          setAddingToCart(false);
          return;
        }

        cart[existingItemIndex].quantity = newQuantity;
      } else {
        cart.push({
          productId: product._id,
          name: product.name,
          price: product.price,
          image: images[0]?.url || "",
          quantity,
          stock: product.stock,
          seller: product.seller?._id || null,
        });
      }

      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));

      window.dispatchEvent(new Event("markethub-cart-updated"));

      setNotice("Product successfully added to your cart!");
    } catch {
      setNotice("We couldn't update your cart. Please try again.");
    } finally {
      setAddingToCart(false);
    }
  };

  const handleBuyNow = () => {
    handleAddToCart();

    // The cart page will be connected to this action
    // once the cart page is implemented.
    navigate("/cart");
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] bg-page">
        <div className="container-main py-10">
          <div className="grid animate-pulse gap-10 lg:grid-cols-2">
            <div className="aspect-square rounded-[28px] bg-gray-200" />

            <div className="space-y-6 py-5">
              <div className="h-4 w-1/4 rounded bg-gray-200" />
              <div className="h-12 w-4/5 rounded bg-gray-200" />
              <div className="h-6 w-1/3 rounded bg-gray-200" />
              <div className="h-24 rounded bg-gray-200" />
              <div className="h-14 rounded-full bg-gray-200" />
              <div className="h-14 rounded-full bg-gray-200" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-page px-5">
        <div className="max-w-md rounded-[28px] bg-white px-7 py-12 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-lime">
            <Package size={30} />
          </div>

          <h1 className="mt-6 font-display text-4xl">
            PRODUCT NOT FOUND.
          </h1>

          <p className="mt-3 text-sm leading-6 text-body">
            {error || "This product is currently unavailable."}
          </p>

          <Link
            to="/shop"
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-ink px-7 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-soft-black"
          >
            <ArrowLeft size={16} />
            Back to shop
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-page">
      {/* BREADCRUMB */}
      <div className="container-main pt-6">
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-body">
          <Link to="/" className="transition hover:text-ink">
            Home
          </Link>

          <ChevronRight size={13} />

          <Link to="/shop" className="transition hover:text-ink">
            Shop
          </Link>

          <ChevronRight size={13} />

          <Link
            to={`/shop?category=${encodeURIComponent(product.category || "")}`}
            className="transition hover:text-ink"
          >
            {product.category || "Products"}
          </Link>

          <ChevronRight size={13} />

          <span className="max-w-[180px] truncate text-ink">
            {product.name}
          </span>
        </div>

        <Link
          to="/shop"
          className="mt-6 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-body transition hover:text-ink"
        >
          <ArrowLeft size={15} />
          Continue shopping
        </Link>
      </div>

      {/* PRODUCT DETAILS */}
      <section className="container-main py-7 md:py-10">
        <div className="grid gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-14">
          {/* IMAGE GALLERY */}
          <div>
            <div className="relative overflow-hidden rounded-[26px] bg-white">
              <div className="aspect-square overflow-hidden bg-[#F1F1EF]">
                {currentImage ? (
                  <img
                    src={currentImage}
                    alt={product.name}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <ProductImagePlaceholder />
                )}
              </div>

              {hasDiscount && (
                <span className="absolute left-5 top-5 rounded-full bg-lime px-4 py-2 text-[10px] font-black uppercase tracking-wider text-ink">
                  Save {discountPercentage}%
                </span>
              )}

              {!isInStock && (
                <span className="absolute inset-0 flex items-center justify-center bg-black/40 text-sm font-black uppercase tracking-[2px] text-white">
                  Out of stock
                </span>
              )}

              <span className="absolute bottom-5 right-5 rounded-full bg-white/90 px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-ink">
                {images.length > 0
                  ? `${selectedImage + 1} / ${images.length}`
                  : "Product image"}
              </span>
            </div>

            {/* THUMBNAILS */}
            {images.length > 1 && (
              <div className="mt-4 grid grid-cols-4 gap-3 sm:grid-cols-5">
                {images.map((image, index) => (
                  <button
                    key={image._id || image.publicId || index}
                    onClick={() => setSelectedImage(index)}
                    className={`aspect-square overflow-hidden rounded-2xl bg-white transition ${
                      selectedImage === index
                        ? "ring-2 ring-ink ring-offset-2"
                        : "opacity-70 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={image.url}
                      alt={`${product.name} view ${index + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            {/* PRODUCT INFORMATION BOXES */}
            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="flex items-center gap-3 rounded-2xl bg-white p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-lime">
                  <ShieldCheck size={19} />
                </div>

                <div>
                  <p className="text-[10px] font-black uppercase tracking-wider">
                    Marketplace
                  </p>
                  <p className="mt-1 text-[10px] text-body">
                    Seller-listed product
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-2xl bg-white p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-lime">
                  <ShoppingBag size={19} />
                </div>

                <div>
                  <p className="text-[10px] font-black uppercase tracking-wider">
                    Easy shopping
                  </p>
                  <p className="mt-1 text-[10px] text-body">
                    Browse and compare
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* PRODUCT INFORMATION */}
          <div className="lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-[26px] bg-white p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="rounded-full bg-page px-4 py-2 text-[10px] font-black uppercase tracking-[1.5px] text-body">
                  {product.category || "Marketplace"}
                </span>

                {product.condition && (
                  <span className="rounded-full bg-lime px-4 py-2 text-[10px] font-black uppercase tracking-wider text-ink">
                    {product.condition}
                  </span>
                )}
              </div>

              <p className="mt-7 text-[10px] font-bold uppercase tracking-[2px] text-body">
                {product.brand || "Discover this product"}
              </p>

              <h1 className="mt-3 text-3xl font-black leading-tight tracking-tight text-ink sm:text-4xl">
                {product.name}
              </h1>

              <div className="mt-6 flex flex-wrap items-end gap-3">
                <span className="text-2xl font-black tracking-tight sm:text-3xl">
                  {formatPrice(product.price)}
                </span>

                {hasDiscount && (
                  <span className="pb-1 text-sm text-muted line-through">
                    {formatPrice(product.compareAtPrice)}
                  </span>
                )}

                {hasDiscount && (
                  <span className="mb-1 rounded-full bg-lime px-3 py-1 text-[10px] font-black text-ink">
                    SAVE {discountPercentage}%
                  </span>
                )}
              </div>

              <div className="mt-7 flex items-center gap-3 border-y border-gray-100 py-5">
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    isInStock ? "bg-green-500" : "bg-red-500"
                  }`}
                />

                <p className="text-xs font-bold">
                  {isInStock
                    ? "In stock"
                    : "Currently out of stock"}
                </p>

                {isInStock && (
                  <span className="text-xs text-body">
                    ({product.stock} available)
                  </span>
                )}
              </div>

              {/* SHORT DESCRIPTION */}
              <div className="py-6">
                <h2 className="text-xs font-black uppercase tracking-[1.5px]">
                  Product overview
                </h2>

                <p className="mt-3 whitespace-pre-line text-sm leading-7 text-body">
                  {product.description ||
                    "No product description has been provided."}
                </p>
              </div>

              {/* QUANTITY */}
              {isInStock && (
                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-gray-100 py-6">
                  <div>
                    <p className="text-xs font-black uppercase tracking-wider">
                      Quantity
                    </p>
                    <p className="mt-1 text-[10px] text-body">
                      Select how many you need
                    </p>
                  </div>

                  <div className="flex items-center gap-4 rounded-full bg-page p-1.5">
                    <button
                      onClick={() =>
                        handleQuantityChange(quantity - 1)
                      }
                      disabled={quantity <= 1}
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-white transition hover:bg-lime disabled:opacity-40"
                    >
                      <Minus size={15} />
                    </button>

                    <span className="min-w-5 text-center text-sm font-black">
                      {quantity}
                    </span>

                    <button
                      onClick={() =>
                        handleQuantityChange(quantity + 1)
                      }
                      disabled={quantity >= product.stock}
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-white transition hover:bg-lime disabled:opacity-40"
                    >
                      <Plus size={15} />
                    </button>
                  </div>
                </div>
              )}

              {/* TOTAL */}
              {isInStock && (
                <div className="flex items-center justify-between rounded-2xl bg-page p-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-body">
                    Subtotal
                  </span>

                  <span className="text-lg font-black">
                    {formatPrice(product.price * quantity)}
                  </span>
                </div>
              )}

              {/* CART NOTICE */}
              {notice && (
                <div className="mt-5 flex items-start gap-3 rounded-2xl bg-lime/20 p-4">
                  <Check size={17} className="mt-0.5 shrink-0" />
                  <p className="flex-1 text-xs font-semibold leading-5">
                    {notice}
                  </p>

                  <button
                    onClick={() => setNotice("")}
                    aria-label="Dismiss message"
                  >
                    <X size={15} />
                  </button>
                </div>
              )}

              {/* ACTION BUTTONS */}
              <div className="mt-6 grid gap-3">
                <button
                  onClick={handleAddToCart}
                  disabled={!isInStock || addingToCart}
                  className="flex min-h-14 items-center justify-center gap-3 rounded-full bg-ink px-6 py-4 text-xs font-black uppercase tracking-wider text-white transition hover:bg-soft-black disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ShoppingCart size={18} />
                  {addingToCart
                    ? "Adding..."
                    : isInStock
                      ? "Add to cart"
                      : "Out of stock"}
                </button>

                <button
                  onClick={handleBuyNow}
                  disabled={!isInStock}
                  className="flex min-h-14 items-center justify-center gap-3 rounded-full bg-lime px-6 py-4 text-xs font-black uppercase tracking-wider text-ink transition hover:bg-[#d1ef00] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Buy now
                  <ArrowRight size={18} />
                </button>
              </div>

              {/* SELLER */}
              <div className="mt-7 border-t border-gray-100 pt-6">
                <p className="mb-4 text-[10px] font-black uppercase tracking-[1.5px] text-body">
                  Sold by
                </p>

                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-page">
                    <Store size={21} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-black">
                      {product.seller?.fullName || "MarketHub Seller"}
                    </p>
                    <p className="mt-1 text-[10px] text-body">
                      MarketHub marketplace seller
                    </p>
                  </div>
                </div>
              </div>

              {product.sku && (
                <p className="mt-6 text-[10px] text-body">
                  Product SKU:{" "}
                  <span className="font-bold text-ink">
                    {product.sku}
                  </span>
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* PRODUCT SPECIFICATIONS */}
      <section className="container-main pb-12">
        <div className="rounded-[26px] bg-white p-6 sm:p-9">
          <p className="text-[10px] font-bold uppercase tracking-[2px] text-body">
            More about this item
          </p>

          <h2 className="mt-2 font-display text-4xl">
            PRODUCT INFORMATION.
          </h2>

          <div className="mt-7 divide-y divide-gray-100">
            {[
              ["Product name", product.name],
              ["Category", product.category || "Not specified"],
              ["Brand", product.brand || "Not specified"],
              ["Condition", product.condition || "Not specified"],
              ["SKU", product.sku || "Not specified"],
              [
                "Availability",
                isInStock ? `${product.stock} available` : "Out of stock",
              ],
            ].map(([label, value]) => (
              <div
                key={label}
                className="grid grid-cols-2 gap-4 py-4 text-sm"
              >
                <span className="text-body">{label}</span>
                <span className="break-words text-right font-bold text-ink">
                  {value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* RELATED PRODUCTS */}
      {relatedProducts.length > 0 && (
        <section className="container-main pb-16 md:pb-20">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="mb-2 text-[10px] font-bold uppercase tracking-[2px] text-body">
                Keep exploring
              </p>

              <h2 className="font-display text-4xl sm:text-5xl">
                YOU MAY ALSO LIKE.
              </h2>

              <p className="mt-3 text-sm text-body">
                More products from the {product.category} category.
              </p>
            </div>

            <Link
              to={`/shop?category=${encodeURIComponent(product.category || "")}`}
              className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-wider transition hover:text-body"
            >
              View category
              <ArrowRight size={17} />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
            {relatedProducts.map((item) => (
              <RelatedProductCard key={item._id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default ProductDetails;
