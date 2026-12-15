import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaArrowRight, FaMagnifyingGlass, FaXmark } from "react-icons/fa6";
import { searchSite } from "../../api/site";
import { formatPrice } from "../../utils/productPricing";

const GlobalSearch = ({ open, onClose }) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) {
      setQuery("");
      setResults([]);
      setActiveIndex(0);
      setIsLoading(false);
      setError("");
      return undefined;
    }
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 50);
    return () => window.clearTimeout(focusTimer);
  }, [open]);

  useEffect(() => {
    if (!open || query.trim().length < 2) {
      setResults([]);
      setActiveIndex(0);
      setIsLoading(false);
      setError("");
      return undefined;
    }

    let active = true;
    const timer = window.setTimeout(async () => {
      setIsLoading(true);
      try {
        const response = await searchSite(query.trim());
        if (active) {
          setResults(response.results || []);
          setActiveIndex(0);
          setError("");
        }
      } catch {
        if (active) {
          setResults([]);
          setError("Search is temporarily unavailable.");
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }, 250);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [open, query]);

  const submitSearch = () => {
    if (!query.trim()) return;
    const selected = results[activeIndex];
    navigate(selected?.url || `/search?q=${encodeURIComponent(query.trim())}`);
    onClose();
  };

  const handleInputKeyDown = (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      onClose();
    } else if (event.key === "ArrowDown" && results.length) {
      event.preventDefault();
      setActiveIndex((current) => Math.min(current + 1, results.length - 1));
    } else if (event.key === "ArrowUp" && results.length) {
      event.preventDefault();
      setActiveIndex((current) => Math.max(current - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      submitSearch();
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-110 bg-black/60 p-4 pt-20 backdrop-blur-sm sm:pt-24"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label="Search FoodRest"
        className="mx-auto max-w-2xl overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl dark:border-white/10 dark:bg-black/85 dark:backdrop-blur-2xl"
      >
        <div className="flex items-center gap-3 border-b border-gray-200 px-4 dark:border-white/10 sm:px-5">
          <FaMagnifyingGlass className="shrink-0 text-green-600" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={handleInputKeyDown}
            aria-label="Search products and FoodRest pages"
            aria-controls="foodrest-search-results"
            aria-activedescendant={
              results.length
                ? `foodrest-search-option-${activeIndex}`
                : undefined
            }
            placeholder="Search dishes, pages, categories or help..."
            className="min-w-0 flex-1 bg-transparent py-4 text-sm text-gray-900 outline-none placeholder:text-gray-400 dark:text-white"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="grid h-8 w-8 place-items-center rounded-full bg-gray-100 text-green-700 transition hover:bg-green-600 hover:text-white dark:bg-white/10 dark:text-green-400"
          >
            <FaXmark />
          </button>
        </div>
        <div
          id="foodrest-search-results"
          role="listbox"
          aria-label="Search suggestions"
          className="max-h-[65vh] overflow-y-auto p-3 sm:p-4"
        >
          {query.trim().length < 2 ? (
            <p className="px-3 py-8 text-center text-sm text-gray-500 dark:text-gray-400">
              Start typing to search FoodRest.
            </p>
          ) : isLoading ? (
            <p className="px-3 py-8 text-center text-sm text-gray-500 dark:text-gray-400">
              Searching…
            </p>
          ) : error ? (
            <p className="px-3 py-8 text-center text-sm text-red-600">
              {error}
            </p>
          ) : results.length === 0 ? (
            <p className="px-3 py-8 text-center text-sm text-gray-500 dark:text-gray-400">
              No results found for “{query}”.
            </p>
          ) : (
            <div className="grid gap-1">
              {results.map((result, index) => (
                <Link
                  id={`foodrest-search-option-${index}`}
                  role="option"
                  aria-selected={activeIndex === index}
                  key={`${result.type}-${result.id || result.url}`}
                  to={result.url}
                  onClick={onClose}
                  onMouseEnter={() => setActiveIndex(index)}
                  className={`flex items-center gap-3 rounded-xl border p-3 transition ${activeIndex === index ? "border-green-600/40 bg-green-50/70 dark:bg-white/5" : "border-transparent hover:border-green-600/40 hover:bg-green-50/60 dark:hover:bg-white/5"}`}
                >
                  {result.type === "product" && result.image ? (
                    <img
                      src={result.image}
                      alt=""
                      className="h-12 w-12 rounded-lg object-cover"
                    />
                  ) : (
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-green-50 text-green-700 dark:bg-green-950/40 dark:text-green-400">
                      <FaArrowRight />
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-gray-900 dark:text-white">
                      {result.title}
                    </span>
                    <span className="block truncate text-xs text-gray-500 dark:text-gray-400">
                      {result.description}
                    </span>
                  </span>
                  {result.type === "product" && (
                    <span className="shrink-0 text-xs font-semibold text-green-700 dark:text-green-400">
                      {formatPrice(result.price)}
                    </span>
                  )}
                </Link>
              ))}
            </div>
          )}
        </div>
        {query.trim().length >= 2 && (
          <button
            type="button"
            onClick={() => {
              navigate(`/search?q=${encodeURIComponent(query.trim())}`);
              onClose();
            }}
            className="flex w-full items-center justify-between border-t border-gray-200 px-5 py-3 text-sm font-semibold text-green-700 transition hover:bg-green-50 dark:border-white/10 dark:text-green-400 dark:hover:bg-white/5"
          >
            See all search results <FaArrowRight />
          </button>
        )}
      </section>
    </div>
  );
};

export default GlobalSearch;
