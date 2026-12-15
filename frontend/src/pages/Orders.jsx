import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { cancelOrder, getMyOrders, retryOrderPayment } from "../api/order";

import OrderCard from "../components/orders/OrderCard";

import { getApiErrorMessage } from "../utils/apiError";

const PAGE_SIZE = 5;

const Orders = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    total: 0,
    totalPages: 0,
  });

  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(location.state?.successMessage || "");
  const [retryKey, setRetryKey] = useState(0);

  const [cancellingId, setCancellingId] = useState(null);
  const [payingId, setPayingId] = useState(null);

  // Remove navigation state after displaying the success notice
  useEffect(() => {
    if (location.state?.successMessage) {
      navigate(location.pathname, {
        replace: true,
        state: null,
      });
    }
  }, [location.pathname, location.state, navigate]);

  // Fetch paginated order history
  useEffect(() => {
    const controller = new AbortController();

    const fetchOrders = async () => {
      setIsLoading(true);
      setError("");

      try {
        const response = await getMyOrders(
          {
            page,
            limit: PAGE_SIZE,
          },
          {
            signal: controller.signal,
          },
        );

        if (controller.signal.aborted) return;

        setOrders(response.orders || []);
        setPagination(response.pagination);
      } catch (error) {
        if (controller.signal.aborted || error.code === "ERR_CANCELED") {
          return;
        }

        setError(
          getApiErrorMessage(error, "Unable to load your order history."),
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    fetchOrders();

    return () => controller.abort();
  }, [page, retryKey]);

  // Cancel a pending order
  const handleCancelOrder = async (order) => {
    const confirmed = window.confirm(
      `Are you sure you want to cancel order #${String(order._id).slice(-8)}?`,
    );

    if (!confirmed) return;

    setCancellingId(order._id);
    setError("");

    try {
      const response = await cancelOrder(order._id);

      setOrders((currentOrders) =>
        currentOrders.map((currentOrder) =>
          currentOrder._id === order._id ? response.order : currentOrder,
        ),
      );

      setNotice(response.message);
    } catch (error) {
      setError(getApiErrorMessage(error, "Unable to cancel this order."));
    } finally {
      setCancellingId(null);
    }
  };

  const handlePayOrder = async (order) => {
    setPayingId(order._id);
    setError("");
    try {
      const response = await retryOrderPayment(
        order.orderNumber,
        order.delivery?.phone || "",
      );
      window.location.assign(response.checkoutUrl);
    } catch (error) {
      setError(getApiErrorMessage(error, "Unable to restart online payment."));
    } finally {
      setPayingId(null);
    }
  };

  return (
    <section className="mx-auto max-w-5xl px-5 py-8 sm:px-8">
      {/* Heading */}
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">
            Your FoodRest activity
          </p>

          <h1 className="mt-1 text-3xl font-bold text-green-600">My Orders</h1>

          {!isLoading && (
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
              {pagination.total} order
              {pagination.total === 1 ? "" : "s"} placed
            </p>
          )}
        </div>

        <Link
          to="/products"
          className="rounded-md bg-green-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700"
        >
          Explore products
        </Link>
      </div>

      {/* Success notice */}
      {notice && (
        <div
          role="status"
          className="mb-5 rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700 dark:border-green-900 dark:bg-green-950/30 dark:text-green-300"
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

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="mb-5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300"
        >
          {error}
        </div>
      )}

      {/* Loading */}
      {isLoading ? (
        <div className="grid gap-4">
          {Array.from({ length: 2 }, (_, index) => (
            <div
              key={index}
              className="h-72 animate-pulse rounded-lg bg-gray-100 dark:bg-gray-800"
            />
          ))}
        </div>
      ) : error && orders.length === 0 ? (
        <div className="rounded-lg border border-gray-200 bg-gray-50 px-6 py-12 text-center dark:border-gray-700 dark:bg-gray-800">
          <p className="text-sm text-gray-600 dark:text-gray-300">
            Your order history couldn't be loaded.
          </p>

          <button
            type="button"
            onClick={() => setRetryKey((current) => current + 1)}
            className="mt-4 font-semibold text-green-600 hover:underline"
          >
            Try again
          </button>
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 px-6 py-14 text-center dark:border-gray-700 dark:bg-gray-800">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            No orders yet
          </h2>

          <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
            Your FoodRest orders will appear here.
          </p>

          <Link
            to="/products"
            className="mt-6 inline-flex rounded-md bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700"
          >
            Browse menu
          </Link>
        </div>
      ) : (
        <div className="grid gap-5">
          {orders.map((order) => (
            <OrderCard
              key={order._id}
              order={order}
              onCancel={handleCancelOrder}
              isCancelling={cancellingId === order._id}
              onPay={handlePayOrder}
              isPaying={payingId === order._id}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {!isLoading && pagination.totalPages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-4">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((current) => current - 1)}
            className="rounded-md border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-600 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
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
            className="rounded-md border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-600 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
          >
            Next
          </button>
        </div>
      )}
    </section>
  );
};

export default Orders;
