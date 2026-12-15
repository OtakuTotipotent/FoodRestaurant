const Joi = require("joi");
const FoodProduct = require("../models/product");
const { getRestaurantSettings } = require("../services/restaurantSettings");
const { ONLINE_PAYMENTS_CONFIGURED } = require("../configs/index");
const FoodProductDTO = require("../utils/productDTO");

const PUBLIC_PAGES = [
  {
    title: "Home",
    description: "Featured dishes, popular food, menu and quick ordering.",
    url: "/",
    keywords: "home welcome featured popular dishes order food",
  },
  {
    title: "Popular Dishes",
    description: "Explore FoodRest's featured and popular dishes.",
    url: "/#dishes",
    keywords:
      "popular favorites featured dishes burgers pizza food recommendations",
  },
  {
    title: "FoodRest Menu",
    description: "Explore menu categories and today's specials.",
    url: "/#menu",
    keywords: "menu categories specials meals dishes food",
  },
  {
    title: "Quick Order",
    description: "Choose a dish and start a guest order without an account.",
    url: "/#order",
    keywords: "quick order start order guest checkout buy food",
  },
  {
    title: "Customer Reviews",
    description: "Visit the FoodRest customer review section.",
    url: "/#reviews",
    keywords: "reviews feedback customer experience rating",
  },
  {
    title: "Menu and Products",
    description: "Browse dishes, food categories, sizes and prices.",
    url: "/products",
    keywords:
      "menu products dishes pizza burger sandwich roll shawarma pasta fries drinks",
  },
  {
    title: "About FoodRest",
    description: "Learn about FoodRest and what we serve.",
    url: "/about",
    keywords: "about restaurant story foodrest quality service",
  },
  {
    title: "Track an Order",
    description:
      "Track a guest order using its order reference and phone number.",
    url: "/track-order",
    keywords: "track order status guest order reference phone delivery pickup",
  },
  {
    title: "My Orders",
    description: "Review previous orders on your FoodRest account.",
    url: "/orders",
    keywords: "my orders order history previous purchases",
  },
  {
    title: "Favorites",
    description: "Find dishes you have saved to your favorites.",
    url: "/favorites",
    keywords: "favorites saved dishes heart bookmarked",
  },
  {
    title: "My Account",
    description: "Manage your profile and account details.",
    url: "/account",
    keywords: "account profile settings customer details",
  },
  {
    title: "Shopping Cart",
    description: "Review dishes and quantities before checkout.",
    url: "/cart",
    keywords: "cart basket bag items",
  },
  {
    title: "Checkout",
    description: "Place an order with or without a FoodRest account.",
    url: "/checkout",
    keywords: "checkout payment cash online delivery pickup schedule guest",
  },
  {
    title: "Sign In",
    description: "Sign in to manage your FoodRest account and order history.",
    url: "/signin",
    keywords: "login sign in account",
  },
  {
    title: "Create an Account",
    description: "Create a FoodRest account for a faster repeat checkout.",
    url: "/signup",
    keywords: "register signup create account",
  },
  {
    title: "Contact FoodRest",
    description: "Contact FoodRest by phone, WhatsApp or email.",
    url: "/#contact",
    keywords: "contact phone whatsapp email address support",
  },
];

const searchSchema = Joi.object({
  q: Joi.string().trim().min(1).max(100).required(),
  limit: Joi.number().integer().min(1).max(20).default(12),
});

const siteController = {
  async publicSettings(req, res, next) {
    try {
      const settings = await getRestaurantSettings();
      return res.status(200).json({
        settings: {
          restaurantName: settings.restaurantName,
          phone: settings.phone,
          whatsapp: settings.whatsapp,
          email: settings.email,
          address: settings.address,
          openingHours: settings.openingHours,
          socialLinks: settings.socialLinks,
          deliveryFee: settings.deliveryFee,
          allowDelivery: settings.allowDelivery,
          allowPickup: settings.allowPickup,
          allowCashPayment: settings.allowCashPayment,
          allowOnlinePayment: settings.allowOnlinePayment,
          onlinePaymentsAvailable:
            settings.allowOnlinePayment && ONLINE_PAYMENTS_CONFIGURED,
        },
      });
    } catch (error) {
      return next(error);
    }
  },

  async search(req, res, next) {
    try {
      const { error, value } = searchSchema.validate(req.query);
      if (error) return next(error);

      const query = value.q;
      const terms = query.toLocaleLowerCase("en").split(/\s+/).filter(Boolean);
      const expressions = terms.map(
        (term) => new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"),
      );
      const settings = await getRestaurantSettings();

      const [products] = await Promise.all([
        FoodProduct.find({
          isAvailable: { $ne: false },
          quantity: { $gt: 0 },
          $and: expressions.map((expression) => ({
            $or: [
              { title: expression },
              { category: expression },
              { description: expression },
            ],
          })),
        })
          .sort({ title: 1 })
          .limit(8),
      ]);

      const pages = PUBLIC_PAGES.filter((page) => {
        const content =
          `${page.title} ${page.description} ${page.keywords}`.toLocaleLowerCase(
            "en",
          );
        return terms.some((term) => content.includes(term));
      }).slice(0, 8);

      const results = [
        ...products.map((product) => ({
          type: "product",
          id: String(product._id),
          title: product.title,
          description: `${product.category} · ${product.size}`,
          category: product.category,
          price: product.price,
          image: new FoodProductDTO(product).image,
          url: `/products?search=${encodeURIComponent(product.title)}`,
        })),
        ...pages.map((page) => ({ type: "page", ...page })),
      ].slice(0, value.limit);

      return res.status(200).json({
        query,
        results,
        count: results.length,
        restaurantName: settings.restaurantName,
      });
    } catch (error) {
      return next(error);
    }
  },
};

module.exports = siteController;
