import ProductImage from "../common/ProductImage";
import { formatPrice } from "../../utils/productPricing";
import PrimaryButton from "../common/PrimaryButton";

const statusStyles = {
  Pending:
    "bg-yellow-100 text-yellow-800 dark:bg-yellow-950/50 dark:text-yellow-300",

  Confirmed: "bg-blue-100 text-blue-800 dark:bg-blue-950/50 dark:text-blue-300",

  Preparing:
    "bg-orange-100 text-orange-800 dark:bg-orange-950/50 dark:text-orange-300",

  "Ready for Pickup":
    "bg-purple-100 text-purple-800 dark:bg-purple-950/50 dark:text-purple-300",
  Delivered:
    "bg-green-100 text-green-800 dark:bg-green-950/50 dark:text-green-300",
  Completed:
    "bg-green-100 text-green-800 dark:bg-green-950/50 dark:text-green-300",

  Cancelled: "bg-red-100 text-red-800 dark:bg-red-950/50 dark:text-red-300",
};

const formatOrderDate = (date) => {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return new Intl.DateTimeFormat("en-PK", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(parsedDate);
};

const OrderCard = ({ order, onCancel, isCancelling, onPay, isPaying }) => {
  const paymentPending =
    order.payment?.method === "online" && order.payment?.status !== "paid";
  const checkoutActive = Boolean(
    order.payment?.expiresAt && new Date(order.payment.expiresAt) > new Date(),
  );
  const canCancel =
    order.status === "Pending" &&
    order.payment?.status !== "paid" &&
    !checkoutActive;
  return (
    <article className="overflow-hidden rounded-lg border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900">
      {/* Order header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 bg-gray-50 px-5 py-4 dark:border-gray-700 dark:bg-gray-800">
        <div>
          <p className="text-xs font-semibold uppercase text-gray-500 dark:text-gray-400">
            Order reference
          </p>

          <p className="mt-1 font-semibold text-gray-900 dark:text-white">
            #{order.orderNumber || String(order._id).slice(-8).toUpperCase()}
          </p>

          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            {formatOrderDate(order.createdAt)}
          </p>

          {order.deliveredAt && (
            <p className="mt-1 text-xs text-green-600">
              {order.fulfillmentType === "pickup" ? "Collected" : "Delivered"}:{" "}
              {formatOrderDate(order.deliveredAt)}
              {order.deliveredAtEstimated && " (estimated)"}
            </p>
          )}
        </div>

        <span
          className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
            statusStyles[order.status] || "bg-gray-100 text-gray-700"
          }`}
        >
          {order.status}
        </span>
      </div>

      {/* Order items */}
      <div className="grid gap-4 p-5">
        {order.items?.map((item, index) => (
          <div
            key={`${item.productId}-${index}`}
            className="flex items-center gap-3"
          >
            <ProductImage
              src={item.image}
              alt={item.title}
              className="h-16 w-16 shrink-0 rounded-md"
            />

            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-gray-900 dark:text-white">
                {item.title}
              </h3>

              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                {item.size} × {item.quantity}
              </p>

              <p className="text-xs text-gray-500 dark:text-gray-400">
                {formatPrice(item.price)} each
              </p>
            </div>

            <span className="shrink-0 text-sm font-semibold text-green-600">
              {formatPrice(item.lineTotal)}
            </span>
          </div>
        ))}
      </div>

      {/* Delivery information */}
      <div className="mx-5 border-t border-gray-200 pt-4 dark:border-gray-700">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
          {order.fulfillmentType === "pickup"
            ? "Pickup details"
            : "Delivery details"}
        </h3>

        <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
          {order.delivery?.customerName}
        </p>

        <p className="text-sm text-gray-600 dark:text-gray-300">
          {order.delivery?.phone}
        </p>

        {order.delivery?.address && (
          <p className="mt-1 text-sm leading-5 text-gray-500 dark:text-gray-400">
            {order.delivery.address}
          </p>
        )}
        {order.scheduledFor && (
          <p className="mt-2 text-xs font-medium text-green-700 dark:text-green-400">
            Scheduled: {formatOrderDate(order.scheduledFor)}
          </p>
        )}
        <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
          {order.fulfillmentType === "pickup"
            ? "Takeaway / pickup"
            : "Home delivery"}{" "}
          ·{" "}
          {order.payment?.method === "online"
            ? "Online payment"
            : order.fulfillmentType === "pickup"
              ? "Cash on pickup"
              : "Cash on delivery"}{" "}
          · Payment {order.payment?.status || "pending"}
        </p>

        {order.delivery?.message && (
          <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
            Note: {order.delivery.message}
          </p>
        )}
        {order.payment?.refundStatus === "pending" && (
          <p
            role="alert"
            className="mt-3 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-300"
          >
            Payment received after cancellation. A refund must be processed by
            FoodRest.
          </p>
        )}
      </div>

      {/* Order footer */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 bg-gray-50 px-5 py-4 dark:bg-gray-800">
        <div>
          <p className="text-xs text-gray-500 dark:text-gray-400">Total bill</p>

          <p className="text-lg font-bold text-green-600">
            {formatPrice(order.bill)}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {paymentPending && order.status === "Pending" && (
            <PrimaryButton
              type="button"
              size="sm"
              loading={isPaying}
              onClick={() => onPay(order)}
            >
              {isPaying ? "Opening payment…" : "Pay online"}
            </PrimaryButton>
          )}
          {canCancel && (
            <button
              type="button"
              disabled={isCancelling}
              onClick={() => onCancel(order)}
              className="rounded-md border border-red-300 px-4 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-900 dark:hover:bg-red-950/30"
            >
              {isCancelling ? "Cancelling..." : "Cancel order"}
            </button>
          )}
        </div>
      </div>
    </article>
  );
};

export default OrderCard;
