import { useEffect, useState } from "react";

import { FaBoxesStacked } from "react-icons/fa6";

import { getInventoryMovements, adjustInventoryStock } from "../../api/admin";

import { getAllProducts } from "../../api/products";

import { getApiErrorMessage } from "../../utils/apiError";

const PAGE_SIZE = 15;

const MOVEMENT_TYPES = [
  "opening_balance",
  "stock_received",
  "manual_adjustment",
  "sale",
  "cancellation_return",
  "product_removed",
];

const movementLabels = {
  opening_balance: "Opening balance",
  stock_received: "Stock received",
  manual_adjustment: "Manual adjustment",
  sale: "Sale",
  cancellation_return: "Cancellation return",
  product_removed: "Product removed",
};

const formatDate = (date) =>
  new Intl.DateTimeFormat("en-PK", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(date));

const Inventory = () => {
  const [products, setProducts] = useState([]);
  const [movements, setMovements] = useState([]);

  const [selectedProduct, setSelectedProduct] = useState("");
  const [quantityChange, setQuantityChange] = useState("");
  const [reason, setReason] = useState("");

  const [type, setType] = useState("");
  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({
    page: 1,
    total: 0,
    totalPages: 0,
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [reloadKey, setReloadKey] = useState(0);

  // Load available product variants for the stock selector
  useEffect(() => {
    const controller = new AbortController();

    const fetchProducts = async () => {
      try {
        const response = await getAllProducts(
          {
            page: 1,
            limit: 100,
            grouped: "false",
            sortBy: "title_asc",
          },
          {
            signal: controller.signal,
          },
        );

        if (!controller.signal.aborted) {
          setProducts(response.products || []);
        }
      } catch (error) {
        if (!controller.signal.aborted && error.code !== "ERR_CANCELED") {
          setError(getApiErrorMessage(error, "Unable to load products."));
        }
      }
    };

    fetchProducts();

    return () => controller.abort();
  }, [reloadKey]);

  // Load movement history
  useEffect(() => {
    const controller = new AbortController();

    const fetchMovements = async () => {
      setIsLoading(true);
      setError("");

      try {
        const response = await getInventoryMovements(
          {
            page,
            limit: PAGE_SIZE,
            ...(type && { type }),
          },
          {
            signal: controller.signal,
          },
        );

        if (controller.signal.aborted) return;

        setMovements(response.movements || []);
        setPagination(response.pagination);
      } catch (error) {
        if (controller.signal.aborted || error.code === "ERR_CANCELED") {
          return;
        }

        setError(
          getApiErrorMessage(error, "Unable to load inventory movements."),
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    fetchMovements();

    return () => controller.abort();
  }, [page, type, reloadKey]);

  const handleAdjustment = async (event) => {
    event.preventDefault();

    const change = Number(quantityChange);

    if (!selectedProduct || !Number.isInteger(change) || change === 0) {
      setError(
        "Select a product and enter a non-zero whole-number adjustment.",
      );
      return;
    }

    if (reason.trim().length < 3) {
      setError("Provide a reason with at least three characters.");
      return;
    }

    setIsSubmitting(true);
    setError("");
    setNotice("");

    try {
      const response = await adjustInventoryStock(selectedProduct, {
        quantityChange: change,
        reason: reason.trim(),
      });

      setNotice(response.message);
      setQuantityChange("");
      setReason("");
      setPage(1);
      setReloadKey((current) => current + 1);
    } catch (error) {
      setError(getApiErrorMessage(error, "Unable to adjust inventory."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="grid min-w-0 gap-6">
      <div>
        <p className="text-sm font-semibold text-blue-950 dark:text-white">
          Stock control
        </p>

        <h1 className="mt-1 text-2xl font-bold text-green-600 sm:text-3xl">
          Inventory
        </h1>

        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          Track stock changes and record manual adjustments.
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

      {/* Stock adjustment */}
      <form
        onSubmit={handleAdjustment}
        className="grid gap-4 rounded-lg border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900"
      >
        <div className="flex items-center gap-3">
          <FaBoxesStacked className="text-xl text-green-600" />

          <div>
            <h2 className="font-semibold text-blue-950 dark:text-white">
              Adjust stock
            </h2>

            <p className="text-xs text-gray-500 dark:text-gray-400">
              Positive numbers add stock; negative numbers remove stock.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-2">
            <label
              htmlFor="inventory-product"
              className="text-sm font-semibold text-gray-700 dark:text-gray-200"
            >
              Product variant
            </label>

            <select
              id="inventory-product"
              value={selectedProduct}
              onChange={(event) => setSelectedProduct(event.target.value)}
              required
              className="w-full rounded-md border border-gray-200 bg-gray-100 px-3 py-3 text-sm text-blue-950 outline-none focus:border-green-600 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            >
              <option value="">Select product</option>

              {products.map((product) => (
                <option key={product._id} value={product._id}>
                  {product.title} — {product.size} ({product.quantity} in stock)
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-2">
            <label
              htmlFor="quantity-change"
              className="text-sm font-semibold text-gray-700 dark:text-gray-200"
            >
              Quantity change
            </label>

            <input
              id="quantity-change"
              type="number"
              step="1"
              value={quantityChange}
              onChange={(event) => setQuantityChange(event.target.value)}
              placeholder="e.g. 20 or -5"
              required
              className="w-full rounded-md border border-gray-200 bg-gray-100 px-3 py-3 text-sm text-blue-950 outline-none focus:border-green-600 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            />
          </div>
        </div>

        <div className="grid gap-2">
          <label
            htmlFor="adjustment-reason"
            className="text-sm font-semibold text-gray-700 dark:text-gray-200"
          >
            Reason
          </label>

          <input
            id="adjustment-reason"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            maxLength={300}
            placeholder="e.g. New stock received from supplier"
            required
            className="w-full rounded-md border border-gray-200 bg-gray-100 px-3 py-3 text-sm text-blue-950 outline-none focus:border-green-600 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-md bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:opacity-50"
          >
            {isSubmitting ? "Saving..." : "Record adjustment"}
          </button>
        </div>
      </form>

      {/* Movement history */}
      <section className="grid min-w-0 gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-semibold text-blue-950 dark:text-white">
            Inventory movement history
          </h2>

          <select
            value={type}
            onChange={(event) => {
              setType(event.target.value);
              setPage(1);
            }}
            aria-label="Filter inventory movements"
            className="rounded-md border border-gray-200 bg-gray-100 px-3 py-2 text-sm text-blue-950 outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
          >
            <option value="">All movements</option>

            {MOVEMENT_TYPES.map((movementType) => (
              <option key={movementType} value={movementType}>
                {movementLabels[movementType]}
              </option>
            ))}
          </select>
        </div>

        {isLoading ? (
          <div className="h-48 animate-pulse rounded-lg bg-gray-100 dark:bg-gray-800" />
        ) : movements.length > 0 ? (
          <div className="grid gap-3">
            {movements.map((movement) => (
              <article
                key={movement._id}
                className="grid min-w-0 gap-3 rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900 sm:flex sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-blue-950 dark:text-white">
                    {movement.productTitle} — {movement.productSize}
                  </p>

                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    {movementLabels[movement.movementType]}
                  </p>

                  <p className="mt-1 wrap-break-word text-xs text-gray-500 dark:text-gray-400">
                    {movement.reason}
                  </p>

                  <p className="mt-1 text-xs text-gray-400">
                    {formatDate(movement.createdAt)}
                    {movement.performedBy?.fullname
                      ? ` · ${movement.performedBy.fullname}`
                      : ""}
                  </p>

                  {movement.isEstimated && (
                    <p className="mt-1 text-[11px] font-medium text-yellow-700 dark:text-yellow-400">
                      Estimated historical opening balance
                    </p>
                  )}
                </div>

                <div className="shrink-0 sm:text-right">
                  <p
                    className={`text-lg font-bold ${
                      movement.quantityChange > 0
                        ? "text-green-600"
                        : movement.quantityChange < 0
                          ? "text-red-500"
                          : "text-gray-500"
                    }`}
                  >
                    {movement.quantityChange > 0 ? "+" : ""}
                    {movement.quantityChange}
                  </p>

                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {movement.quantityBefore} → {movement.quantityAfter}
                  </p>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="rounded-lg border border-dashed border-gray-300 p-10 text-center text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400">
            No inventory movements found.
          </p>
        )}
      </section>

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

export default Inventory;
