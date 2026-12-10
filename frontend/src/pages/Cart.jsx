import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { FaMinus, FaPlus, FaTrash } from "react-icons/fa6";

import ProductImage from "../components/common/ProductImage";

import {
  clearCart,
  removeFromCart,
  setCartItemQuantity,
} from "../store/cartSlice";

import { formatPrice } from "../utils/productPricing";

const CartPage = () => {
  const dispatch = useDispatch();

  const items = useSelector((state) => state.cart.items);

  const itemCount = items.reduce((total, item) => total + item.quantity, 0);

  const subtotal = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );

  return (
    <>
      {/* header */}
      <section className="mb-8 mx-auto max-w-5xl px-5 sm:px-8">
        <p className="text-sm font-semibold dark:text-whit">Your Selection</p>

        <h1 className="mt-1 text-3xl font-bold text-green-600">
          Shopping cart
        </h1>

        <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
          {itemCount} item{itemCount === 1 ? "" : "s"} selected
        </p>
      </section>

      {items.length === 0 ? (
        <section className="mx-auto max-w-5xl px-5 sm:px-8 rounded-lg border border-dashed border-gray-300 bg-gray-50 py-14 text-center dark:border-gray-700 dark:bg-gray-800">
          <h2 className="text-xl font-semibold text-blue-950 dark:text-white">
            Your cart is empty
          </h2>

          <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
            Explore our menu and add something delicious.
          </p>

          <Link
            to="/products"
            className="mt-6 inline-flex rounded-md bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700"
          >
            Explore products
          </Link>
        </section>
      ) : (
        <section className="mx-auto max-w-5xl px-5 sm:px-8 grid gap-6 lg:grid-cols-[1fr_300px]">
          {/* Cart items */}
          <div className="grid gap-4">
            {items.map((item) => (
              <article
                key={item.productId}
                className="grid grid-cols-[96px_1fr] gap-4 rounded-lg border border-gray-200 bg-white p-3 dark:border-gray-700 dark:bg-gray-900 sm:grid-cols-[120px_1fr]"
              >
                <ProductImage
                  src={item.image}
                  alt={item.title}
                  className="h-28 w-full rounded-md"
                />

                <div className="flex min-w-0 flex-col justify-between gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase text-green-600">
                        {item.category}
                      </p>

                      <h2 className="mt-1 font-semibold text-blue-950 dark:text-white">
                        {item.title}
                      </h2>

                      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Size: {item.size}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => dispatch(removeFromCart(item.productId))}
                      aria-label={`Remove ${item.title} from cart`}
                      className="shrink-0 text-gray-400 transition hover:text-red-500"
                    >
                      <FaTrash />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3 rounded-md bg-gray-100 px-2 py-1.5 dark:bg-gray-800">
                      <button
                        type="button"
                        disabled={item.quantity <= 1}
                        onClick={() =>
                          dispatch(
                            setCartItemQuantity({
                              productId: item.productId,
                              quantity: item.quantity - 1,
                            }),
                          )
                        }
                        className="text-green-600 disabled:opacity-40"
                        aria-label="Decrease item quantity"
                      >
                        <FaMinus />
                      </button>

                      <span className="text-sm font-semibold text-blue-950 dark:text-white">
                        {item.quantity}
                      </span>

                      <button
                        type="button"
                        disabled={item.quantity >= item.stock}
                        onClick={() =>
                          dispatch(
                            setCartItemQuantity({
                              productId: item.productId,
                              quantity: item.quantity + 1,
                            }),
                          )
                        }
                        className="text-green-600 disabled:opacity-40"
                        aria-label="Increase item quantity"
                      >
                        <FaPlus />
                      </button>
                    </div>

                    <p className="font-semibold text-green-600">
                      {formatPrice(item.price * item.quantity)}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Summary */}
          <aside className="h-fit rounded-lg border border-gray-200 bg-gray-50 p-5 dark:border-gray-700 dark:bg-gray-800">
            <h2 className="text-lg font-semibold text-blue-950 dark:text-white">
              Order summary
            </h2>

            <div className="mt-5 flex justify-between gap-3 text-sm text-gray-600 dark:text-gray-300">
              <span>Subtotal</span>
              <span className="font-semibold text-blue-950 dark:text-white">
                {formatPrice(subtotal)}
              </span>
            </div>

            <p className="mt-3 text-xs leading-5 text-gray-500 dark:text-gray-400">
              Delivery charges and final billing will be calculated during
              checkout.
            </p>

            <button
              type="button"
              disabled
              className="mt-6 w-full cursor-not-allowed rounded-md bg-green-600 px-4 py-3 text-sm font-semibold text-white opacity-50"
              title="Checkout will be available when order creation is implemented."
            >
              Checkout unavailable
            </button>

            <Link
              to="/products"
              className="mt-4 block text-center text-sm font-semibold text-green-600 hover:underline"
            >
              Continue shopping
            </Link>

            <button
              type="button"
              onClick={() => dispatch(clearCart())}
              className="mt-5 w-full text-xs font-semibold text-red-500 hover:underline"
            >
              Clear cart
            </button>
          </aside>
        </section>
      )}
    </>
  );
};

export default CartPage;
