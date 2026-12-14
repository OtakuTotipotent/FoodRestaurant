import { useEffect, useState } from "react";
import {
  FaMagnifyingGlass,
  FaEye,
  FaUserCheck,
  FaUserXmark,
} from "react-icons/fa6";

import {
  getCustomers,
  getCustomerById,
  updateCustomerStatus,
} from "../../api/admin";

import { formatPrice } from "../../utils/productPricing";
import { getApiErrorMessage } from "../../utils/apiError";

const PAGE_SIZE = 10;

const formatDate = (date) => {
  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "—";

  return new Intl.DateTimeFormat("en-PK", {
    dateStyle: "medium",
  }).format(parsed);
};

const Customers = () => {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);

  const [customers, setCustomers] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    total: 0,
    totalPages: 0,
  });

  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const [loadingId, setLoadingId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  // eslint-disable-next-line no-unused-vars
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 350);

    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const controller = new AbortController();

    const fetchCustomers = async () => {
      setIsLoading(true);
      setError("");

      try {
        const response = await getCustomers(
          {
            page,
            limit: PAGE_SIZE,
            search: debouncedSearch,
          },
          {
            signal: controller.signal,
          },
        );

        if (controller.signal.aborted) return;

        setCustomers(response.customers || []);
        setPagination(response.pagination);
      } catch (error) {
        if (controller.signal.aborted || error.code === "ERR_CANCELED") {
          return;
        }

        setError(getApiErrorMessage(error, "Unable to load customers."));
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    fetchCustomers();

    return () => controller.abort();
  }, [page, debouncedSearch, reloadKey]);

  const handleDetails = async (customer) => {
    setDetailsLoading(true);
    setError("");

    try {
      const response = await getCustomerById(customer._id);

      setSelectedCustomer(response);
    } catch (error) {
      setError(getApiErrorMessage(error, "Unable to load customer details."));
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleStatusChange = async (customer) => {
    const nextStatus = !customer.isActive;

    if (
      !nextStatus &&
      !window.confirm(
        `Deactivate ${customer.fullname}'s account? They will no longer be able to sign in.`,
      )
    ) {
      return;
    }

    setLoadingId(customer._id);
    setError("");
    setNotice("");

    try {
      const response = await updateCustomerStatus(customer._id, nextStatus);

      setCustomers((current) =>
        current.map((item) =>
          item._id === customer._id ? { ...item, ...response.customer } : item,
        ),
      );

      setSelectedCustomer((current) =>
        current?.customer?._id === customer._id
          ? {
              ...current,
              customer: {
                ...current.customer,
                isActive: nextStatus,
              },
            }
          : current,
      );

      setNotice(response.message);
    } catch (error) {
      setError(getApiErrorMessage(error, "Unable to update customer account."));
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="grid min-w-0 gap-6">
      <div>
        <p className="text-sm font-semibold text-blue-950 dark:text-white">
          Accounts
        </p>

        <h1 className="mt-1 text-2xl font-bold text-green-600 sm:text-3xl">
          Customers
        </h1>

        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          Search customer accounts and manage their access.
        </p>
      </div>

      {notice && (
        <div
          role="status"
          className="rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-700 dark:border-green-900 dark:bg-green-950/30 dark:text-green-300"
        >
          {notice}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300"
        >
          {error}
        </div>
      )}

      {/* Search */}
      <label className="flex items-center gap-3 rounded-md bg-gray-100 px-4 dark:bg-gray-800">
        <FaMagnifyingGlass className="shrink-0 text-green-600" />

        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search name, username or email..."
          className="min-w-0 flex-1 bg-transparent py-3 text-sm text-blue-950 outline-none placeholder:text-gray-500 dark:text-white"
        />
      </label>

      <p className="text-sm text-gray-500 dark:text-gray-400">
        {pagination.total} registered customers
      </p>

      {/* Customer list */}
      <section className="grid gap-3">
        {isLoading ? (
          Array.from({ length: 3 }, (_, index) => (
            <div
              key={index}
              className="h-32 animate-pulse rounded-lg bg-gray-100 dark:bg-gray-800"
            />
          ))
        ) : customers.length > 0 ? (
          customers.map((customer) => (
            <article
              key={customer._id}
              className="grid min-w-0 gap-3 rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900 sm:flex sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-semibold text-blue-950 dark:text-white">
                    {customer.fullname}
                  </h2>

                  <span
                    className={`rounded-full px-2 py-1 text-[10px] font-semibold ${
                      customer.isActive
                        ? "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300"
                        : "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300"
                    }`}
                  >
                    {customer.isActive ? "Active" : "Inactive"}
                  </span>
                </div>

                <p className="mt-1 truncate text-sm text-gray-500 dark:text-gray-400">
                  @{customer.username} · {customer.email}
                </p>

                <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                  {customer.totalOrders} orders ·{" "}
                  {formatPrice(customer.deliveredSpend)} delivered spend
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={detailsLoading}
                  onClick={() => handleDetails(customer)}
                  className="inline-flex items-center gap-2 rounded-md border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-600 transition hover:border-green-600 hover:text-green-600 dark:border-gray-700 dark:text-gray-300"
                >
                  <FaEye />
                  Details
                </button>

                <button
                  type="button"
                  disabled={loadingId === customer._id}
                  onClick={() => handleStatusChange(customer)}
                  className={`inline-flex items-center gap-2 rounded-md px-3 py-2 text-xs font-semibold text-white disabled:opacity-50 ${
                    customer.isActive
                      ? "bg-red-600 hover:bg-red-700"
                      : "bg-green-600 hover:bg-green-700"
                  }`}
                >
                  {customer.isActive ? <FaUserXmark /> : <FaUserCheck />}

                  {loadingId === customer._id
                    ? "Updating..."
                    : customer.isActive
                      ? "Deactivate"
                      : "Activate"}
                </button>
              </div>
            </article>
          ))
        ) : (
          <p className="rounded-lg border border-dashed border-gray-300 p-10 text-center text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400">
            No customers found.
          </p>
        )}
      </section>

      {/* Customer details */}
      {selectedCustomer && (
        <section className="grid min-w-0 gap-4 rounded-lg border border-green-600/30 bg-white p-5 dark:bg-gray-900">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-semibold text-green-600">Customer profile</h2>

            <button
              type="button"
              onClick={() => setSelectedCustomer(null)}
              className="text-sm font-semibold text-gray-500 hover:text-red-500"
            >
              Close
            </button>
          </div>

          <div>
            <h3 className="font-semibold text-blue-950 dark:text-white">
              {selectedCustomer.customer.fullname}
            </h3>

            <p className="text-sm text-gray-500 dark:text-gray-400">
              @{selectedCustomer.customer.username}
            </p>

            <p className="text-sm text-gray-500 dark:text-gray-400">
              {selectedCustomer.customer.email}
            </p>

            <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
              Joined {formatDate(selectedCustomer.customer.createdAt)}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {[
              ["Total orders", selectedCustomer.customer.totalOrders],
              ["Delivered", selectedCustomer.customer.deliveredOrders],
              [
                "Delivered spend",
                formatPrice(selectedCustomer.customer.deliveredSpend),
              ],
            ].map(([label, value]) => (
              <div
                key={label}
                className="rounded-md bg-gray-50 p-3 dark:bg-gray-800"
              >
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {label}
                </p>

                <p className="mt-1 wrap-break-word font-bold text-blue-950 dark:text-white">
                  {value}
                </p>
              </div>
            ))}
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold text-blue-950 dark:text-white">
              Recent orders
            </h3>

            {selectedCustomer.recentOrders.length > 0 ? (
              <div className="grid gap-2">
                {selectedCustomer.recentOrders.map((order) => (
                  <div
                    key={order._id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-gray-50 p-3 text-sm dark:bg-gray-800"
                  >
                    <span className="font-medium text-blue-950 dark:text-white">
                      #{String(order._id).slice(-8).toUpperCase()}
                    </span>

                    <span className="text-gray-500 dark:text-gray-400">
                      {order.status}
                    </span>

                    <span className="font-semibold text-green-600">
                      {formatPrice(order.bill)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500 dark:text-gray-400">
                This customer has not placed any orders.
              </p>
            )}
          </div>
        </section>
      )}

      {/* Pagination */}
      {!isLoading && pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-4">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((current) => current - 1)}
            className="rounded-md border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-600 disabled:opacity-40 dark:border-gray-700 dark:text-gray-300"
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
            className="rounded-md border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-600 disabled:opacity-40 dark:border-gray-700 dark:text-gray-300"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default Customers;
