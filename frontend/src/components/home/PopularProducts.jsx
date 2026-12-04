import { Link } from "react-router-dom";
import { FaArrowRight } from "react-icons/fa6";

import SectionHeader from "../common/SectionHeader";
import PopularDishCard from "./PopularDishCard";

const ProductCardSkeleton = () => (
  <div className="animate-pulse rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
    <div className="h-44 rounded-md bg-gray-200 dark:bg-gray-700" />
    <div className="mx-auto mt-5 h-3 w-1/3 rounded bg-gray-200 dark:bg-gray-700" />
    <div className="mx-auto mt-3 h-5 w-2/3 rounded bg-gray-200 dark:bg-gray-700" />
    <div className="mx-auto mt-4 h-4 w-1/3 rounded bg-gray-200 dark:bg-gray-700" />
    <div className="mx-auto mt-4 h-10 w-32 rounded-md bg-gray-200 dark:bg-gray-700" />
  </div>
);

const PopularProducts = ({
  dishes = [],
  isLoading = false,
  hasError = false,
}) => {
  return (
    <section
      id="dishes"
      className="scroll-mt-20 bg-gray-100 py-14 dark:bg-gray-800 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <SectionHeader eyebrow="FoodRest Favorites" title="Popular dishes" />

        {isLoading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }, (_, index) => (
              <ProductCardSkeleton key={index} />
            ))}
          </div>
        ) : dishes.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {dishes.map((dish) => (
              <PopularDishCard
                key={dish.normalizedTitle || dish.title}
                dish={dish}
              />
            ))}
          </div>
        ) : (
          <p className="rounded-lg border border-dashed border-gray-300 bg-white px-6 py-10 text-center text-sm text-gray-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400">
            {hasError
              ? "The menu is temporarily unavailable. Please try again shortly."
              : "Our featured dishes will appear here as soon as products are added to the FoodRest menu."}
          </p>
        )}

        <div className="mt-8 text-center">
          <Link
            to="/products"
            className="inline-flex items-center gap-2 text-sm font-semibold text-green-600 transition hover:text-green-700"
          >
            View all dishes <FaArrowRight aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default PopularProducts;
