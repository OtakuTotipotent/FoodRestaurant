import { useMemo } from "react";
import useProducts from "../hooks/useProducts";
import {
  groupProductsByTitle,
  groupDishesByCategory,
} from "../utils/productGrouping";
import HeroSection from "../components/home/HeroSection";
import PopularProducts from "../components/home/PopularProducts";
import FoodRestMenu from "../components/home/FoodRestMenu";
import AboutSection from "../components/home/AboutSection";
import ReviewSection from "../components/home/ReviewSection";
import OrderSection from "../components/home/OrderSection";
import ErrorMessage from "../components/common/ErrorMessage";

const Home = () => {
  const { products, isLoading, error, refetch } = useProducts();
  const availableProducts = useMemo(
    () =>
      products.filter(
        (product) => product.isAvailable !== false && product.quantity > 0,
      ),
    [products],
  );
  const dishes = useMemo(
    () => groupProductsByTitle(availableProducts),
    [availableProducts],
  );
  const menuCategories = useMemo(() => groupDishesByCategory(dishes), [dishes]);
  const popularDishes = dishes.slice(0, 6);
  const featuredDishes = dishes.slice(0, 3);
  const hasMultipleSizes = dishes.some((dish) => dish.variants.length > 1);

  return (
    <>
      {error && <ErrorMessage error={error} refetch={refetch} />}
      <HeroSection dishes={featuredDishes} isLoading={isLoading} />
      <PopularProducts
        dishes={popularDishes}
        isLoading={isLoading}
        hasError={Boolean(error)}
      />
      <FoodRestMenu
        categories={menuCategories}
        isLoading={isLoading}
        hasError={Boolean(error)}
      />
      <AboutSection
        categoryCount={menuCategories.length}
        hasMultipleSizes={hasMultipleSizes}
      />
      <ReviewSection />
      <OrderSection products={availableProducts} />
    </>
  );
};

export default Home;
