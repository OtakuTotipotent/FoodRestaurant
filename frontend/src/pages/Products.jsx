import { useMemo, useState } from "react";
import { FaMagnifyingGlass } from "react-icons/fa6";

import useProducts from "../hooks/useProducts";

import ProductCard from "../components/products/ProductCard";
import CardSkeleton from "../components/common/CardSkeleton";

import {
  groupProductsByTitle,
  normalizeProductTitle,
} from "../utils/productGrouping";
import ErrorMessage from "../components/common/ErrorMessage";

const getStartingPrice = (dish) => {
  const prices = dish.variants
    .map((variant) => Number(variant.price))
    .filter(Number.isFinite);

  return prices.length ? Math.min(...prices) : Infinity;
};

const ProductsPage = () => {
  const { products, isLoading, error, refetch } = useProducts();

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("default");

  const dishes = useMemo(() => groupProductsByTitle(products), [products]);

  const categories = useMemo(() => {
    const categoryMap = new Map();

    dishes.forEach((dish) => {
      const key = normalizeProductTitle(dish.category);

      if (key && !categoryMap.has(key)) {
        categoryMap.set(key, dish.category);
      }
    });

    return Array.from(categoryMap.entries()).map(([key, name]) => ({
      key,
      name,
    }));
  }, [dishes]);

  const filteredDishes = useMemo(() => {
    const query = normalizeProductTitle(search);

    const result = dishes.filter((dish) => {
      const matchesSearch =
        !query ||
        normalizeProductTitle(
          `${dish.title} ${dish.category} ${dish.description}`,
        ).includes(query);

      const matchesCategory =
        selectedCategory === "all" ||
        normalizeProductTitle(dish.category) === selectedCategory;

      return matchesSearch && matchesCategory;
    });

    switch (sortBy) {
      case "name-asc":
        result.sort((a, b) => a.title.localeCompare(b.title));
        break;

      case "price-asc":
        result.sort((a, b) => getStartingPrice(a) - getStartingPrice(b));
        break;

      case "price-desc":
        result.sort((a, b) => getStartingPrice(b) - getStartingPrice(a));
        break;

      default:
        break;
    }

    return result;
  }, [dishes, search, selectedCategory, sortBy]);

  return (
    <>
      {/* Error */}
      {error && <ErrorMessage error={error} refetch={refetch} />}

      {/* Heading */}
      <section className="my-8 text-center">
        <p className="text-sm font-semibold tracking-wide text-blue-950 dark:text-white sm:text-base">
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
      <section className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12 grid gap-3 sm:grid-cols-[1fr_auto]">
        <label className="flex items-center gap-3 rounded-md bg-gray-100 px-4 dark:bg-gray-800">
          <FaMagnifyingGlass className="shrink-0 text-green-600" />

          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search dishes, categories..."
            aria-label="Search products"
            className="min-w-0 flex-1 bg-transparent py-3 text-sm text-blue-950 outline-none placeholder:text-gray-500 dark:text-white"
          />
        </label>

        <select
          value={sortBy}
          onChange={(event) => setSortBy(event.target.value)}
          aria-label="Sort products"
          className="rounded-md bg-gray-100 px-4 py-3 text-sm text-blue-950 outline-none focus:ring-2 focus:ring-green-600/40 dark:bg-gray-800 dark:text-white"
        >
          <option value="default">Default order</option>
          <option value="name-asc">Name: A–Z</option>
          <option value="price-asc">Price: Low to high</option>
          <option value="price-desc">Price: High to low</option>
        </select>
      </section>

      {/* Category filters */}
      <section className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12 mt-5 flex gap-2 overflow-x-auto pb-2">
        <button
          type="button"
          onClick={() => setSelectedCategory("all")}
          className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition cursor-pointer ${
            selectedCategory === "all"
              ? "bg-green-600 text-white"
              : "bg-gray-100 text-gray-600 hover:bg-green-100 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
          }`}
        >
          All products
        </button>

        {categories.map((category) => (
          <button
            key={category.key}
            type="button"
            onClick={() => setSelectedCategory(category.key)}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition cursor-pointer ${
              selectedCategory === category.key
                ? "bg-green-600 text-white"
                : "bg-gray-100 text-gray-600 hover:bg-green-100 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
            }`}
          >
            {category.name}
          </button>
        ))}
      </section>

      {/* Result count */}
      {!isLoading && !error && (
        <p className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12 mt-6 text-sm text-gray-500 dark:text-gray-400">
          Showing {filteredDishes.length} of {dishes.length} dishes
        </p>
      )}

      {/* Products */}
      <section className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12 my-6 grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {isLoading ? (
          <CardSkeleton />
        ) : filteredDishes.length > 0 ? (
          filteredDishes.map((dish) => (
            <ProductCard key={dish.normalizedTitle} dish={dish} />
          ))
        ) : (
          <div className="col-span-full rounded-lg border border-dashed border-gray-300 bg-gray-50 px-6 py-12 text-center dark:border-gray-700 dark:bg-gray-800">
            <h2 className="text-lg font-semibold text-blue-950 dark:text-white">
              {products.length === 0
                ? "The menu is currently empty"
                : "No matching products"}
            </h2>

            <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
              {products.length === 0
                ? "FoodRest products will appear here when they are added."
                : "Try another search term or select a different category."}
            </p>

            {search || selectedCategory !== "all" ? (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setSelectedCategory("all");
                }}
                className="mt-4 font-semibold text-green-600 hover:underline"
              >
                Clear filters
              </button>
            ) : null}
          </div>
        )}
      </section>
    </>
  );
};

export default ProductsPage;
