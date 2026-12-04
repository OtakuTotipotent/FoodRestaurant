import { Link } from "react-router-dom";
import { FaArrowRight } from "react-icons/fa6";

import ProductImage from "../common/ProductImage";
import { getDishPriceLabel } from "../../utils/productPricing";

const MenuCategoryCard = ({ category, items = [] }) => {
  const cover = items[0];

  return (
    <article className="flex h-full flex-col rounded-lg border border-gray-200 bg-white p-4 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-gray-700 dark:bg-gray-900">
      <div className="relative">
        <ProductImage
          src={cover?.image}
          alt={cover ? `${category} - ${cover.title}` : category}
          className="h-36 w-full rounded-md bg-white dark:bg-gray-800"
        />
      </div>

      <div className="mt-4">
        <p className="text-xs font-bold uppercase tracking-wider text-green-600">
          {category}
        </p>
        <h3 className="mt-1 text-xl font-semibold text-blue-950 dark:text-white">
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
            <span className="shrink-0 text-right font-semibold text-blue-950 dark:text-gray-100">
              {getDishPriceLabel(dish)}
            </span>
          </li>
        ))}
      </ul>

      <Link
        to="/products"
        className="mt-auto inline-flex w-fit items-center gap-2 rounded-md bg-blue-950 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
      >
        Order now <FaArrowRight aria-hidden="true" />
      </Link>
    </article>
  );
};

export default MenuCategoryCard;
