import { useState } from "react";
import ProductImage from "./ProductImage";
import PrimaryButton from "./PrimaryButton";
import QuickOrderModal from "./QuickOrderModal";
import { getDishPriceLabel } from "../../utils/productPricing";

const PopularCards = ({ dish }) => {
  const [isQuickOrderOpen, setIsQuickOrderOpen] = useState(false);

  return (
    <>
      <article className="group overflow-hidden rounded-lg border border-gray-200 bg-white p-4 shadow-sm transition duration-200 hover:border-green-600/50 dark:border-gray-700 dark:bg-gray-900">
        <ProductImage
          src={dish.image}
          alt={dish.title}
          className="h-44 w-full rounded-md bg-white dark:bg-gray-800"
        />
        <div className="pt-4 text-center">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-green-600">
            {dish.category}
          </p>
          <h3 className="min-h-7 text-lg font-semibold text-gray-900 dark:text-white">
            {dish.title}
          </h3>
          <p className="mt-2 text-base font-semibold text-green-600">
            {getDishPriceLabel(dish)}
          </p>
          <PrimaryButton
            type="button"
            onClick={() => setIsQuickOrderOpen(true)}
            text="Order now"
          />
        </div>
      </article>
      <QuickOrderModal
        dish={dish}
        open={isQuickOrderOpen}
        onClose={() => setIsQuickOrderOpen(false)}
      />
    </>
  );
};

export default PopularCards;
