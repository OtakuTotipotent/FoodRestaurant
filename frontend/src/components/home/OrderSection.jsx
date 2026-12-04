import { Link } from "react-router-dom";
import { FaArrowRight } from "react-icons/fa6";

import SectionHeader from "../common/SectionHeader";

const fieldClassName =
  "min-w-0 rounded-md border border-transparent bg-gray-100 px-3 py-3 text-sm text-blue-950 outline-none transition placeholder:font-normal placeholder:text-gray-500 focus:border-green-600 focus:ring-2 focus:ring-green-600/20 dark:bg-gray-800 dark:text-white dark:placeholder:text-gray-500";

const OrderSection = () => {
  return (
    <section
      id="order"
      className="scroll-mt-20 bg-gray-100 py-14 dark:bg-gray-800 sm:py-16"
    >
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <SectionHeader eyebrow="Order Now" title="Place your order" />

        <form
          onSubmit={(event) => event.preventDefault()}
          className="grid gap-4 rounded-lg border border-gray-200 bg-white p-5 shadow-md dark:border-gray-700 dark:bg-gray-900 sm:grid-cols-2 sm:p-7"
        >
          <label className="grid gap-2 text-sm text-gray-600 dark:text-gray-300">
            Your Name
            <input
              type="text"
              name="customerName"
              placeholder="Enter your name"
              className={fieldClassName}
            />
          </label>

          <label className="grid gap-2 text-sm text-gray-600 dark:text-gray-300">
            Your Number
            <input
              type="tel"
              name="phone"
              placeholder="Enter your mobile number"
              className={fieldClassName}
            />
          </label>

          <label className="grid gap-2 text-sm text-gray-600 dark:text-gray-300">
            Your Order
            <input
              type="text"
              name="order"
              placeholder="e.g. Chicken Tikka Pizza"
              className={fieldClassName}
            />
          </label>

          <label className="grid gap-2 text-sm text-gray-600 dark:text-gray-300">
            Additional Item (Optional)
            <input
              type="text"
              name="additionalItems"
              placeholder="e.g. Fries or a drink"
              className={fieldClassName}
            />
          </label>

          <label className="grid gap-2 text-sm text-gray-600 dark:text-gray-300">
            How Much?
            <input
              type="number"
              name="quantity"
              min="1"
              placeholder="How many orders?"
              className={fieldClassName}
            />
          </label>

          <label className="grid gap-2 text-sm text-gray-600 dark:text-gray-300">
            Date &amp; Time
            <input
              type="datetime-local"
              name="deliveryDate"
              className={fieldClassName}
            />
          </label>

          <label className="grid gap-2 text-sm text-gray-600 dark:text-gray-300">
            Your Address
            <textarea
              name="address"
              rows="5"
              placeholder="Enter your address"
              className={`${fieldClassName} resize-y`}
            />
          </label>

          <label className="grid gap-2 text-sm text-gray-600 dark:text-gray-300">
            Your Message
            <textarea
              name="message"
              rows="5"
              placeholder="Enter your message"
              className={`${fieldClassName} resize-y`}
            />
          </label>

          <div className="sm:col-span-2">
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                disabled
                title="Online ordering will be enabled when the order API is implemented."
                className="cursor-not-allowed rounded-md bg-blue-950 px-6 py-3 text-sm font-semibold text-white opacity-60"
              >
                Submit order
              </button>
              <Link
                to="/products"
                className="inline-flex items-center gap-2 text-sm font-semibold text-green-600 transition hover:text-green-700"
              >
                Browse menu <FaArrowRight aria-hidden="true" />
              </Link>
            </div>
            <p className="mt-3 text-xs leading-5 text-gray-500 dark:text-gray-400">
              Online ordering is not connected yet. This form is a design
              preview; information entered here is not submitted or stored.
            </p>
          </div>
        </form>
      </div>
    </section>
  );
};

export default OrderSection;
