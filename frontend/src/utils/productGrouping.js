const SIZE_ORDER = ["Small", "Medium", "Large", "Extra"];

// Normalize product titles for comparison
export const normalizeProductTitle = (title) => {
  return String(title ?? "")
    .normalize("NFKC")
    .trim()
    .replace(/\s+/g, " ")
    .toLocaleLowerCase("en");
};

// Group products by normalized title
export const groupProductsByTitle = (products = []) => {
  const groups = new Map();

  products.forEach((product) => {
    const title = String(product.title ?? "")
      .trim()
      .replace(/\s+/g, " ");

    // Ignore products without a valid title
    if (!title) return;

    const normalizedTitle = normalizeProductTitle(title);

    if (!groups.has(normalizedTitle)) {
      groups.set(normalizedTitle, {
        title,
        normalizedTitle,
        category: product.category?.trim() || "Other",
        description: product.description || "",
        image: product.image || "",
        variants: [],
      });
    }

    const dish = groups.get(normalizedTitle);

    // Fill missing shared information from another variant
    if (!dish.description && product.description) {
      dish.description = product.description;
    }

    if (!dish.image && product.image) {
      dish.image = product.image;
    }

    // Store the original product as a size variant
    dish.variants.push(product);
  });

  // Sort product variants by size
  return Array.from(groups.values()).map((dish) => ({
    ...dish,

    variants: dish.variants.sort((a, b) => {
      const aIndex = SIZE_ORDER.indexOf(a.size);
      const bIndex = SIZE_ORDER.indexOf(b.size);

      const aOrder = aIndex === -1 ? SIZE_ORDER.length : aIndex;
      const bOrder = bIndex === -1 ? SIZE_ORDER.length : bIndex;

      return aOrder - bOrder;
    }),
  }));
};

// Group dishes by category
export const groupDishesByCategory = (dishes = []) => {
  const groups = new Map();

  dishes.forEach((dish) => {
    const category = String(dish.category || "Other")
      .trim()
      .replace(/\s+/g, " ");

    const key = category.toLocaleLowerCase("en");

    if (!groups.has(key)) {
      groups.set(key, {
        category,
        items: [],
      });
    }

    groups.get(key).items.push(dish);
  });

  return Array.from(groups.values());
};
