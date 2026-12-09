import { useState } from "react";
import {
  FaArrowRight,
  FaListUl,
  FaPizzaSlice,
  FaUtensils,
} from "react-icons/fa6";

import SectionHeader from "../common/SectionHeader";
import PizzaIllustration from "../common/PizzaIllustration";
import PrimaryButton from "../common/PrimaryButton";

const AboutSection = ({ categoryCount = 0, hasMultipleSizes = false }) => {
  const [gifFailed, setGifFailed] = useState(false);

  return (
    <section
      id="about"
      className="scroll-mt-20 bg-white py-14 dark:bg-gray-900 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <SectionHeader eyebrow="About Us" title="Why choose us?" />

        <div className="grid items-center gap-8 md:grid-cols-2 md:gap-10">
          {/* Image */}
          <div className="flex min-h-72.5 items-center justify-center overflow-hidden rounded-3xl bg-[#9aaa88] p-5 sm:min-h-97.5 sm:p-8">
            {!gifFailed ? (
              <img
                src="/pizza.gif"
                alt="FoodRest food preparation and restaurant experience"
                loading="lazy"
                onError={() => setGifFailed(true)}
                className="relative z-10 h-full w-full max-w-107.5 object-contain"
              />
            ) : (
              <PizzaIllustration />
            )}
          </div>

          {/* Text */}
          <div>
            <h3 className="text-3xl font-bold leading-tight text-blue-950 dark:text-white sm:text-4xl">
              Pizza, Burgers &amp; More
            </h3>
            <p className="mt-4 text-sm leading-7 text-gray-600 dark:text-gray-300 sm:text-base">
              FoodRest brings together a menu of pizzas, burgers, sandwiches,
              shawarma, paratha rolls, wraps, fries, pasta, wings and more.
            </p>
            <p className="mt-3 text-sm leading-7 text-gray-600 dark:text-gray-300 sm:text-base">
              Browse available dishes, compare sizes and see prices in PKR
              before choosing what you would like to order.
            </p>

            <div className="mt-6 grid gap-2 sm:grid-cols-2">
              <div className="flex items-center justify-center gap-3 rounded-md border border-gray-300 bg-gray-100 px-4 py-3 text-sm text-blue-950 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100">
                <FaPizzaSlice
                  className="text-lg text-green-600"
                  aria-hidden="true"
                />
                Pizza &amp; More
              </div>
              <div className="flex items-center justify-center gap-3 rounded-md border border-gray-300 bg-gray-100 px-4 py-3 text-sm text-blue-950 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100">
                <FaListUl
                  className="text-lg text-green-600"
                  aria-hidden="true"
                />
                {categoryCount > 0
                  ? `${categoryCount} Menu Categories`
                  : "Menu Variety"}
              </div>
              <div className="flex items-center justify-center gap-3 rounded-md border border-gray-300 bg-gray-100 px-4 py-3 text-sm text-blue-950 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 sm:col-span-2">
                <FaUtensils
                  className="text-lg text-green-600"
                  aria-hidden="true"
                />
                {hasMultipleSizes
                  ? "Multiple Sizes Available"
                  : "Explore the Menu"}
              </div>

              <PrimaryButton
                to="/products"
                text="Explore menu"
                icon={<FaArrowRight aria-hidden="true" />}
                className="justify-center sm:col-span-2 mt-0"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
