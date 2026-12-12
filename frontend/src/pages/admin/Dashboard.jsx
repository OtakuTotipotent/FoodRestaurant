import { useCallback, useEffect, useState } from "react";

import {
  FaBoxOpen,
  FaTriangleExclamation,
  FaClipboardList,
  FaClock,
  FaUsers,
  FaMoneyBillWave,
  FaRotateRight,
} from "react-icons/fa6";

import { getDashboardStats } from "../../api/admin";

import StatCard from "../../components/admin/StatCard";
import StatusBadge from "../../components/admin/StatusBadge";

import { formatPrice } from "../../utils/productPricing";
import { getApiErrorMessage } from "../../utils/apiError";

const statusBarStyles = {
  Pending: "bg-yellow-500",
  Confirmed: "bg-blue-500",
  Preparing: "bg-orange-500",
  Delivered: "bg-green-600",
  Cancelled: "bg-red-500",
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

const Dashboard = () => {
  const [dashboard, setDashboard] = useState(null);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [reloadKey, setReloadKey] = useState(0);

  const refetch = useCallback(() => {
    setReloadKey((current) => current + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    const fetchDashboard = async () => {
      setIsLoading(true);
      setError("");

      try {
        const response = await getDashboardStats({
          signal: controller.signal,
        });

        if (!response.dashboard) {
          throw new Error("Invalid dashboard response.");
        }

        if (!controller.signal.aborted) {
          setDashboard(response.dashboard);
        }
      } catch (error) {
        if (controller.signal.aborted || error.code === "ERR_CANCELED") {
          return;
        }

        setError(
          getApiErrorMessage(error, "Unable to load dashboard statistics."),
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    fetchDashboard();

    return () => controller.abort();
  }, [reloadKey]);

  const summary = dashboard?.summary;
  const totalStatusCount =
    dashboard?.ordersByStatus?.reduce((total, item) => total + item.count, 0) ||
    0;

  const statCards = [
    {
      title: "Total products",
      value: summary?.totalProducts ?? 0,
      caption: `${summary?.availableProducts ?? 0} currently available`,
      icon: FaBoxOpen,
    },
    {
      title: "Low stock",
      value: summary?.lowStockProducts ?? 0,
      caption: "Five or fewer units remaining",
      icon: FaTriangleExclamation,
      iconStyle:
        "bg-yellow-100 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-300",
    },
    {
      title: "Total orders",
      value: summary?.totalOrders ?? 0,
      caption: `${summary?.pendingOrders ?? 0} awaiting confirmation`,
      icon: FaClipboardList,
    },
    {
      title: "Processing orders",
      value: summary?.processingOrders ?? 0,
      caption: "Confirmed or being prepared",
      icon: FaClock,
      iconStyle:
        "bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300",
    },
    {
      title: "Customers",
      value: summary?.totalCustomers ?? 0,
      caption: "Registered customer accounts",
      icon: FaUsers,
      iconStyle:
        "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
    },
    {
      title: "Delivered revenue",
      value: formatPrice(summary?.deliveredRevenue ?? 0),
      caption: "Revenue from delivered orders only",
      icon: FaMoneyBillWave,
    },
  ];

  return (
    <div className="grid gap-7">
      {/* Page heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-green-600">Overview</p>

          <h1 className="mt-1 text-2xl font-bold text-blue-950 dark:text-white sm:text-3xl">
            Dashboard
          </h1>

          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Your restaurant's operational overview.
          </p>
        </div>

        <button
          type="button"
          onClick={refetch}
          disabled={isLoading}
          className="inline-flex items-center gap-2 rounded-md border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-600 transition hover:border-green-600 hover:text-green-600 disabled:opacity-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
        >
          <FaRotateRight className={isLoading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300"
        >
          {error}

          <button
            type="button"
            onClick={refetch}
            className="font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Statistics */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {statCards.map((card) => (
          <StatCard
            key={card.title}
            {...card}
            value={isLoading && !dashboard ? "—" : card.value}
          />
        ))}
      </section>

      {/* Inventory alert */}
      {!isLoading && summary?.lowStockProducts > 0 && (
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-yellow-200 bg-yellow-50 p-4 dark:border-yellow-900 dark:bg-yellow-950/30">
          <div className="flex items-center gap-3">
            <FaTriangleExclamation className="shrink-0 text-yellow-600 dark:text-yellow-400" />

            <div>
              <p className="font-semibold text-yellow-900 dark:text-yellow-300">
                Inventory needs attention
              </p>

              <p className="mt-1 text-xs text-yellow-800 dark:text-yellow-400">
                {summary.lowStockProducts} product variants have five or fewer
                units remaining.
              </p>
            </div>
          </div>
        </section>
      )}

      {dashboard && (
        <div className="grid items-start gap-6 xl:grid-cols-2">
          {/* Order status distribution */}
          <section className="rounded-lg border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-900">
            <div className="mb-6">
              <h2 className="font-semibold text-blue-950 dark:text-white">
                Order status
              </h2>

              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                Distribution across all orders
              </p>
            </div>

            <div className="grid gap-5">
              {dashboard.ordersByStatus.map((item) => {
                const percentage =
                  totalStatusCount > 0
                    ? (item.count / totalStatusCount) * 100
                    : 0;

                return (
                  <div key={item.status}>
                    <div className="mb-2 flex items-center justify-between">
                      <StatusBadge status={item.status} />

                      <span className="text-sm font-semibold text-blue-950 dark:text-white">
                        {item.count}
                      </span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                      <div
                        className={`h-full rounded-full transition-all ${
                          statusBarStyles[item.status]
                        }`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Best-selling products */}
          <section className="rounded-lg border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-900">
            <h2 className="font-semibold text-blue-950 dark:text-white">
              Best-selling products
            </h2>

            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              Based on delivered order quantities
            </p>

            <div className="mt-5 overflow-x-auto">
              {dashboard.bestSellingProducts.length > 0 ? (
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 text-xs text-gray-500 dark:border-gray-700">
                      <th className="pb-3 font-semibold">Product</th>
                      <th className="pb-3 text-right font-semibold">Units</th>
                      <th className="pb-3 text-right font-semibold">Revenue</th>
                    </tr>
                  </thead>

                  <tbody>
                    {dashboard.bestSellingProducts.map((item) => (
                      <tr
                        key={`${item.productId}-${item.size}`}
                        className="border-b border-gray-100 last:border-0 dark:border-gray-800"
                      >
                        <td className="py-3">
                          <p className="font-semibold text-blue-950 dark:text-white">
                            {item.title}
                          </p>

                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {item.size}
                          </p>
                        </td>

                        <td className="py-3 text-right font-medium text-blue-950 dark:text-white">
                          {item.unitsSold}
                        </td>

                        <td className="py-3 text-right font-semibold text-green-600">
                          {formatPrice(item.revenue)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">
                  No delivered product sales recorded yet.
                </p>
              )}
            </div>
          </section>
        </div>
      )}

      {/* Recent orders */}
      <section className="rounded-lg border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-900">
        <h2 className="font-semibold text-blue-950 dark:text-white">
          Recent orders
        </h2>

        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
          Latest eight customer orders
        </p>

        {dashboard?.recentOrders?.length > 0 ? (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-162.5 text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-xs text-gray-500 dark:border-gray-700">
                  <th className="pb-3 font-semibold">Order</th>
                  <th className="pb-3 font-semibold">Customer</th>
                  <th className="pb-3 font-semibold">Date</th>
                  <th className="pb-3 font-semibold">Status</th>
                  <th className="pb-3 text-right font-semibold">Bill</th>
                </tr>
              </thead>

              <tbody>
                {dashboard.recentOrders.map((order) => (
                  <tr
                    key={order._id}
                    className="border-b border-gray-100 last:border-0 dark:border-gray-800"
                  >
                    <td className="py-4 font-semibold text-blue-950 dark:text-white">
                      #{String(order._id).slice(-8).toUpperCase()}
                    </td>

                    <td className="py-4 text-gray-600 dark:text-gray-300">
                      {order.delivery?.customerName ||
                        order.user?.fullname ||
                        "Customer"}
                    </td>

                    <td className="py-4 text-gray-500 dark:text-gray-400">
                      {formatDate(order.createdAt)}
                    </td>

                    <td className="py-4">
                      <StatusBadge status={order.status} />
                    </td>

                    <td className="py-4 text-right font-semibold text-green-600">
                      {formatPrice(order.bill)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="py-10 text-center text-sm text-gray-500 dark:text-gray-400">
            No orders have been placed yet.
          </p>
        )}
      </section>
    </div>
  );
};

export default Dashboard;
