import { useCallback, useEffect, useState } from "react";

import { getAllProducts } from "../api/products";
import { getApiErrorMessage } from "../utils/apiError";

const useProducts = () => {
  const [products, setProducts] = useState([]);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [reloadKey, setReloadKey] = useState(0);

  // Reload products
  const refetch = useCallback(() => {
    setReloadKey((current) => current + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    let isActive = true;

    const fetchProducts = async () => {
      setIsLoading(true);
      setError("");

      try {
        const response = await getAllProducts({
          signal: controller.signal,
        });

        // Validate API response
        if (!Array.isArray(response.products)) {
          throw new Error("Invalid product response received.");
        }

        if (isActive) {
          setProducts(response.products);
        }
      } catch (error) {
        // Ignore cancelled requests
        if (
          controller.signal.aborted ||
          error.code === "ERR_CANCELED"
        ) {
          return;
        }

        if (isActive) {
          setError(
            getApiErrorMessage(
              error,
              "Unable to load FoodRest products.",
            ),
          );
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    fetchProducts();

    // Cleanup
    return () => {
      isActive = false;
      controller.abort();
    };
  }, [reloadKey]);

  return {
    products,
    isLoading,
    error,
    refetch,

    hasProducts: products.length > 0,
    isEmpty: !isLoading && !error && products.length === 0,
  };
};

export default useProducts;