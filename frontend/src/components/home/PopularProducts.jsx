import { FaArrowRight } from "react-icons/fa6";

import PopularCards from "../common/PopularCards";
import SectionHeader from "../common/SectionHeader";
import CardSkeleton from "../common/CardSkeleton";
import SecondaryButton from "../common/SecondaryButton";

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
            <CardSkeleton />
          </div>
        ) : dishes.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {dishes.map((dish) => (
              <PopularCards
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

        {/* Button */}
        <div className="mt-8 text-center">
          <SecondaryButton
            to="/products"
            text="Explore dishes"
            icon={<FaArrowRight aria-hidden="true" />}
          />
        </div>
      </div>
    </section>
  );
};

export default PopularProducts;
