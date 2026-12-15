import { useMemo, useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { FaArrowRight } from "react-icons/fa6";
import { addToCart } from "../../store/cartSlice";
import SectionHeader from "../common/SectionHeader";
import { formatPrice } from "../../utils/productPricing";
import PrimaryButton from "../common/PrimaryButton";

const OrderSection = ({ products = [] }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const available = useMemo(
    () =>
      products.filter(
        (product) => product.isAvailable !== false && product.quantity > 0,
      ),
    [products],
  );
  const [productId, setProductId] = useState(available[0]?._id || "");
  const [quantity, setQuantity] = useState(1);
  const selected =
    available.find((item) => item._id === productId) || available[0];

  const handleContinue = (event) => {
    event.preventDefault();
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
    navigate("/checkout");
  };

  return (
    <section
      id="order"
      className="bg-green-50/70 px-5 py-12 dark:bg-white/3 sm:px-8 lg:px-12"
    >
      <div className="mx-auto max-w-4xl">
        <SectionHeader
          eyebrow="Quick order"
          title="Start your order"
          description="Choose a dish and continue to guest checkout. No account is required."
        />
        <form
          onSubmit={handleContinue}
          className="grid gap-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-black sm:grid-cols-[1fr_130px_auto] sm:items-end sm:p-6"
        >
          <label className="grid gap-2 text-sm font-semibold text-gray-700 dark:text-gray-200">
            Choose a dish or size
            <select
              required
              value={selected?._id || ""}
              onChange={(event) => {
                setProductId(event.target.value);
                setQuantity(1);
              }}
              className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none focus:border-green-600 dark:border-white/10 dark:bg-gray-900 dark:text-white"
            >
              <option value="" disabled>
                Select a dish
              </option>
              {available.map((item) => (
                <option key={item._id} value={item._id}>
                  {item.title} · {item.size} · {formatPrice(item.price)}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-2 text-sm font-semibold text-gray-700 dark:text-gray-200">
            Quantity
            <input
              type="number"
              min="1"
              max={selected?.quantity || 1}
              value={quantity}
              onChange={(event) =>
                setQuantity(
                  Math.max(
                    1,
                    Math.min(
                      Number(event.target.value) || 1,
                      selected?.quantity || 1,
                    ),
                  ),
                )
              }
              className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none focus:border-green-600 dark:border-white/10 dark:bg-gray-900 dark:text-white"
            />
          </label>
          <PrimaryButton
            type="submit"
            disabled={!selected}
            icon={<FaArrowRight />}
          >
            Continue
          </PrimaryButton>
          {!selected && (
            <p className="text-sm text-gray-500 sm:col-span-3">
              The menu is currently empty. Please check back soon.
            </p>
          )}
        </form>
      </div>
    </section>
  );
};

export default OrderSection;
