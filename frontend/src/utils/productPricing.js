// Format product price in PKR
export const formatPrice = (price) => {
  const amount = Number(price);

  if (!Number.isFinite(amount)) {
    return "Price unavailable";
  }

  return `Rs. ${new Intl.NumberFormat("en-PK", {
    maximumFractionDigits: 0,
  }).format(amount)}`;
};

// Get the displayed price for a dish
export const getDishPriceLabel = (dish) => {
  const prices = (dish.variants || [])
    .map((variant) => Number(variant.price))
    .filter((price) => Number.isFinite(price));

  if (prices.length === 0) {
    return "Price unavailable";
  }

  const lowestPrice = Math.min(...prices);
  const highestPrice = Math.max(...prices);

  if (lowestPrice === highestPrice) {
    return formatPrice(lowestPrice);
  }

  return `From ${formatPrice(lowestPrice)}`;
};
