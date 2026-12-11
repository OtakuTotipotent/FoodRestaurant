import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useFormik } from "formik";

import ProductImage from "../components/common/ProductImage";

import { createOrder } from "../api/order";

import orderSchema from "../schemas/order";

import { clearCart } from "../store/cartSlice";

import { formatPrice } from "../utils/productPricing";
import { getApiErrorMessage } from "../utils/apiError";

const fieldClass =
  "w-full rounded-md border border-gray-200 bg-gray-100 px-4 py-3 text-sm text-blue-950 outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-600/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white";

const Checkout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const items = useSelector((state) => state.cart.items);
  const fullname = useSelector((state) => state.user.fullname);

  const [serverError, setServerError] = useState("");

  const itemCount = items.reduce((total, item) => total + item.quantity, 0);

  // This is an estimate only.
  // The backend calculates the authoritative bill.
  const estimatedSubtotal = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );

  const formik = useFormik({
    initialValues: {
      customerName: fullname || "",
      phone: "",
      address: "",
      message: "",
    },

    validationSchema: orderSchema,

    onSubmit: async (values) => {
      setServerError("");

      // Never submit client-side prices or totals.
      const payload = {
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),

        delivery: {
          customerName: values.customerName.trim(),
          phone: values.phone.trim(),
          address: values.address.trim(),
          message: values.message.trim(),
        },
      };

      try {
        const response = await createOrder(payload);

        // Clear only after successful order creation.
        dispatch(clearCart());

        navigate("/orders", {
          replace: true,
          state: {
            successMessage: response.message,
          },
        });
      } catch (error) {
        setServerError(
          getApiErrorMessage(
            error,
            "Unable to place your order. Please try again.",
          ),
        );
      }
    },
  });

  const getFieldError = (field) => {
    return formik.touched[field] && formik.errors[field];
  };

  if (items.length === 0) {
    return (
      <section className="mx-auto my-12 max-w-3xl rounded-lg border border-dashed border-gray-300 bg-gray-50 px-6 py-14 text-center dark:border-gray-700 dark:bg-gray-800">
        <h1 className="text-2xl font-bold text-green-600">
          Your cart is empty
        </h1>

        <p className="mt-3 text-sm text-gray-600 dark:text-gray-300">
          Add some products before proceeding to checkout.
        </p>

        <Link
          to="/products"
          className="mt-6 inline-flex rounded-md bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700"
        >
          Explore products
        </Link>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
      {/* Heading */}
      <div className="mb-8">
        <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">
          Almost there!
        </p>

        <h1 className="mt-1 text-3xl font-bold text-green-600">Checkout</h1>

        <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
          Provide your delivery details to place your order.
        </p>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_350px]">
        {/* Delivery form */}
        <div className="rounded-lg border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-900 sm:p-7">
          <h2 className="text-xl font-semibold text-blue-950 dark:text-white">
            Delivery information
          </h2>

          <form onSubmit={formik.handleSubmit} className="mt-6 grid gap-5">
            {/* Customer name */}
            <div className="grid gap-2">
              <label
                htmlFor="customerName"
                className="text-sm font-semibold text-gray-700 dark:text-gray-200"
              >
                Full name
              </label>

              <input
                id="customerName"
                name="customerName"
                type="text"
                autoComplete="name"
                value={formik.values.customerName}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="Enter your full name"
                className={fieldClass}
                aria-invalid={Boolean(getFieldError("customerName"))}
              />

              {getFieldError("customerName") && (
                <p className="text-xs text-red-500">
                  {formik.errors.customerName}
                </p>
              )}
            </div>

            {/* Phone */}
            <div className="grid gap-2">
              <label
                htmlFor="phone"
                className="text-sm font-semibold text-gray-700 dark:text-gray-200"
              >
                Phone number
              </label>

              <input
                id="phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                value={formik.values.phone}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="03001234567"
                className={fieldClass}
                aria-invalid={Boolean(getFieldError("phone"))}
              />

              {getFieldError("phone") && (
                <p className="text-xs text-red-500">{formik.errors.phone}</p>
              )}
            </div>

            {/* Address */}
            <div className="grid gap-2">
              <label
                htmlFor="address"
                className="text-sm font-semibold text-gray-700 dark:text-gray-200"
              >
                Delivery address
              </label>

              <textarea
                id="address"
                name="address"
                rows={3}
                value={formik.values.address}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="House number, street, area, city..."
                className={`${fieldClass} min-h-24 max-h-48 resize-y overflow-y-auto`}
                aria-invalid={Boolean(getFieldError("address"))}
              />

              {getFieldError("address") && (
                <p className="text-xs text-red-500">{formik.errors.address}</p>
              )}
            </div>

            {/* Additional message */}
            <div className="grid gap-2">
              <label
                htmlFor="message"
                className="text-sm font-semibold text-gray-700 dark:text-gray-200"
              >
                Additional instructions
                <span className="ml-2 font-normal text-gray-400">
                  (Optional)
                </span>
              </label>

              <textarea
                id="message"
                name="message"
                rows={3}
                value={formik.values.message}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="Any special delivery instructions?"
                className={`${fieldClass} min-h-24 max-h-40 resize-y overflow-y-auto`}
                aria-invalid={Boolean(getFieldError("message"))}
              />

              {getFieldError("message") && (
                <p className="text-xs text-red-500">{formik.errors.message}</p>
              )}
            </div>

            {/* Backend errors */}
            {serverError && (
              <div
                role="alert"
                className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300"
              >
                {serverError}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/cart"
                className="rounded-md border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-100 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
              >
                Back to cart
              </Link>

              <button
                type="submit"
                disabled={formik.isSubmitting}
                className="flex-1 rounded-md bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {formik.isSubmitting ? "Placing order..." : "Place order"}
              </button>
            </div>
          </form>
        </div>

        {/* Order summary */}
        <aside className="h-fit rounded-lg border border-gray-200 bg-gray-50 p-5 dark:border-gray-700 dark:bg-gray-800">
          <h2 className="text-lg font-semibold text-blue-950 dark:text-white">
            Order summary
          </h2>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            {itemCount} item{itemCount === 1 ? "" : "s"}
          </p>

          <div className="mt-5 grid max-h-80 gap-4 overflow-y-auto">
            {items.map((item) => (
              <div key={item.productId} className="flex items-center gap-3">
                <ProductImage
                  src={item.image}
                  alt={item.title}
                  className="h-14 w-14 shrink-0 rounded-md"
                />

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-blue-950 dark:text-white">
                    {item.title}
                  </p>

                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {item.size} × {item.quantity}
                  </p>
                </div>

                <span className="shrink-0 text-sm font-semibold text-green-600">
                  {formatPrice(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-5 border-t border-gray-200 pt-4 dark:border-gray-700">
            <div className="flex justify-between gap-3">
              <span className="text-sm text-gray-600 dark:text-gray-300">
                Estimated subtotal
              </span>

              <span className="font-bold text-green-600">
                {formatPrice(estimatedSubtotal)}
              </span>
            </div>

            <p className="mt-3 text-xs leading-5 text-gray-500 dark:text-gray-400">
              The final bill is calculated by FoodRest using current product
              prices and availability. The displayed subtotal is an estimate.
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
};

export default Checkout;
