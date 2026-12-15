import { useEffect, useState } from "react";
import { FaArrowRight, FaPizzaSlice } from "react-icons/fa6";
import ProductImage from "../common/ProductImage";
import QuickOrderModal from "../common/QuickOrderModal";
import PrimaryButton from "../common/PrimaryButton";
import { formatPrice } from "../../utils/productPricing";

const getVariantSummary = (dish) => {
  const variants = (dish?.variants || []).filter(
    (variant) => variant.isAvailable !== false && variant.quantity > 0,
  );
  if (variants.length === 0)
    return "Currently unavailable. Explore the menu for other options.";
  const prices = variants.map(
    (variant) =>
      `${variant.size.toLowerCase()} · ${formatPrice(variant.price)}`,
  );
  return `Available: ${prices.join(" · ")}.`;
};

const HeroSection = ({ dishes = [], isLoading = false }) => {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isQuickOrderOpen, setIsQuickOrderOpen] = useState(false);
  const currentDish =
    dishes.length > 0 ? dishes[activeSlide % dishes.length] : null;

  useEffect(() => {
    if (dishes.length < 2) return undefined;
    const intervalId = window.setInterval(
      () => setActiveSlide((current) => (current + 1) % dishes.length),
      5500,
    );
    return () => window.clearInterval(intervalId);
  }, [dishes.length]);

  return (
    <>
      <section id="home" aria-label="FoodRest featured dishes">
        <div className="mx-auto grid min-h-107.5 max-w-7xl items-center gap-6 px-5 py-10 sm:px-8 sm:py-12 md:grid-cols-2 md:gap-10 md:py-14 lg:px-12">
          <div className="order-2 md:order-1">
            {currentDish ? (
              <>
                <p className="mb-2 text-lg font-medium text-gray-700 dark:text-gray-200">
                  {currentDish.category} Menu
                </p>
                <h1 className="max-w-xl text-4xl font-bold leading-tight text-green-600 sm:text-5xl lg:text-6xl">
                  {currentDish.title}
                </h1>
                <p className="mt-5 max-w-lg text-base leading-7 text-gray-600 dark:text-gray-300 sm:text-lg">
                  {currentDish.description}
                </p>
                <p className="mt-4 max-w-lg text-sm font-medium leading-6 text-gray-500 dark:text-gray-400 sm:text-base">
                  {getVariantSummary(currentDish)}
                </p>
                <PrimaryButton
                  type="button"
                  onClick={() => setIsQuickOrderOpen(true)}
                  className="mt-7"
                  icon={<FaArrowRight />}
                >
                  Order now
                </PrimaryButton>
              </>
            ) : (
              <>
                <p className="mb-2 text-lg font-medium text-gray-700 dark:text-gray-200">
                  {isLoading ? "Welcome to FoodRest" : "FoodRest Menu"}
                </p>
                <h1 className="max-w-xl text-4xl font-bold leading-tight text-green-600 sm:text-5xl lg:text-6xl">
                  Good food. Great moments.
                </h1>
                <p className="mt-5 max-w-lg text-base leading-7 text-gray-600 dark:text-gray-300 sm:text-lg">
                  Explore the FoodRest menu and find something delicious for
                  your next meal.
                </p>
                <PrimaryButton
                  to="/#menu"
                  className="mt-7"
                  icon={<FaArrowRight />}
                >
                  Explore menu
                </PrimaryButton>
              </>
            )}
          </div>
          <div className="order-1 flex min-h-64 items-center justify-center md:order-2 md:min-h-92.5">
            {currentDish ? (
              <ProductImage
                src={currentDish.image}
                alt={currentDish.title}
                loading="eager"
                className="h-64 w-full max-w-117.5 rounded-xl bg-transparent sm:h-80 md:h-92.5"
              />
            ) : (
              <div className="relative flex h-64 w-64 items-center justify-center rounded-full bg-green-50 text-green-600 dark:bg-gray-900 dark:text-green-500 sm:h-80 sm:w-80">
                <div className="absolute inset-5 rounded-full border border-dashed border-green-300 dark:border-green-700" />
                <FaPizzaSlice className="text-8xl sm:text-9xl" />
                {isLoading && (
                  <span className="absolute bottom-5 rounded-full bg-gray-800 px-4 py-2 text-xs font-semibold text-white shadow">
                    Loading menu...
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
        {dishes.length > 1 && (
          <div
            className="flex items-center justify-center gap-2 pb-7"
            aria-label="Featured dish slides"
          >
            {dishes.map((dish, index) => (
              <button
                key={dish.normalizedTitle || `${dish.title}-${index}`}
                type="button"
                onClick={() => setActiveSlide(index)}
                aria-label={`Show ${dish.title}`}
                aria-current={activeSlide === index ? "true" : undefined}
                className={`h-2.5 rounded-full transition-all ${activeSlide === index ? "w-7 bg-green-600" : "w-2.5 bg-gray-300 hover:bg-green-400 dark:bg-gray-600"}`}
              />
            ))}
          </div>
        )}
      </section>
      <QuickOrderModal
        dish={currentDish}
        open={isQuickOrderOpen}
        onClose={() => setIsQuickOrderOpen(false)}
      />
    </>
  );
};

export default HeroSection;
