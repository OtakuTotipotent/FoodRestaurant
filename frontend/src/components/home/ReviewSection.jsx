import { FaQuoteLeft } from "react-icons/fa6";

import SectionHeader from "../common/SectionHeader";

const ReviewSection = () => {
  return (
    <section
      id="reviews"
      className="scroll-mt-20 bg-white py-14 dark:bg-gray-900 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <SectionHeader eyebrow="Customer's Review" title="What they say" />

        <div className="mx-auto flex max-w-3xl flex-col items-center rounded-xl border border-gray-200 bg-gray-50 px-6 py-10 text-center shadow-sm dark:border-gray-700 dark:bg-gray-800 sm:px-12">
          <FaQuoteLeft className="text-3xl text-green-600" aria-hidden="true" />
          <p className="mt-4 text-lg font-semibold text-blue-950 dark:text-white">
            Your experience matters to us.
          </p>
          <p className="mt-2 max-w-xl text-sm leading-6 text-gray-600 dark:text-gray-300">
            Customer reviews will appear here when the review feature is
            available. We don't display made-up testimonials or ratings.
          </p>
        </div>
      </div>
    </section>
  );
};

export default ReviewSection;
