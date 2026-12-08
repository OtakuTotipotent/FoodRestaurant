import MenuCards from "../common/MenuCards";
import SectionHeader from "../common/SectionHeader";
import CardSkeleton from "../common/CardSkeleton";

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
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <CardSkeleton />
          </div>
        ) : categories.length > 0 ? (
          <div className="grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map(({ category, items }) => (
              <MenuCards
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
