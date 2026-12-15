import { useEffect, useState } from "react";

import { getAllOrders, updateOrderStatus } from "../../api/order";

import StatusBadge from "../../components/admin/StatusBadge";

import { formatPrice } from "../../utils/productPricing";
import { getApiErrorMessage } from "../../utils/apiError";

const PAGE_SIZE = 10;

const STATUSES = [
  "Pending",
  "Confirmed",
  "Preparing",
  "Ready for Pickup",
  "Delivered",
  "Completed",
  "Cancelled",
];

const NEXT_STATUSES = {
  Pending: ["Confirmed", "Cancelled"],
  Confirmed: ["Preparing", "Cancelled"],
  Preparing: ["Ready for Pickup", "Delivered"],
  "Ready for Pickup": ["Completed"],
  Delivered: [],
  Completed: [],
  Cancelled: [],
};

const formatDate = (date) => {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-PK", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(parsedDate);
};

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    total: 0,
    totalPages: 0,
  });

  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("all");

  const [selectedStatuses, setSelectedStatuses] = useState({});
  const [updatingId, setUpdatingId] = useState(null);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [retryKey, setRetryKey] = useState(0);

  // Fetch orders
  useEffect(() => {
    const controller = new AbortController();

    const fetchOrders = async () => {
      setIsLoading(true);
      setError("");

      try {
        const params = {
          page,
          limit: PAGE_SIZE,
          ...(statusFilter !== "all" && {
            status: statusFilter,
          }),
        };

        const response = await getAllOrders(params, {
          signal: controller.signal,
        });

        if (controller.signal.aborted) return;

        setOrders(response.orders || []);
        setPagination(response.pagination);
        setSelectedStatuses({});
      } catch (error) {
        if (controller.signal.aborted || error.code === "ERR_CANCELED") {
          return;
        }

        setError(getApiErrorMessage(error, "Unable to load orders."));
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    fetchOrders();

    return () => controller.abort();
  }, [page, statusFilter, retryKey]);

  // Update order status
  const handleStatusUpdate = async (order) => {
    const nextStatus = selectedStatuses[order._id];

    if (!nextStatus) return;

    if (!NEXT_STATUSES[order.status]?.includes(nextStatus)) {
      return;
    }

    if (
      nextStatus === "Cancelled" &&
      !window.confirm(
        `Cancel order ${order.orderNumber || `#${String(order._id).slice(-8)}`}? Reserved stock will be restored.`,
      )
    ) {
      return;
    }

    setUpdatingId(order._id);
    setError("");
    setNotice("");

    try {
      const response = await updateOrderStatus(order._id, nextStatus);

      setOrders((currentOrders) =>
        currentOrders.map((item) =>
          item._id === order._id ? response.order : item,
        ),
      );

      setSelectedStatuses((current) => ({
        ...current,
        [order._id]: "",
      }));

      setNotice(response.message);
    } catch (error) {
      setError(getApiErrorMessage(error, "Unable to update order status."));
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="grid min-w-0 gap-6">
      {/* Heading */}
      <div>
        <p className="text-sm font-semibold text-gray-900 dark:text-white">
          Operations
        </p>

        <h1 className="mt-1 text-2xl font-bold text-green-600 sm:text-3xl">
          Orders
        </h1>

        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          Review customer orders and manage their progress.
        </p>
      </div>

      {/* Notices */}
      {notice && (
        <div
          role="status"
          className="rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700 dark:border-green-900 dark:bg-green-950/30 dark:text-green-300"
        >
          {notice}

          <button
            type="button"
            onClick={() => setNotice("")}
            className="ml-3 font-semibold underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Errors */}
      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300"
        >
          <span>{error}</span>

          <button
            type="button"
            onClick={() => setRetryKey((current) => current + 1)}
            className="font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Filter and count */}
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <label
            htmlFor="order-status-filter"
            className="shrink-0 text-sm font-semibold text-gray-600 dark:text-gray-300"
          >
            Status
          </label>

          <select
            id="order-status-filter"
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value);
              setPage(1);
            }}
            className="min-w-0 rounded-md border border-gray-200 bg-gray-100 px-3 py-2.5 text-sm text-gray-900 outline-none focus:ring-2 focus:ring-green-600/30 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
          >
            <option value="all">All orders</option>

            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        {!isLoading && (
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {pagination.total} orders
          </p>
        )}
      </div>

      {/* Order list */}
      {isLoading ? (
        <div className="grid gap-4">
          {Array.from({ length: 3 }, (_, index) => (
            <div
              key={index}
              className="h-64 animate-pulse rounded-lg bg-gray-100 dark:bg-gray-800"
            />
          ))}
        </div>
      ) : orders.length > 0 ? (
        <div className="grid min-w-0 gap-4">
          {orders.map((order) => {
            const paymentPending =
              order.payment?.method === "online" &&
              order.payment?.status !== "paid";
            const checkoutActive = Boolean(
              order.payment?.expiresAt &&
              new Date(order.payment.expiresAt) > new Date(),
            );
            const nextStatuses = paymentPending
              ? checkoutActive
                ? []
                : order.status === "Pending"
                  ? ["Cancelled"]
                  : []
              : (NEXT_STATUSES[order.status] || []).filter((status) => {
                  if (order.status === "Preparing")
                    return (
                      status ===
                        (order.fulfillmentType === "pickup"
                          ? "Ready for Pickup"
                          : "Delivered") || status === "Cancelled"
                    );
                  return true;
                });

            const selectedStatus = selectedStatuses[order._id] || "";

            return (
              <article
                key={order._id}
                className="grid min-w-0 gap-4 rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900 sm:p-5"
              >
                {/* Order heading */}
                <div className="flex min-w-0 flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-4 dark:border-gray-800">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-green-600">
                      Order{" "}
                      {order.orderNumber ||
                        `#${String(order._id).slice(-8).toUpperCase()}`}
                    </p>

                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      {formatDate(order.createdAt)}
                    </p>
                  </div>

                  <StatusBadge status={order.status} />
                </div>

                {/* Customer and delivery */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                      Customer
                    </p>

                    <p className="mt-2 wrap-break-word text-sm font-semibold text-gray-900 dark:text-white">
                      {order.delivery?.customerName ||
                        order.user?.fullname ||
                        "Customer"}
                    </p>

                    <p className="mt-1 wrap-break-word text-sm text-gray-500 dark:text-gray-400">
                      {order.delivery?.phone}
                    </p>
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                      {order.fulfillmentType === "pickup"
                        ? "Pickup order"
                        : "Delivery address"}
                    </p>

                    <p className="mt-2 wrap-break-word text-sm text-gray-600 dark:text-gray-300">
                      {order.fulfillmentType === "pickup"
                        ? "Customer will collect this order."
                        : order.delivery?.address || "Address not provided"}
                    </p>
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
                    {order.scheduledFor && (
                      <p className="mt-1 text-xs font-medium text-green-700 dark:text-green-400">
                        Scheduled: {formatDate(order.scheduledFor)}
                      </p>
                    )}
                    {paymentPending && checkoutActive && (
                      <p className="mt-1 text-xs font-medium text-amber-700 dark:text-amber-400">
                        Awaiting payment. Checkout expires:{" "}
                        {formatDate(order.payment.expiresAt)}
                      </p>
                    )}
                    {order.payment?.refundStatus === "pending" && (
                      <p className="mt-2 text-xs font-semibold text-amber-700 dark:text-amber-400">
                        Refund required: process this payment through the
                        Safepay dashboard.
                      </p>
                    )}

                    {order.delivery?.message && (
                      <p className="mt-1 wrap-break-word text-xs text-gray-500 dark:text-gray-400">
                        Note: {order.delivery.message}
                      </p>
                    )}
                  </div>
                </div>

                {/* Items */}
                <div className="grid gap-2 rounded-md bg-gray-50 p-3 dark:bg-gray-800">
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                    Ordered items
                  </p>

                  {order.items?.map((item, index) => (
                    <div
                      key={`${item.productId}-${index}`}
                      className="flex min-w-0 items-start justify-between gap-3 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="wrap-break-word font-medium text-gray-900 dark:text-white">
                          {item.title}
                        </p>

                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {item.size} × {item.quantity}
                        </p>
                      </div>

                      <span className="shrink-0 font-medium text-gray-700 dark:text-gray-200">
                        {formatPrice(item.lineTotal)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Footer and status controls */}
                <div className="flex min-w-0 flex-wrap items-end justify-between gap-4 border-t border-gray-100 pt-4 dark:border-gray-800">
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Order total
                    </p>

                    <p className="text-lg font-bold text-green-600">
                      {formatPrice(order.bill)}
                    </p>
                  </div>

                  {nextStatuses.length > 0 ? (
                    <div className="flex w-full flex-wrap gap-2 sm:w-auto">
                      <select
                        aria-label={`Next status for order ${order._id}`}
                        value={selectedStatus}
                        onChange={(event) =>
                          setSelectedStatuses((current) => ({
                            ...current,
                            [order._id]: event.target.value,
                          }))
                        }
                        className="min-w-0 flex-1 rounded-md border border-gray-200 bg-gray-100 px-3 py-2 text-sm text-gray-900 outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white sm:flex-none"
                      >
                        <option value="">Choose action</option>

                        {nextStatuses.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        disabled={!selectedStatus || updatingId === order._id}
                        onClick={() => handleStatusUpdate(order)}
                        className="rounded-md bg-green-600 px-4 py-2 text-sm font-semibold text-white transition hover:scale-[1.02] hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100"
                      >
                        {updatingId === order._id ? "Updating..." : "Update"}
                      </button>
                    </div>
                  ) : (
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {paymentPending && checkoutActive
                        ? "Waiting for online payment"
                        : "No further status actions"}
                    </p>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 px-6 py-14 text-center dark:border-gray-700 dark:bg-gray-800">
          <h2 className="font-semibold text-gray-900 dark:text-white">
            No orders found
          </h2>

          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            There are no orders matching this status.
          </p>
        </div>
      )}

      {/* Pagination */}
      {!isLoading && pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-4">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((current) => current - 1)}
            className="rounded-md border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-600 disabled:opacity-40 dark:border-gray-700 dark:text-gray-300"
          >
            Previous
          </button>

          <span className="text-sm text-gray-600 dark:text-gray-300">
            Page {pagination.page} of {pagination.totalPages}
          </span>

          <button
            type="button"
            disabled={page >= pagination.totalPages}
            onClick={() => setPage((current) => current + 1)}
            className="rounded-md border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-600 disabled:opacity-40 dark:border-gray-700 dark:text-gray-300"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default Orders;
