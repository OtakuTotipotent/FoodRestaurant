import { useCallback, useEffect, useState } from "react";

import { getAllProducts } from "../api/products";
import { getApiErrorMessage } from "../utils/apiError";

const useProducts = ({
  page = 1,
  limit = 100,
  search = "",
  category = "",
  sortBy = "title_asc",
  available = "all",
  grouped = true,
} = {}) => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [pagination, setPagination] = useState({
    page: 1,
    limit,
    total: 0,
    totalPages: 0,
  });

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [reloadKey, setReloadKey] = useState(0);

  // Reload products
  const refetch = useCallback(() => {
    setReloadKey((current) => current + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    const fetchProducts = async () => {
      setIsLoading(true);
      setError("");

      try {
        const response = await getAllProducts(
          {
            page,
            limit,
            search,
            category,
            sortBy,
            available,
            grouped: String(grouped),
          },
          {
            signal: controller.signal,
          },
        );

        // Validate API response
        if (!Array.isArray(response.products)) {
          throw new Error("Invalid product response received.");
        }

        if (controller.signal.aborted) return;

        setProducts(response.products);
        setCategories(response.categories || []);

        setPagination(
          response.pagination || {
            page,
            limit,
            total: response.products.length,
            totalPages: 1,
          },
        );
      } catch (error) {
        // Ignore cancelled requests
        if (
          controller.signal.aborted ||
          error.code === "ERR_CANCELED"
        ) {
          return;
        }

        setError(
          getApiErrorMessage(
            error,
            "Unable to load FoodRest products.",
          ),
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    fetchProducts();

    return () => controller.abort();
  }, [
    page,
    limit,
    search,
    category,
    sortBy,
    available,
    grouped,
    reloadKey,
  ]);

  return {
    products,
    categories,
    pagination,
    isLoading,
    error,
    refetch,

    hasProducts: products.length > 0,
    isEmpty: !isLoading && !error && products.length === 0,
  };
};

export default useProducts;