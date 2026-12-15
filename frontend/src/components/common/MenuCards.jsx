import { FaArrowRight } from "react-icons/fa6";

import ProductImage from "./ProductImage";
import PrimaryButton from "./PrimaryButton";
import { getDishPriceLabel } from "../../utils/productPricing";

const MenuCards = ({ category, items = [] }) => {
  const cover = items[0];

  return (
    <article className="group overflow-hidden rounded-lg border border-gray-200 bg-white p-4 shadow-sm transition duration-200 hover:border-green-600/50 dark:border-gray-700 dark:bg-gray-900">
      <ProductImage
        src={cover?.image}
        alt={cover ? `${category} - ${cover.title}` : category}
        className="h-36 w-full rounded-md bg-white dark:bg-gray-800"
      />

      <div className="mt-4">
        <p className="text-xs font-bold uppercase tracking-wider text-green-600">
          {category}
        </p>
        <h3 className="mt-1 text-xl font-semibold text-gray-900 dark:text-white">
          {category}
        </h3>
      </div>

      <ul className="my-4 flex-1 divide-y divide-dashed divide-gray-200 dark:divide-gray-700">
        {items.slice(0, 8).map((dish) => (
          <li
            key={dish.normalizedTitle || dish.title}
            className="flex items-start justify-between gap-3 py-2 text-sm"
          >
            <span className="min-w-0 text-gray-600 dark:text-gray-300">
              {dish.title}
              {dish.variants.length > 1 && (
                <span className="mt-1 block text-xs text-gray-400 dark:text-gray-500">
                  {dish.variants.map((variant) => variant.size).join(" / ")}
                </span>
              )}
            </span>
            <span className="shrink-0 text-right font-semibold text-gray-900 dark:text-gray-100">
              {getDishPriceLabel(dish)}
            </span>
          </li>
        ))}
      </ul>

      <PrimaryButton
        to={`/products?category=${encodeURIComponent(category)}`}
        text={`Explore ${category}`}
        icon={<FaArrowRight aria-hidden="true" />}
      />
    </article>
  );
};

export default MenuCards;
