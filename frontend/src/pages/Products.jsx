import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

import ProductCard from "../components/products/ProductCard";
import CardSkeleton from "../components/common/CardSkeleton";
import ErrorMessage from "../components/common/ErrorMessage";

import useProducts from "../hooks/useProducts";

import {
  groupProductsByTitle,
  normalizeProductTitle,
} from "../utils/productGrouping";

const PAGE_SIZE = 9;

const ProductsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [debouncedSearch, setDebouncedSearch] = useState(
    searchParams.get("search") || "",
  );

  const [selectedCategory, setSelectedCategory] = useState(
    searchParams.get("category") || "",
  );
  const [sortBy, setSortBy] = useState("title_asc");
  const [page, setPage] = useState(1);

  useEffect(() => {
    setSearch(searchParams.get("search") || "");
    setSelectedCategory(searchParams.get("category") || "");
  }, [searchParams]);

  // Debounce search input to avoid an API request per keystroke
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current);
          if (search.trim()) next.set("search", search.trim());
          else next.delete("search");
          return next;
        },
        { replace: true },
      );
    }, 350);

    return () => window.clearTimeout(timer);
  }, [search, setSearchParams]);

  const { products, categories, pagination, isLoading, error, refetch } =
    useProducts({
      page,
      limit: PAGE_SIZE,
      search: debouncedSearch,
      category: selectedCategory,
      sortBy,
      grouped: true,
    });

  const dishes = useMemo(() => groupProductsByTitle(products), [products]);

  const normalizedCategories = useMemo(
    () =>
      categories.map((name) => ({
        name,
        key: normalizeProductTitle(name),
      })),
    [categories],
  );

  return (
    <>
      {error && <ErrorMessage error={error} refetch={refetch} />}

      <section className="my-8 px-5 text-center">
        <p className="text-sm font-semibold tracking-wide text-gray-900 dark:text-white sm:text-base">
          FoodRest Menu
        </p>

        <h1 className="mt-1 text-3xl font-bold uppercase tracking-wide text-green-600 sm:text-4xl">
          Explore our products
        </h1>

        <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-gray-600 dark:text-gray-300 sm:text-base">
          Find your favorites, choose your preferred size and explore the
          FoodRest menu.
        </p>
      </section>

      {/* Search and sorting */}
      <section className="mx-auto grid max-w-7xl gap-3 px-5 sm:grid-cols-[1fr_auto] sm:px-8 lg:px-12">
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search dishes and categories..."
          aria-label="Search products"
          className="min-w-0 rounded-md bg-gray-100 px-4 py-3 text-sm text-gray-900 outline-none placeholder:text-gray-500 focus:ring-2 focus:ring-green-600/30 dark:bg-gray-800 dark:text-white"
        />

        <select
          value={sortBy}
          onChange={(event) => {
            setSortBy(event.target.value);
            setPage(1);
          }}
          aria-label="Sort products"
          className="rounded-md bg-gray-100 px-4 py-3 text-sm text-gray-900 outline-none focus:ring-2 focus:ring-green-600/40 dark:bg-gray-800 dark:text-white"
        >
          <option value="title_asc">Name: A–Z</option>
          <option value="price_asc">Price: Low to high</option>
          <option value="price_desc">Price: High to low</option>
          <option value="newest">Newest</option>
        </select>
      </section>

      {/* Categories */}
      <section className="mx-auto mt-5 flex max-w-7xl gap-2 overflow-x-auto px-5 pb-2 sm:px-8 lg:px-12">
        <button
          type="button"
          onClick={() => {
            setSelectedCategory("");
            setPage(1);
            setSearchParams(
              (current) => {
                const next = new URLSearchParams(current);
                next.delete("category");
                return next;
              },
              { replace: true },
            );
          }}
          className={`shrink-0 cursor-pointer rounded-full px-4 py-2 text-sm font-semibold ${
            selectedCategory === ""
              ? "bg-green-600 text-white"
              : "bg-gray-100 text-gray-600 hover:bg-green-100 dark:bg-gray-800 dark:text-gray-300"
          }`}
        >
          All products
        </button>

        {normalizedCategories.map((category) => (
          <button
            key={category.key}
            type="button"
            onClick={() => {
              setSelectedCategory(category.name);
              setPage(1);
              setSearchParams(
                (current) => {
                  const next = new URLSearchParams(current);
                  next.set("category", category.name);
                  return next;
                },
                { replace: true },
              );
            }}
            className={`shrink-0 cursor-pointer rounded-full px-4 py-2 text-sm font-semibold ${
              normalizeProductTitle(selectedCategory) === category.key
                ? "bg-green-600 text-white"
                : "bg-gray-100 text-gray-600 hover:bg-green-100 dark:bg-gray-800 dark:text-gray-300"
            }`}
          >
            {category.name}
          </button>
        ))}
      </section>

      {!isLoading && !error && (
        <p className="mx-auto mt-6 max-w-7xl px-5 text-sm text-gray-500 dark:text-gray-400 sm:px-8 lg:px-12">
          Showing {dishes.length} dishes on this page · {pagination.total} total
          dishes
        </p>
      )}

      {/* Products */}
      <section className="mx-auto my-6 grid max-w-7xl items-stretch gap-5 px-5 sm:grid-cols-2 sm:px-8 lg:grid-cols-3 lg:px-12">
        {isLoading ? (
          <CardSkeleton />
        ) : dishes.length > 0 ? (
          dishes.map((dish) => (
            <ProductCard key={dish.normalizedTitle} dish={dish} />
          ))
        ) : (
          <div className="col-span-full rounded-lg border border-dashed border-gray-300 bg-gray-50 px-6 py-12 text-center dark:border-gray-700 dark:bg-gray-800">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              No matching products
            </h2>

            <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
              Try another search or category.
            </p>
          </div>
        )}
      </section>

      {/* Pagination */}
      {!isLoading && pagination.totalPages > 1 && (
        <div className="mb-10 flex items-center justify-center gap-4">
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
    </>
  );
};

export default ProductsPage;
