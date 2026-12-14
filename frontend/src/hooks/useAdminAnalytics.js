import { useCallback, useEffect, useState } from "react";

import { getSalesAnalytics } from "../api/admin";
import { getApiErrorMessage } from "../utils/apiError";

const useAdminAnalytics = (period = "30d") => {
  const [analytics, setAnalytics] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const refetch = useCallback(() => {
    setReloadKey((current) => current + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    const fetchAnalytics = async () => {
      setIsLoading(true);
      setError("");

      try {
        const response = await getSalesAnalytics(period, {
          signal: controller.signal,
        });

        if (!response.analytics) {
          throw new Error("Invalid sales analytics response.");
        }

        if (!controller.signal.aborted) {
          setAnalytics(response.analytics);
        }
      } catch (error) {
        if (
          controller.signal.aborted ||
          error.code === "ERR_CANCELED"
        ) {
          return;
        }

        setError(
          getApiErrorMessage(
            error,
            "Unable to load sales analytics.",
          ),
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    fetchAnalytics();

    return () => controller.abort();
  }, [period, reloadKey]);

  return {
    analytics,
    isLoading,
    error,
    refetch,
  };
};

export default useAdminAnalytics;