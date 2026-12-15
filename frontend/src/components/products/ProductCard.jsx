/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { FaCartPlus, FaHeart, FaMinus, FaPlus } from "react-icons/fa6";

import ProductImage from "../common/ProductImage";
import PrimaryButton from "../common/PrimaryButton";
import { addToCart } from "../../store/cartSlice";
import { toggleFavorite } from "../../store/favoritesSlice";
import { formatPrice } from "../../utils/productPricing";

const ProductCard = ({ dish }) => {
  const dispatch = useDispatch();
  const favoriteKeys = useSelector((state) => state.favorites.dishKeys);
  const isFavorite = favoriteKeys.includes(dish.normalizedTitle);

  const availableVariants = useMemo(
    () =>
      dish.variants.filter(
        (variant) =>
          variant.isAvailable !== false && Number(variant.quantity) > 0,
      ),
    [dish.variants],
  );

  const [selectedVariantId, setSelectedVariantId] = useState(
    String(availableVariants[0]?._id ?? dish.variants[0]?._id ?? ""),
  );

  const [selectedQuantity, setSelectedQuantity] = useState(1);

  const selectedVariant =
    dish.variants.find(
      (variant) => String(variant._id) === selectedVariantId,
    ) ||
    availableVariants[0] ||
    dish.variants[0];

  const stock = Math.max(0, Math.floor(Number(selectedVariant?.quantity) || 0));

  const canAddToCart =
    selectedVariant && selectedVariant.isAvailable !== false && stock > 0;

  useEffect(() => {
    const preferredVariant = availableVariants[0] || dish.variants[0];

    setSelectedVariantId(String(preferredVariant?._id || ""));
  }, [availableVariants, dish.variants]);

  useEffect(() => {
    setSelectedQuantity(1);
  }, [selectedVariantId]);

  const handleAddToCart = () => {
    if (!canAddToCart) return;

    dispatch(
      addToCart({
        productId: selectedVariant._id,
        title: dish.title,
        category: dish.category,
        size: selectedVariant.size,
        price: selectedVariant.price,
        image: selectedVariant.image || dish.image,
        stock,
        quantity: selectedQuantity,
      }),
    );
  };

  const isOutOfStock = !canAddToCart;

  return (
    <article className="group flex flex-col overflow-hidden rounded-lg bg-white p-4 shadow-sm transition duration-300 dark:bg-gray-800 border border-transparent hover:border-green-600/50">
      {/* Image */}
      <div className="relative">
        <ProductImage
          src={selectedVariant?.image || dish.image}
          alt={dish.title}
          className="h-48 w-full rounded-md bg-white dark:bg-gray-900"
        />

        <button
          type="button"
          onClick={() => dispatch(toggleFavorite(dish.normalizedTitle))}
          aria-label={
            isFavorite
              ? `Remove ${dish.title} from favorites`
              : `Add ${dish.title} to favorites`
          }
          aria-pressed={isFavorite}
          className={`absolute right-2 top-2 grid h-10 w-10 place-items-center rounded-full transition ${isFavorite ? "bg-green-600 text-white" : "bg-white/90 text-green-700 hover:bg-green-600 hover:text-white dark:bg-black/75 dark:text-green-400"}`}
        >
          <FaHeart />
        </button>

        <span
          className={`absolute left-2 top-2 rounded-full px-3 py-1 text-xs font-semibold ${
            isOutOfStock
              ? "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300"
              : "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300"
          }`}
        >
          {isOutOfStock ? "Unavailable" : "Available"}
        </span>
      </div>

      {/* Details & Action */}
      <div className="flex flex-1 flex-col pt-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-gray-900 dark:text-white">
          {dish.category}
        </p>

        <h3 className="mt-1 text-lg font-semibold text-green-600">
          {dish.title}
        </h3>

        <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-gray-600 dark:text-gray-300">
          {dish.description}
        </p>

        {/* Selector */}
        <div className="mt-4 grid gap-2">
          <label className="text-xs font-semibold text-gray-600 dark:text-gray-300 cursor-pointer">
            Select size
            <select
              value={selectedVariantId}
              onChange={(event) => setSelectedVariantId(event.target.value)}
              className="mt-1 w-full rounded-md border border-gray-200 bg-gray-100 px-3 py-2 text-sm text-gray-900 outline-none focus:ring-1 focus:ring-green-600/40 dark:border-gray-700 dark:bg-gray-800 dark:text-white cursor-pointer"
            >
              {dish.variants.map((variant) => {
                const available =
                  variant.isAvailable !== false && Number(variant.quantity) > 0;

                return (
                  <option
                    key={variant._id}
                    value={variant._id}
                    disabled={!available}
                  >
                    {variant.size} — {formatPrice(variant.price)}
                    {!available ? " (Unavailable)" : ""}
                  </option>
                );
              })}
            </select>
          </label>
        </div>

        {/* Pricing */}
        <div className="mt-4 flex items-center justify-between gap-3">
          <span className="text-base font-bold text-green-600">
            {selectedVariant
              ? formatPrice(selectedVariant.price)
              : "Unavailable"}
          </span>

          <span className="text-xs text-gray-500 dark:text-gray-400">
            {isOutOfStock ? "Out of stock" : `${stock} available`}
          </span>
        </div>

        {/* Buttons */}
        <div className="mt-4 flex items-center gap-3">
          <div className="flex items-center gap-3 rounded-md bg-gray-100 px-2 py-1.5 dark:bg-gray-800">
            <button
              type="button"
              onClick={() =>
                setSelectedQuantity((quantity) => Math.max(1, quantity - 1))
              }
              disabled={selectedQuantity <= 1 || isOutOfStock}
              aria-label="Decrease quantity"
              className="text-green-600 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
            >
              <FaMinus />
            </button>

            <span className="min-w-4 text-center text-sm font-semibold text-gray-900 dark:text-white">
              {selectedQuantity}
            </span>

            <button
              type="button"
              onClick={() =>
                setSelectedQuantity((quantity) => Math.min(stock, quantity + 1))
              }
              disabled={selectedQuantity >= stock || isOutOfStock}
              aria-label="Increase quantity"
              className="text-green-600 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
            >
              <FaPlus />
            </button>
          </div>

          <PrimaryButton
            type="button"
            size="sm"
            disabled={isOutOfStock}
            onClick={handleAddToCart}
            className="flex-1"
            icon={<FaCartPlus aria-hidden="true" />}
          >
            Add to cart
          </PrimaryButton>
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
