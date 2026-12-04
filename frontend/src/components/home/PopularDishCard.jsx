import { Link } from "react-router-dom";
import { FaArrowRight } from "react-icons/fa6";

import ProductImage from "../common/ProductImage";
import { getDishPriceLabel } from "../../utils/productPricing";

const PopularDishCard = ({ dish }) => {
  return (
    <article className="group overflow-hidden rounded-lg border border-gray-200 bg-white p-4 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-gray-700 dark:bg-gray-900">
      <ProductImage
        src={dish.image}
        alt={dish.title}
        className="h-44 w-full rounded-md bg-white dark:bg-gray-800"
      />

      <div className="pt-4 text-center">
        <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-green-600">
          {dish.category}
        </p>
        <h3 className="min-h-7 text-lg font-semibold text-blue-950 dark:text-white">
          {dish.title}
        </h3>
        <p className="mt-2 text-base font-semibold text-green-600">
          {getDishPriceLabel(dish)}
        </p>
        <Link
          to="/products"
          className="mt-4 inline-flex items-center justify-center gap-2 rounded-md bg-blue-950 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
        >
          Order now <FaArrowRight aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
};

export default PopularDishCard;
