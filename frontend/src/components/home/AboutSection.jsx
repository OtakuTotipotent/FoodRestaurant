import { Link } from "react-router-dom";
import {
  FaArrowRight,
  FaListUl,
  FaPizzaSlice,
  FaUtensils,
} from "react-icons/fa6";

import SectionHeader from "../common/SectionHeader";

const PizzaIllustration = () => {
  return (
    <svg
      viewBox="0 0 480 440"
      role="img"
      aria-label="Illustration of a freshly baked pizza"
      className="relative z-10 h-full w-full max-w-107.5 drop-shadow-sm"
    >
      <rect
        x="42"
        y="52"
        width="396"
        height="340"
        rx="24"
        fill="#674914"
        transform="rotate(-3 240 220)"
      />
      <rect
        x="57"
        y="67"
        width="366"
        height="310"
        rx="18"
        fill="#8C631C"
        transform="rotate(-3 240 220)"
      />
      <circle cx="240" cy="220" r="158" fill="#C96C24" />
      <circle cx="240" cy="220" r="145" fill="#EFAE48" />
      <circle cx="240" cy="220" r="131" fill="#FFE98E" />

      <g fill="#E45C32">
        <path d="M143 126c12-17 26-16 34 2l-7 34-31-5z" />
        <path d="M235 105c13-17 27-13 31 6l-12 30-29-10z" />
        <path d="M320 145c16-12 29-5 27 14l-20 25-25-19z" />
        <path d="M119 229c13-17 27-13 31 6l-12 30-29-10z" />
        <path d="M218 205c15-16 28-9 28 10l-18 26-26-16z" />
        <path d="M320 244c15-15 28-8 27 11l-19 25-25-17z" />
        <path d="M165 307c13-17 27-13 31 6l-12 30-29-10z" />
        <path d="M267 310c15-15 28-8 27 11l-19 25-25-17z" />
      </g>

      <g fill="#79A33E">
        <path d="M184 145c-29-19-42 5-24 24 12 10 27 1 24-24z" />
        <path d="M277 150c-5-30 20-37 29-13 5 15-8 26-29 13z" />
        <path d="M163 218c-26-18-42 4-24 23 12 11 27 2 24-23z" />
        <path d="M268 224c-7-29 18-38 29-15 7 15-5 27-29 15z" />
        <path d="M216 278c-28-18-42 5-22 23 12 10 27 0 22-23z" />
        <path d="M333 298c-7-27 17-37 28-15 7 15-5 27-28 15z" />
      </g>
      <g fill="#FFF4C2" opacity=".9">
        <circle cx="201" cy="183" r="6" />
        <circle cx="294" cy="190" r="5" />
        <circle cx="189" cy="264" r="5" />
        <circle cx="285" cy="278" r="6" />
        <circle cx="350" cy="208" r="4" />
        <circle cx="130" cy="183" r="4" />
      </g>
    </svg>
  );
};

const AboutSection = ({ categoryCount = 0, hasMultipleSizes = false }) => {
  return (
    <section
      id="about"
      className="scroll-mt-20 bg-white py-14 dark:bg-gray-900 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <SectionHeader eyebrow="About Us" title="Why choose us?" />

        <div className="grid items-center gap-8 md:grid-cols-2 md:gap-10">
          <div className="flex min-h-72.5 items-center justify-center overflow-hidden rounded-3xl bg-[#9aaa88] p-5 sm:min-h-97.5 sm:p-8">
            <PizzaIllustration />
          </div>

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
            </div>

            <Link
              to="/products"
              className="mt-5 inline-flex items-center gap-2 rounded-md bg-green-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
            >
              Explore menu <FaArrowRight aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
