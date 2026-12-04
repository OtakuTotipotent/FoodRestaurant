import SectionHeader from "../common/SectionHeader";
import MenuCategoryCard from "./MenuCategoryCard";

const FoodRestMenu = ({
  categories = [],
  isLoading = false,
  hasError = false,
}) => {
  return (
    <section
      id="menu"
      className="scroll-mt-20 bg-white py-14 dark:bg-gray-900 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <SectionHeader eyebrow="FoodRest Menu" title="Today's specials" />

        {isLoading ? (
          <div className="grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }, (_, index) => (
              <div
                key={index}
                className="animate-pulse rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900"
              >
                <div className="h-36 rounded-md bg-gray-200 dark:bg-gray-700" />
                <div className="mt-5 h-4 w-1/2 rounded bg-gray-200 dark:bg-gray-700" />
                <div className="mt-3 h-5 w-2/3 rounded bg-gray-200 dark:bg-gray-700" />
                <div className="mt-5 h-24 rounded bg-gray-100 dark:bg-gray-800" />
                <div className="mt-4 h-10 w-32 rounded-md bg-gray-200 dark:bg-gray-700" />
              </div>
            ))}
          </div>
        ) : categories.length > 0 ? (
          <div className="grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map(({ category, items }) => (
              <MenuCategoryCard
                key={category.toLocaleLowerCase("en")}
                category={category}
                items={items}
              />
            ))}
          </div>
        ) : (
          <p className="rounded-lg border border-dashed border-gray-300 bg-gray-50 px-6 py-10 text-center text-sm text-gray-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400">
            {hasError
              ? "Menu categories are temporarily unavailable. Please try again shortly."
              : "Menu categories will appear here when products are added to FoodRest."}
          </p>
        )}
      </div>
    </section>
  );
};

export default FoodRestMenu;
