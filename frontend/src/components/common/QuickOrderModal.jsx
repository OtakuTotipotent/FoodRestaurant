import { useEffect, useMemo, useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { FaMinus, FaPlus, FaXmark } from "react-icons/fa6";
import { addToCart } from "../../store/cartSlice";
import { formatPrice } from "../../utils/productPricing";
import ProductImage from "./ProductImage";
import PrimaryButton from "./PrimaryButton";

const QuickOrderModal = ({ dish, open, onClose }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const availableVariants = useMemo(
    () =>
      (dish?.variants || []).filter(
        (item) => item.isAvailable !== false && item.quantity > 0,
      ),
    [dish],
  );
  const [variantId, setVariantId] = useState("");
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setVariantId(availableVariants[0]?._id || "");
    setQuantity(1);
  }, [dish, open, availableVariants]);

  if (!open || !dish) return null;
  const selected =
    availableVariants.find((item) => item._id === variantId) ||
    availableVariants[0];
  const addAndContinue = () => {
    if (!selected) return;
    dispatch(
      addToCart({
        productId: selected._id,
        title: selected.title,
        category: selected.category,
        size: selected.size,
        price: selected.price,
        image: selected.image,
        stock: selected.quantity,
        quantity,
      }),
    );
    onClose();
    navigate("/checkout");
  };

  return (
    <div
      className="fixed inset-0 z-100 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-order-title"
        className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-5 shadow-2xl dark:border-white/10 dark:bg-gray-950 sm:p-6"
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-green-600">
              Quick order
            </p>
            <h2
              id="quick-order-title"
              className="mt-1 text-xl font-bold text-gray-900 dark:text-white"
            >
              {dish.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quick order"
            className="grid h-9 w-9 place-items-center rounded-full bg-gray-100 text-green-700 transition hover:bg-green-600 hover:text-white dark:bg-white/10 dark:text-green-400"
          >
            <FaXmark />
          </button>
        </div>
        <ProductImage
          src={dish.image}
          alt={dish.title}
          className="h-40 w-full rounded-xl bg-gray-50 dark:bg-gray-900"
        />
        {availableVariants.length ? (
          <>
            <label className="mt-4 grid gap-2 text-sm font-medium text-gray-700 dark:text-gray-200">
              Choose size
              <select
                value={selected?._id || ""}
                onChange={(event) => {
                  setVariantId(event.target.value);
                  setQuantity(1);
                }}
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-3 text-sm text-gray-900 outline-none focus:border-green-600 dark:border-white/10 dark:bg-gray-900 dark:text-white"
              >
                {availableVariants.map((variant) => (
                  <option key={variant._id} value={variant._id}>
                    {variant.size} · {formatPrice(variant.price)}
                  </option>
                ))}
              </select>
            </label>
            <div className="mt-4 flex items-center justify-between">
              <span className="text-sm font-medium text-gray-600 dark:text-gray-300">
                Quantity
              </span>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  disabled={quantity <= 1}
                  onClick={() =>
                    setQuantity((current) => Math.max(1, current - 1))
                  }
                  className="grid h-9 w-9 place-items-center rounded-full bg-gray-100 text-green-700 disabled:opacity-40 dark:bg-white/10 dark:text-green-400"
                >
                  <FaMinus />
                </button>
                <span className="min-w-5 text-center font-semibold text-gray-900 dark:text-white">
                  {quantity}
                </span>
                <button
                  type="button"
                  disabled={!selected || quantity >= selected.quantity}
                  onClick={() =>
                    setQuantity((current) =>
                      Math.min(selected.quantity, current + 1),
                    )
                  }
                  className="grid h-9 w-9 place-items-center rounded-full bg-gray-100 text-green-700 disabled:opacity-40 dark:bg-white/10 dark:text-green-400"
                >
                  <FaPlus />
                </button>
              </div>
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-gray-200 pt-4 dark:border-white/10">
              <div>
                <p className="text-xs text-gray-500">Estimated item total</p>
                <p className="text-lg font-bold text-green-600">
                  {formatPrice((selected?.price || 0) * quantity)}
                </p>
              </div>
              <PrimaryButton type="button" onClick={addAndContinue}>
                Continue to checkout
              </PrimaryButton>
            </div>
            <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
              No account required. You can complete checkout as a guest.
            </p>
          </>
        ) : (
          <p className="mt-4 rounded-lg bg-gray-50 p-4 text-sm text-gray-600 dark:bg-gray-900 dark:text-gray-300">
            This dish is currently unavailable. Browse the menu for other
            options.
          </p>
        )}
      </section>
    </div>
  );
};

export default QuickOrderModal;
