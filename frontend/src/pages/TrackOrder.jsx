import { useState } from "react";
import { Link } from "react-router-dom";
import { getGuestOrder, retryOrderPayment } from "../api/order";
import { formatPrice } from "../utils/productPricing";
import PrimaryButton from "../components/common/PrimaryButton";

const inputClass =
  "w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-600/20 dark:border-white/10 dark:bg-gray-900 dark:text-white";

const TrackOrder = () => {
  const [orderNumber, setOrderNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [retrying, setRetrying] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setOrder(null);
    setLoading(true);
    try {
      const response = await getGuestOrder(
        orderNumber.trim().toUpperCase(),
        phone.trim(),
      );
      setOrder(response.order);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "No order matches those details.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentRetry = async () => {
    setRetrying(true);
    setError("");
    try {
      const response = await retryOrderPayment(order.orderNumber, phone.trim());
      window.location.assign(response.checkoutUrl);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to restart online payment.",
      );
    } finally {
      setRetrying(false);
    }
  };

  return (
    <section className="mx-auto max-w-3xl px-5 py-12 sm:px-8">
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-gray-950 sm:p-8">
        <p className="text-sm font-semibold text-green-600">Order tracking</p>
        <h1 className="mt-1 text-3xl font-bold text-green-600">
          Track your order
        </h1>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
          Enter the order reference and phone number used during checkout.
        </p>
        <form onSubmit={handleSubmit} className="mt-6 grid gap-4">
          <label className="grid gap-2 text-sm font-medium text-gray-700 dark:text-gray-200">
            Order reference
            <input
              required
              value={orderNumber}
              onChange={(event) => setOrderNumber(event.target.value)}
              placeholder="FR-20261215-ABC123"
              className={inputClass}
            />
          </label>
          <label className="grid gap-2 text-sm font-medium text-gray-700 dark:text-gray-200">
            Phone number
            <input
              required
              type="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="+92 315 4070154"
              className={inputClass}
            />
          </label>
          <PrimaryButton type="submit" block loading={loading}>
            Track order
          </PrimaryButton>
        </form>
        {error && (
          <p
            role="alert"
            className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300"
          >
            {error}
          </p>
        )}
        {order && (
          <div className="mt-6 rounded-xl border border-green-600/30 bg-green-50/60 p-5 dark:bg-green-950/20">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-green-700 dark:text-green-400">
                  {order.orderNumber}
                </p>
                <h2 className="mt-1 text-xl font-bold text-gray-900 dark:text-white">
                  {order.status}
                </h2>
              </div>
              <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold capitalize text-green-700 dark:bg-black/40 dark:text-green-400">
                Payment: {order.payment.status}
              </span>
            </div>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
              {order.fulfillmentType === "pickup" ? "Pickup" : "Home delivery"}
              {order.scheduledFor
                ? ` · Scheduled ${new Date(order.scheduledFor).toLocaleString()}`
                : " · As soon as possible"}
            </p>
            <div className="mt-4 grid gap-2 border-t border-green-600/20 pt-4">
              {order.items.map((item) => (
                <div
                  key={`${item.productId}-${item.size}`}
                  className="flex justify-between gap-3 text-sm"
                >
                  <span className="text-gray-700 dark:text-gray-200">
                    {item.title} ({item.size}) × {item.quantity}
                  </span>
                  <span className="font-semibold text-gray-900 dark:text-white">
                    {formatPrice(item.lineTotal)}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-4 flex justify-between border-t border-green-600/20 pt-4 font-bold">
              <span>Total</span>
              <span className="text-green-700 dark:text-green-400">
                {formatPrice(order.bill)}
              </span>
            </div>
            {order.payment?.refundStatus === "pending" && (
              <p className="mt-3 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-300">
                Payment was received after cancellation. FoodRest needs to
                process a refund.
              </p>
            )}
            {order.payment?.method === "online" &&
              order.payment?.status !== "paid" &&
              order.status === "Pending" && (
                <PrimaryButton
                  type="button"
                  loading={retrying}
                  onClick={handlePaymentRetry}
                  className="mt-4"
                >
                  {retrying ? "Opening payment…" : "Continue online payment"}
                </PrimaryButton>
              )}
            {order.delivery.address && (
              <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
                Delivery address: {order.delivery.address}
              </p>
            )}
          </div>
        )}
        <p className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
          Need help? Contact FoodRest from the{" "}
          <Link
            to="/#contact"
            className="font-semibold text-green-600 hover:underline"
          >
            contact details
          </Link>
          .
        </p>
      </div>
    </section>
  );
};

export default TrackOrder;
