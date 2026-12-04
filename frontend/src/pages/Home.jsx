import { useMemo } from "react";

import useProducts from "../hooks/useProducts";
import {
  groupProductsByTitle,
  groupDishesByCategory,
} from "../utils/productGrouping";

import HeroSection from "../components/home/HeroSection";
import PopularProducts from "../components/home/PopularProducts";
import FoodRestMenu from "../components/home/FoodRestMenu";
import AboutSection from "../components/home/AboutSection";
import ReviewSection from "../components/home/ReviewSection";
import OrderSection from "../components/home/OrderSection";

const Home = () => {
  const { products, isLoading, error, refetch } = useProducts();

  const availableProducts = useMemo(
    () => products.filter((product) => product.isAvailable !== false),
    [products],
  );

  const dishes = useMemo(
    () => groupProductsByTitle(availableProducts),
    [availableProducts],
  );

  const menuCategories = useMemo(() => groupDishesByCategory(dishes), [dishes]);

  const popularDishes = dishes.slice(0, 6);
  const featuredDishes = dishes.slice(0, 3);
  const hasMultipleSizes = dishes.some((dish) => dish.variants.length > 1);

  return (
    <>
      <HeroSection dishes={featuredDishes} isLoading={isLoading} />

      {error && (
        <div className="bg-white px-4 py-4 dark:bg-gray-900 sm:px-8">
          <div
            role="alert"
            className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 dark:border-red-900/60 dark:bg-red-950/30 sm:flex-row sm:items-center"
          >
            <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
            <button
              type="button"
              onClick={refetch}
              className="shrink-0 rounded-md bg-red-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-800 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
            >
              Try again
            </button>
          </div>
        </div>
      )}

      <PopularProducts
        dishes={popularDishes}
        isLoading={isLoading}
        hasError={Boolean(error)}
      />
      <FoodRestMenu
        categories={menuCategories}
        isLoading={isLoading}
        hasError={Boolean(error)}
      />
      <AboutSection
        categoryCount={menuCategories.length}
        hasMultipleSizes={hasMultipleSizes}
      />
      <ReviewSection />
      <OrderSection />
    </>
  );
};

export default Home;
