import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { FaPlus, FaMagnifyingGlass, FaPen, FaTrash } from "react-icons/fa6";

import { getAllProducts, deleteProduct } from "../../api/products";

import ProductImage from "../../components/common/ProductImage";
import ErrorMessage from "../../components/common/ErrorMessage";

import { formatPrice } from "../../utils/productPricing";
import { getApiErrorMessage } from "../../utils/apiError";

const Products = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);

  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(location.state?.successMessage || "");

  const [reloadKey, setReloadKey] = useState(0);
  const [deletingId, setDeletingId] = useState(null);

  const PAGE_SIZE = 20;
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    page: 1,
    total: 0,
    totalPages: 0,
  });

  useEffect(() => {
    if (location.state?.successMessage) {
      navigate(location.pathname, {
        replace: true,
        state: null,
      });
    }
  }, [location.pathname, location.state, navigate]);

  // Fetch products
  useEffect(() => {
    const controller = new AbortController();

    const fetchProducts = async () => {
      setIsLoading(true);
      setError("");

      try {
        const response = await getAllProducts(
          {
            page,
            limit: PAGE_SIZE,
            grouped: "false",
            search,
          },
          {
            signal: controller.signal,
          },
        );

        if (!controller.signal.aborted) {
          setProducts(response.products || []);
          setPagination(response.pagination);
        }

        if (!Array.isArray(response.products)) {
          throw new Error("Invalid product response.");
        }

        if (!controller.signal.aborted) {
          setProducts(response.products);
        }
      } catch (error) {
        if (controller.signal.aborted || error.code === "ERR_CANCELED") {
          return;
        }

        setError(getApiErrorMessage(error, "Unable to load products."));
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    fetchProducts();

    return () => controller.abort();
  }, [page, search, reloadKey]);

  const filteredProducts = products;

  const handleDelete = async (product) => {
    const confirmed = window.confirm(
      `Delete ${product.title} (${product.size})? This action cannot be undone.`,
    );

    if (!confirmed) return;

    setDeletingId(product._id);
    setError("");

    try {
      const response = await deleteProduct(product._id);

      setProducts((current) =>
        current.filter((item) => item._id !== product._id),
      );

      setNotice(response.message);
    } catch (error) {
      setError(getApiErrorMessage(error, "Unable to delete this product."));
    } finally {
      setDeletingId(null);
    }
  };

  const availability = (product) => product.isAvailable && product.quantity > 0;

  return (
    <div className="grid min-w-0 gap-6">
      {/* Heading */}
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-blue-950 dark:text-white">
            Inventory
          </p>

          <h1 className="mt-1 text-2xl font-bold text-green-600 sm:text-3xl">
            Products
          </h1>

          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Manage your food products, prices and stock.
          </p>
        </div>

        <Link
          to="/admin/products/new"
          className="inline-flex shrink-0 items-center gap-2 rounded-md bg-green-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700"
        >
          <FaPlus />
          Add product
        </Link>
      </div>

      {/* Notice */}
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

      {/* Error */}
      {error && (
        <ErrorMessage
          error={error}
          refetch={() => setReloadKey((current) => current + 1)}
        />
      )}

      {/* Search */}
      <label className="flex min-w-0 items-center gap-3 rounded-md bg-gray-100 px-4 dark:bg-gray-800">
        <FaMagnifyingGlass className="shrink-0 text-green-600" />

        <input
          type="search"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
          placeholder="Search title, category or size..."
          className="min-w-0 flex-1 bg-transparent py-3 text-sm text-blue-950 outline-none placeholder:text-gray-500 dark:text-white"
        />
      </label>

      {/* Count */}
      {!isLoading && (
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Showing {filteredProducts.length} of {products.length} product
          variants
        </p>
      )}

      {/* Mobile product cards */}
      <div className="grid min-w-0 gap-3 md:hidden">
        {isLoading ? (
          Array.from({ length: 3 }, (_, index) => (
            <div
              key={index}
              className="h-36 animate-pulse rounded-lg bg-gray-100 dark:bg-gray-800"
            />
          ))
        ) : filteredProducts.length > 0 ? (
          filteredProducts.map((product) => (
            <article
              key={product._id}
              className="grid min-w-0 grid-cols-[88px_minmax(0,1fr)] gap-3 rounded-lg border border-gray-200 bg-white p-3 dark:border-gray-800 dark:bg-gray-900"
            >
              <ProductImage
                src={product.image}
                alt={product.title}
                className="h-24 w-full rounded-md"
              />

              <div className="min-w-0">
                <div className="flex min-w-0 items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="truncate font-semibold text-blue-950 dark:text-white">
                      {product.title}
                    </h2>

                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {product.category} · {product.size}
                    </p>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-semibold ${
                      availability(product)
                        ? "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300"
                        : "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300"
                    }`}
                  >
                    {availability(product) ? "Available" : "Unavailable"}
                  </span>
                </div>

                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-green-600">
                      {formatPrice(product.price)}
                    </p>

                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Stock: {product.quantity}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <Link
                      to={`/admin/products/${product._id}/edit`}
                      aria-label={`Edit ${product.title}`}
                      className="flex h-8 w-8 items-center justify-center rounded-md bg-gray-100 text-green-600 dark:bg-gray-800"
                    >
                      <FaPen className="text-xs" />
                    </Link>

                    <button
                      type="button"
                      onClick={() => handleDelete(product)}
                      disabled={deletingId === product._id}
                      aria-label={`Delete ${product.title}`}
                      className="flex h-8 w-8 items-center justify-center rounded-md bg-red-50 text-red-600 disabled:opacity-50 dark:bg-red-950/30"
                    >
                      <FaTrash className="text-xs" />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))
        ) : (
          <p className="rounded-lg bg-gray-100 p-8 text-center text-sm text-gray-500 dark:bg-gray-800 dark:text-gray-400">
            No matching products found.
          </p>
        )}
      </div>

      {/* Desktop table */}
      <div className="hidden min-w-0 overflow-x-auto rounded-lg border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900 md:block">
        <table className="w-full min-w-180 text-left text-sm">
          <thead>
            <tr className="border-b border-gray-200 text-xs text-gray-500 dark:border-gray-800">
              <th className="p-4 font-semibold">Product</th>
              <th className="p-4 font-semibold">Category</th>
              <th className="p-4 font-semibold">Size</th>
              <th className="p-4 font-semibold">Price</th>
              <th className="p-4 font-semibold">Stock</th>
              <th className="p-4 font-semibold">Status</th>
              <th className="p-4 text-right font-semibold">Actions</th>
            </tr>
          </thead>

          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-gray-500">
                  Loading products...
                </td>
              </tr>
            ) : (
              filteredProducts.map((product) => (
                <tr
                  key={product._id}
                  className="border-b border-gray-100 last:border-0 dark:border-gray-800"
                >
                  <td className="p-4">
                    <div className="flex min-w-0 items-center gap-3">
                      <ProductImage
                        src={product.image}
                        alt={product.title}
                        className="h-12 w-12 shrink-0 rounded-md"
                      />

                      <span className="max-w-44 truncate font-semibold text-blue-950 dark:text-white">
                        {product.title}
                      </span>
                    </div>
                  </td>

                  <td className="p-4 text-gray-600 dark:text-gray-300">
                    {product.category}
                  </td>

                  <td className="p-4 text-gray-600 dark:text-gray-300">
                    {product.size}
                  </td>

                  <td className="p-4 font-semibold text-green-600">
                    {formatPrice(product.price)}
                  </td>

                  <td className="p-4 text-gray-600 dark:text-gray-300">
                    {product.quantity}
                  </td>

                  <td className="p-4">
                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                        availability(product)
                          ? "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300"
                          : "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300"
                      }`}
                    >
                      {availability(product) ? "Available" : "Unavailable"}
                    </span>
                  </td>

                  <td className="p-4">
                    <div className="flex justify-end gap-2">
                      <Link
                        to={`/admin/products/${product._id}/edit`}
                        className="flex h-9 w-9 items-center justify-center rounded-md bg-gray-100 text-green-600 transition hover:bg-green-600 hover:text-white dark:bg-gray-800"
                        aria-label={`Edit ${product.title}`}
                      >
                        <FaPen />
                      </Link>

                      <button
                        type="button"
                        onClick={() => handleDelete(product)}
                        disabled={deletingId === product._id}
                        className="flex h-9 w-9 items-center justify-center rounded-md bg-red-50 text-red-600 transition hover:bg-red-600 hover:text-white disabled:opacity-50 dark:bg-red-950/30"
                        aria-label={`Delete ${product.title}`}
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}

            {!isLoading && filteredProducts.length === 0 && (
              <tr>
                <td
                  colSpan={7}
                  className="p-10 text-center text-gray-500 dark:text-gray-400"
                >
                  No matching products found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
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

export default Products;
