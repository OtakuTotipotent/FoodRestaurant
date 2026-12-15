import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { searchSite } from "../api/site";
import ProductImage from "../components/common/ProductImage";
import LoadingSpinner from "../components/common/LoadingSpinner";
import { formatPrice } from "../utils/productPricing";

const SearchPage = () => {
  const [params] = useSearchParams();
  const query = params.get("q") || "";
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    if (!query.trim()) {
      setResults([]);
      return undefined;
    }
    setIsLoading(true);
    setError("");
    searchSite(query.trim(), { limit: 20 })
      .then((response) => {
        if (active) setResults(response.results || []);
      })
      .catch(() => {
        if (active)
          setError("Unable to load search results. Please try again.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [query]);

  const products = results.filter((item) => item.type === "product");
  const pages = results.filter((item) => item.type === "page");

  return (
    <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-12">
      <p className="text-sm font-semibold text-green-600">FoodRest search</p>
      <h1 className="mt-1 text-3xl font-bold text-green-600 sm:text-4xl">
        Search results
      </h1>
      <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
        Results for{" "}
        <span className="font-semibold text-gray-900 dark:text-white">
          “{query}”
        </span>
      </p>
      {isLoading ? (
        <div className="flex justify-center py-16">
          <LoadingSpinner size="lg" label="Searching" />
        </div>
      ) : error ? (
        <p
          role="alert"
          className="mt-8 rounded-lg bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </p>
      ) : results.length === 0 ? (
        <p className="mt-8 rounded-lg border border-dashed border-gray-300 p-10 text-center text-sm text-gray-500 dark:border-white/10 dark:text-gray-400">
          No matching dishes or pages found.
        </p>
      ) : (
        <div className="mt-8 grid gap-10">
          {products.length > 0 && (
            <section>
              <h2 className="mb-4 text-xl font-semibold text-gray-900 dark:text-white">
                Dishes
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {products.map((item) => (
                  <Link
                    key={item.id}
                    to={item.url}
                    className="group overflow-hidden rounded-xl border border-gray-200 bg-white p-4 transition hover:border-green-600/50 dark:border-white/10 dark:bg-gray-950"
                  >
                    <ProductImage
                      src={item.image}
                      alt={item.title}
                      className="h-40 w-full rounded-lg"
                    />
                    <div className="mt-3 flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-semibold text-gray-900 dark:text-white">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-xs text-gray-500">
                          {item.description}
                        </p>
                      </div>
                      <span className="shrink-0 text-sm font-bold text-green-600">
                        {formatPrice(item.price)}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
          {pages.length > 0 && (
            <section>
              <h2 className="mb-4 text-xl font-semibold text-gray-900 dark:text-white">
                Pages and information
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {pages.map((item) => (
                  <Link
                    key={item.url}
                    to={item.url}
                    className="rounded-xl border border-gray-200 bg-white p-4 transition hover:border-green-600/50 dark:border-white/10 dark:bg-gray-950"
                  >
                    <h3 className="font-semibold text-green-700 dark:text-green-400">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
                      {item.description}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </section>
  );
};

export default SearchPage;
