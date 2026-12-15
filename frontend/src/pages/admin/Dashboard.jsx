import { useCallback, useEffect, useState } from "react";

import {
  FaBoxOpen,
  FaTriangleExclamation,
  FaClipboardList,
  FaClock,
  FaUsers,
  FaRotateRight,
  FaDollarSign,
} from "react-icons/fa6";

import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  LineChart,
  Line,
  Legend,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import { getDashboardStats } from "../../api/admin";
import useAdminAnalytics from "../../hooks/useAdminAnalytics";

import StatCard from "../../components/admin/StatCard";
import StatusBadge from "../../components/admin/StatusBadge";

import { formatPrice } from "../../utils/productPricing";
import { getApiErrorMessage } from "../../utils/apiError";
import { useTheme } from "../../context/ThemeContext";

const STATUS_COLORS = {
  Pending: "#EAB308",
  Confirmed: "#3B82F6",
  Preparing: "#F97316",
  "Ready for Pickup": "#A855F7",
  Delivered: "#16A34A",
  Completed: "#15803D",
  Cancelled: "#EF4444",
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

const formatOrderNumber = (order) =>
  order?.orderNumber ||
  `#${String(order?._id || "")
    .slice(-8)
    .toUpperCase()}`;

const formatChartDate = (date) => {
  return new Intl.DateTimeFormat("en-PK", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
};

const Dashboard = () => {
  const { isDarkMode } = useTheme();
  const [dashboard, setDashboard] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [analyticsPeriod, setAnalyticsPeriod] = useState("30d");

  const {
    analytics,
    isLoading: analyticsLoading,
    error: analyticsError,
    refetch: refetchAnalytics,
  } = useAdminAnalytics(analyticsPeriod);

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

  const chartTextColor = isDarkMode ? "#D1D5DB" : "#4B5563";
  const chartGridColor = isDarkMode ? "#374151" : "#E5E7EB";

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
      caption: "Confirmed, being prepared or ready for pickup",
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
      title: "Fulfilled revenue",
      value: formatPrice(summary?.deliveredRevenue ?? 0),
      caption: "Revenue from delivered and collected orders",
      icon: FaDollarSign,
    },
  ];

  const ordersByStatus = dashboard?.ordersByStatus || [];

  const totalStatusCount = ordersByStatus.reduce(
    (total, item) => total + item.count,
    0,
  );

  const topProducts = (dashboard?.bestSellingProducts || []).map((item) => ({
    ...item,
    label:
      item.title.length > 16
        ? `${item.title.slice(0, 16)}… (${item.size})`
        : `${item.title} (${item.size})`,
  }));

  return (
    <div className="grid w-full min-w-0 gap-5 sm:gap-7">
      {/* Heading */}
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-gray-900 dark:text-white">
            Overview
          </p>

          <h1 className="mt-1 text-2xl font-bold text-green-600 sm:text-3xl">
            Dashboard
          </h1>

          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Your restaurant's operational overview.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <select
            value={analyticsPeriod}
            onChange={(event) => setAnalyticsPeriod(event.target.value)}
            aria-label="Sales analytics period"
            className="rounded-md border border-gray-200 bg-white px-3 py-2.5 text-sm font-medium text-gray-600 outline-none focus:border-green-600 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
          </select>

          <button
            type="button"
            onClick={() => {
              refetch();
              refetchAnalytics();
            }}
            disabled={isLoading}
            className="inline-flex shrink-0 items-center gap-2 rounded-md border border-gray-200 bg-white px-3 py-2.5 text-sm font-semibold text-gray-600 transition hover:border-green-600/50 hover:text-green-600 disabled:opacity-50 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200 sm:px-4"
          >
            <FaRotateRight className={isLoading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="flex min-w-0 flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300"
        >
          <p className="min-w-0 wrap-break-word">{error}</p>

          <button
            type="button"
            onClick={refetch}
            className="shrink-0 font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Statistics */}
      <section className="grid min-w-0 grid-cols-1 gap-3 min-[420px]:grid-cols-2 xl:grid-cols-3 sm:gap-4">
        {statCards.map((card) => (
          <StatCard
            key={card.title}
            {...card}
            value={isLoading && !dashboard ? "—" : card.value}
          />
        ))}
      </section>

      {/* Inventory alert */}
      {!isLoading &&
        (summary?.lowStockProducts > 0 || summary?.outOfStockProducts > 0) && (
          <section className="flex min-w-0 items-start gap-3 rounded-lg border border-yellow-200 bg-yellow-50 p-4 dark:border-yellow-900 dark:bg-yellow-950/30">
            <FaTriangleExclamation className="mt-0.5 shrink-0 text-yellow-600 dark:text-yellow-400" />

            <div className="min-w-0">
              <p className="font-semibold text-yellow-900 dark:text-yellow-300">
                Inventory needs attention
              </p>

              <p className="mt-1 wrap-break-word text-xs text-yellow-800 dark:text-yellow-400">
                {summary.lowStockProducts} low-stock variants and{" "}
                {summary.outOfStockProducts} unavailable or out-of-stock
                variants.
              </p>
            </div>
          </section>
        )}

      {/* Charts */}
      {dashboard && (
        <section className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-2">
          {/* Order status doughnut */}
          <article className="min-w-0 overflow-hidden rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900 sm:p-5">
            <div className="mb-4">
              <h2 className="font-semibold text-green-600">Order status</h2>

              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                Distribution across all orders
              </p>
            </div>

            {totalStatusCount > 0 ? (
              <>
                <div className="mx-auto h-60 w-full max-w-md min-w-0">
                  <PieChart
                    responsive
                    style={{ width: "100%", height: "100%" }}
                  >
                    <Pie
                      data={ordersByStatus}
                      dataKey="count"
                      nameKey="status"
                      innerRadius="58%"
                      outerRadius="82%"
                      paddingAngle={3}
                      stroke="none"
                    >
                      {ordersByStatus.map((item) => (
                        <Cell
                          key={item.status}
                          fill={STATUS_COLORS[item.status] || "#9CA3AF"}
                        />
                      ))}
                    </Pie>

                    <Tooltip
                      contentStyle={{
                        backgroundColor: isDarkMode ? "#111827" : "#FFFFFF",
                        border: `1px solid ${chartGridColor}`,
                        borderRadius: "8px",
                        color: chartTextColor,
                      }}
                      formatter={(value, name) => [value, name]}
                    />
                  </PieChart>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-3 sm:grid-cols-3">
                  {ordersByStatus.map((item) => (
                    <div
                      key={item.status}
                      className="flex min-w-0 items-center gap-2"
                    >
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{
                          backgroundColor:
                            STATUS_COLORS[item.status] || "#9CA3AF",
                        }}
                      />

                      <div className="min-w-0">
                        <p className="truncate text-xs text-gray-500 dark:text-gray-400">
                          {item.status}
                        </p>

                        <p className="text-sm font-semibold text-gray-900 dark:text-white">
                          {item.count}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="flex h-60 items-center justify-center text-center text-sm text-gray-500 dark:text-gray-400">
                No order data available yet.
              </div>
            )}
          </article>

          {/* Best-selling products */}
          <article className="min-w-0 overflow-hidden rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900 sm:p-5">
            <div className="mb-4">
              <h2 className="font-semibold text-green-600">
                Best-selling products
              </h2>

              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                Based on delivered order quantities
              </p>
            </div>

            {topProducts.length > 0 ? (
              <div
                className="w-full min-w-0"
                style={{
                  height: Math.max(230, topProducts.length * 58),
                }}
              >
                <BarChart
                  data={topProducts}
                  layout="vertical"
                  responsive
                  style={{ width: "100%", height: "100%" }}
                  margin={{
                    top: 5,
                    right: 12,
                    bottom: 5,
                    left: 0,
                  }}
                >
                  <CartesianGrid
                    stroke={chartGridColor}
                    strokeDasharray="3 3"
                    horizontal={false}
                  />

                  <XAxis
                    type="number"
                    allowDecimals={false}
                    tick={{ fill: chartTextColor, fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                  />

                  <YAxis
                    type="category"
                    dataKey="label"
                    width={112}
                    tick={{ fill: chartTextColor, fontSize: 10 }}
                    tickLine={false}
                    axisLine={false}
                  />

                  <Tooltip
                    contentStyle={{
                      backgroundColor: isDarkMode ? "#111827" : "#FFFFFF",
                      border: `1px solid ${chartGridColor}`,
                      borderRadius: "8px",
                      color: chartTextColor,
                    }}
                    formatter={(value) => [value, "Units sold"]}
                  />

                  <Bar
                    dataKey="unitsSold"
                    name="Units sold"
                    fill="#16A34A"
                    radius={[0, 6, 6, 0]}
                    maxBarSize={24}
                  />
                </BarChart>
              </div>
            ) : (
              <div className="flex h-60 items-center justify-center text-center text-sm text-gray-500 dark:text-gray-400">
                No delivered product sales recorded yet.
              </div>
            )}
          </article>
        </section>
      )}

      {/* Sales analytics */}
      <section className="grid min-w-0 gap-5">
        <div className="min-w-0">
          <h2 className="text-xl font-bold text-green-600">Sales analytics</h2>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Sales and order activity for the selected period.
          </p>
        </div>

        {analyticsError && (
          <div
            role="alert"
            className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300"
          >
            {analyticsError}
            <button
              type="button"
              onClick={refetchAnalytics}
              className="ml-3 font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* Period summary */}
        <div className="grid min-w-0 grid-cols-2 gap-3 xl:grid-cols-4">
          {[
            {
              label: "Orders placed",
              value: analytics?.summary.totalOrders ?? 0,
            },
            {
              label: "Delivered orders",
              value: analytics?.summary.deliveredOrders ?? 0,
            },
            {
              label: "Fulfilled revenue",
              value: formatPrice(analytics?.summary.deliveredRevenue ?? 0),
            },
            {
              label: "Average delivered order",
              value: formatPrice(
                analytics?.summary.averageDeliveredOrderValue ?? 0,
              ),
            },
          ].map((item) => (
            <article
              key={item.label}
              className="min-w-0 rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900"
            >
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {item.label}
              </p>

              <p className="mt-2 wrap-break-word text-lg font-bold text-gray-900 dark:text-white">
                {analyticsLoading && !analytics ? "—" : item.value}
              </p>
            </article>
          ))}
        </div>

        {analyticsLoading && !analytics ? (
          <div className="grid gap-5 xl:grid-cols-2">
            <div className="h-80 animate-pulse rounded-lg bg-gray-100 dark:bg-gray-800" />
            <div className="h-80 animate-pulse rounded-lg bg-gray-100 dark:bg-gray-800" />
          </div>
        ) : analytics ? (
          <>
            {/* Revenue trend */}
            <article className="min-w-0 overflow-hidden rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900 sm:p-5">
              <div className="mb-5">
                <h3 className="font-semibold text-green-600">
                  Fulfilled revenue by completion date
                </h3>

                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  Revenue grouped by the actual delivery date.
                </p>
              </div>

              <div className="h-64 w-full min-w-0 sm:h-80">
                {analytics.dailyTrends.some((item) => item.revenue > 0) ? (
                  <LineChart
                    data={analytics.dailyTrends}
                    responsive
                    style={{ width: "100%", height: "100%" }}
                    margin={{ top: 8, right: 12, bottom: 4, left: 0 }}
                  >
                    <CartesianGrid
                      stroke={chartGridColor}
                      strokeDasharray="3 3"
                      vertical={false}
                    />

                    <XAxis
                      dataKey="date"
                      tickFormatter={formatChartDate}
                      tick={{ fill: chartTextColor, fontSize: 10 }}
                      tickLine={false}
                      axisLine={false}
                      minTickGap={20}
                    />

                    <YAxis
                      tickFormatter={(value) =>
                        value >= 1000 ? `${(value / 1000).toFixed(1)}k` : value
                      }
                      tick={{ fill: chartTextColor, fontSize: 10 }}
                      tickLine={false}
                      axisLine={false}
                      width={42}
                    />

                    <Tooltip
                      labelFormatter={formatChartDate}
                      formatter={(value) => [
                        formatPrice(value),
                        "Fulfilled revenue",
                      ]}
                      contentStyle={{
                        backgroundColor: isDarkMode ? "#111827" : "#FFFFFF",
                        border: `1px solid ${chartGridColor}`,
                        borderRadius: "8px",
                        color: chartTextColor,
                      }}
                    />

                    <Line
                      type="monotone"
                      dataKey="revenue"
                      name="Fulfilled revenue"
                      stroke="#16A34A"
                      strokeWidth={3}
                      dot={false}
                      activeDot={{ r: 5 }}
                    />
                  </LineChart>
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-gray-500 dark:text-gray-400">
                    No delivered revenue recorded during this period.
                  </div>
                )}
              </div>

              {analytics?.summary?.estimatedDeliveredOrders > 0 && (
                <p className="text-xs text-yellow-700 dark:text-yellow-400">
                  {analytics.summary.estimatedDeliveredOrders} older delivered
                  orders use estimated delivery dates based on their last
                  update.
                </p>
              )}
            </article>

            {/* Orders trend and category performance */}
            <div className="grid min-w-0 gap-5 xl:grid-cols-2">
              <article className="min-w-0 overflow-hidden rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900 sm:p-5">
                <h3 className="font-semibold text-green-600">
                  Daily order activity
                </h3>

                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  Orders placed and delivered-order count by order date.
                </p>

                <div className="mt-5 h-64 w-full min-w-0">
                  <LineChart
                    data={analytics.dailyTrends}
                    responsive
                    style={{ width: "100%", height: "100%" }}
                    margin={{ top: 8, right: 12, bottom: 4, left: 0 }}
                  >
                    <CartesianGrid
                      stroke={chartGridColor}
                      strokeDasharray="3 3"
                      vertical={false}
                    />

                    <XAxis
                      dataKey="date"
                      tickFormatter={formatChartDate}
                      tick={{ fill: chartTextColor, fontSize: 10 }}
                      tickLine={false}
                      axisLine={false}
                      minTickGap={20}
                    />

                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: chartTextColor, fontSize: 10 }}
                      tickLine={false}
                      axisLine={false}
                      width={32}
                    />

                    <Tooltip
                      labelFormatter={formatChartDate}
                      contentStyle={{
                        backgroundColor: isDarkMode ? "#111827" : "#FFFFFF",
                        border: `1px solid ${chartGridColor}`,
                        borderRadius: "8px",
                        color: chartTextColor,
                      }}
                    />

                    <Legend />

                    <Line
                      type="monotone"
                      dataKey="totalOrders"
                      name="Orders placed"
                      stroke="#16A34A"
                      strokeWidth={2.5}
                      dot={false}
                    />

                    <Line
                      type="monotone"
                      dataKey="deliveredOrders"
                      name="Delivered orders"
                      stroke="#3B82F6"
                      strokeWidth={2.5}
                      dot={false}
                    />
                  </LineChart>
                </div>
              </article>

              <article className="min-w-0 overflow-hidden rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900 sm:p-5">
                <h3 className="font-semibold text-green-600">
                  Best-performing categories
                </h3>

                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  Product revenue from delivered and collected orders during the
                  selected period.
                </p>

                {analytics.categoryPerformance.length > 0 ? (
                  <div
                    className="mt-5 w-full min-w-0"
                    style={{
                      height: Math.max(
                        230,
                        analytics.categoryPerformance.length * 48,
                      ),
                    }}
                  >
                    <BarChart
                      data={analytics.categoryPerformance}
                      layout="vertical"
                      responsive
                      style={{ width: "100%", height: "100%" }}
                      margin={{ top: 5, right: 12, bottom: 5, left: 0 }}
                    >
                      <CartesianGrid
                        stroke={chartGridColor}
                        strokeDasharray="3 3"
                        horizontal={false}
                      />

                      <XAxis
                        type="number"
                        tickFormatter={(value) =>
                          value >= 1000
                            ? `${(value / 1000).toFixed(1)}k`
                            : value
                        }
                        tick={{ fill: chartTextColor, fontSize: 10 }}
                        tickLine={false}
                        axisLine={false}
                      />

                      <YAxis
                        type="category"
                        dataKey="category"
                        width={100}
                        tick={{ fill: chartTextColor, fontSize: 11 }}
                        tickLine={false}
                        axisLine={false}
                      />

                      <Tooltip
                        formatter={(value) => [formatPrice(value), "Revenue"]}
                        contentStyle={{
                          backgroundColor: isDarkMode ? "#111827" : "#FFFFFF",
                          border: `1px solid ${chartGridColor}`,
                          borderRadius: "8px",
                          color: chartTextColor,
                        }}
                      />

                      <Bar
                        dataKey="revenue"
                        name="Revenue"
                        fill="#16A34A"
                        radius={[0, 5, 5, 0]}
                        maxBarSize={24}
                      />
                    </BarChart>
                  </div>
                ) : (
                  <div className="flex h-64 items-center justify-center text-center text-sm text-gray-500 dark:text-gray-400">
                    No delivered category sales recorded during this period.
                  </div>
                )}
              </article>
            </div>
          </>
        ) : (
          <div className="rounded-lg border border-dashed border-gray-300 p-8 text-center text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400">
            Sales analytics are not available.
          </div>
        )}
      </section>

      {/* Recent orders */}
      <section className="min-w-0 overflow-hidden rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900 sm:p-5">
        <div className="mb-5">
          <h2 className="font-semibold text-green-600">Recent orders</h2>

          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            Latest eight customer orders
          </p>
        </div>

        {dashboard?.recentOrders?.length > 0 ? (
          <>
            {/* Mobile cards */}
            <div className="grid gap-3 md:hidden">
              {dashboard.recentOrders.map((order) => (
                <article
                  key={order._id}
                  className="grid min-w-0 gap-3 rounded-md bg-gray-50 p-3 dark:bg-gray-800"
                >
                  <div className="flex min-w-0 items-center justify-between gap-2">
                    <p className="truncate text-sm font-semibold text-green-600">
                      {formatOrderNumber(order)}
                    </p>

                    <StatusBadge status={order.status} />
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="min-w-0">
                      <p className="text-gray-500 dark:text-gray-400">
                        Customer
                      </p>

                      <p className="mt-1 truncate font-medium text-gray-900 dark:text-white">
                        {order.delivery?.customerName ||
                          order.user?.fullname ||
                          "Customer"}
                      </p>
                    </div>

                    <div className="min-w-0 text-right">
                      <p className="text-gray-500 dark:text-gray-400">Date</p>

                      <p className="mt-1 text-gray-700 dark:text-gray-200">
                        {formatDate(order.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-gray-200 pt-3 dark:border-gray-700">
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      Order total
                    </span>

                    <span className="text-sm font-bold text-green-600">
                      {formatPrice(order.bill)}
                    </span>
                  </div>
                </article>
              ))}
            </div>

            {/* Tablet and desktop table */}
            <div className="hidden min-w-0 overflow-x-auto md:block">
              <table className="w-full table-fixed text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-200 text-xs text-gray-500 dark:border-gray-700">
                    <th className="w-[16%] pb-3 font-semibold">Order</th>
                    <th className="w-[22%] pb-3 font-semibold">Customer</th>
                    <th className="w-[25%] pb-3 font-semibold">Date</th>
                    <th className="w-[20%] pb-3 font-semibold">Status</th>
                    <th className="w-[17%] pb-3 text-right font-semibold">
                      Bill
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {dashboard.recentOrders.map((order) => (
                    <tr
                      key={order._id}
                      className="border-b border-gray-100 last:border-0 dark:border-gray-800"
                    >
                      <td className="truncate py-4 font-semibold text-green-600">
                        {formatOrderNumber(order)}
                      </td>

                      <td className="truncate py-4 pr-2 text-gray-600 dark:text-gray-300">
                        {order.delivery?.customerName ||
                          order.user?.fullname ||
                          "Customer"}
                      </td>

                      <td className="truncate py-4 text-gray-500 dark:text-gray-400">
                        {formatDate(order.createdAt)}
                      </td>

                      <td className="py-4">
                        <StatusBadge status={order.status} />
                      </td>

                      <td className="truncate py-4 text-right font-semibold text-green-600">
                        {formatPrice(order.bill)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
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
