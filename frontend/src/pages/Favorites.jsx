import { useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { FaHeart, FaTrashCan } from "react-icons/fa6";
import useProducts from "../hooks/useProducts";
import { groupProductsByTitle } from "../utils/productGrouping";
import { clearFavorites } from "../store/favoritesSlice";
import ProductCard from "../components/products/ProductCard";
import CardSkeleton from "../components/common/CardSkeleton";
import PrimaryButton from "../components/common/PrimaryButton";

const FavoritesPage = () => {
  const dispatch = useDispatch();
  const favoriteKeys = useSelector((state) => state.favorites.dishKeys);
  const { products, isLoading, error, refetch } = useProducts({
    page: 1,
    limit: 100,
    grouped: false,
    available: "all",
  });
  const favoriteDishes = useMemo(
    () =>
      groupProductsByTitle(products).filter((dish) =>
        favoriteKeys.includes(dish.normalizedTitle),
      ),
    [products, favoriteKeys],
  );

  return (
    <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-12">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-green-600">Saved dishes</p>
          <h1 className="mt-1 flex items-center gap-3 text-3xl font-bold text-green-600">
            <FaHeart aria-hidden="true" /> Favorites
          </h1>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
            Your favorite dishes are saved on this device.
          </p>
        </div>
        {favoriteKeys.length > 0 && (
          <button
            type="button"
            onClick={() => dispatch(clearFavorites())}
            className="inline-flex items-center gap-2 rounded-md border border-green-600 px-4 py-2.5 text-sm font-semibold text-green-700 transition hover:opacity-75 dark:text-green-400"
          >
            <FaTrashCan /> Clear favorites
          </button>
        )}
      </div>

      {isLoading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <CardSkeleton />
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
          <p>{error}</p>
          <button
            type="button"
            onClick={refetch}
            className="mt-3 font-semibold underline"
          >
            Try again
          </button>
        </div>
      ) : favoriteDishes.length > 0 ? (
        <div className="grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {favoriteDishes.map((dish) => (
            <ProductCard key={dish.normalizedTitle} dish={dish} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 px-6 py-14 text-center dark:border-white/10 dark:bg-white/3">
          <FaHeart className="mx-auto text-3xl text-green-600" />
          <h2 className="mt-4 text-xl font-semibold text-gray-900 dark:text-white">
            No favorites yet
          </h2>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
            Save dishes from the menu using the heart icon. They will appear
            here.
          </p>
          <PrimaryButton to="/products" className="mt-5">
            Explore the menu
          </PrimaryButton>
        </div>
      )}
      {favoriteKeys.length > 0 &&
        !isLoading &&
        favoriteDishes.length === 0 &&
        !error && (
          <p className="mt-5 text-xs text-gray-500 dark:text-gray-400">
            Some saved dishes may have been removed from the current menu.
          </p>
        )}
    </section>
  );
};

export default FavoritesPage;
