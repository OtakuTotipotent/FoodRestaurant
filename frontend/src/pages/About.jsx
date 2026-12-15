import {
  FaBagShopping,
  FaCalendarCheck,
  FaCreditCard,
  FaMagnifyingGlass,
  FaTruckFast,
  FaUtensils,
} from "react-icons/fa6";
import { useSiteSettings } from "../context/SiteSettingsContext";
import PrimaryButton from "../components/common/PrimaryButton";
import SecondaryButton from "../components/common/SecondaryButton";

const AboutPage = () => {
  const { settings } = useSiteSettings();
  const steps = [
    {
      icon: FaMagnifyingGlass,
      title: "Explore the menu",
      description:
        "Browse dishes, categories, sizes and prices before you decide.",
    },
    {
      icon: FaBagShopping,
      title: "Build your order",
      description: "Choose quantities and review your cart before checkout.",
    },
    {
      icon: FaCalendarCheck,
      title: "Choose when and how",
      description:
        "Select delivery or pickup, then order now or choose a future time.",
    },
    {
      icon: FaCreditCard,
      title: "Choose your payment",
      description:
        "Use cash on delivery / pickup or secure online payment when available.",
    },
  ];

  return (
    <div className="bg-white dark:bg-black">
      <section className="border-b border-gray-100 bg-green-50/70 px-5 py-16 dark:border-white/10 dark:bg-white/3 sm:px-8 sm:py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-8 md:grid-cols-[1.2fr_0.8fr]">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-green-600">
              About {settings.restaurantName || "FoodRest"}
            </p>
            <h1 className="mt-3 max-w-2xl text-4xl font-bold leading-tight text-green-600 sm:text-5xl">
              Good food choices, made easier.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-gray-600 dark:text-gray-300">
              FoodRest brings its menu, product details and ordering options
              together in one place. Explore what is available, compare sizes
              and prices, then place an order with or without an account.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <PrimaryButton to="/products">Explore the menu</PrimaryButton>
              <SecondaryButton to="/#order">
                Start a quick order
              </SecondaryButton>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-white p-5 shadow-sm dark:bg-gray-900">
              <FaUtensils className="text-2xl text-green-600" />
              <h2 className="mt-4 font-semibold text-gray-900 dark:text-white">
                Menu-led ordering
              </h2>
              <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                Clear options and pricing before checkout.
              </p>
            </div>
            <div className="rounded-2xl bg-white p-5 shadow-sm dark:bg-gray-900">
              <FaTruckFast className="text-2xl text-green-600" />
              <h2 className="mt-4 font-semibold text-gray-900 dark:text-white">
                Flexible fulfilment
              </h2>
              <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                Delivery or takeaway, depending on availability.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold text-green-600">How it works</p>
          <h2 className="mt-2 text-3xl font-bold text-green-600">
            From menu to order in a few steps
          </h2>
          <p className="mt-3 text-sm leading-6 text-gray-600 dark:text-gray-300">
            The ordering flow is designed to keep the important choices clear
            and straightforward.
          </p>
        </div>
        <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(({ icon: Icon, title, description }, index) => (
            <article
              key={title}
              className="rounded-xl border border-gray-200 bg-white p-5 transition hover:border-green-600/50 dark:border-white/10 dark:bg-gray-950"
            >
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-green-50 text-green-700 dark:bg-green-950/40 dark:text-green-400">
                <Icon />
              </span>
              <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-green-600">
                Step {index + 1}
              </p>
              <h3 className="mt-1 font-semibold text-gray-900 dark:text-white">
                {title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-gray-600 dark:text-gray-300">
                {description}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-gray-50 px-5 py-12 dark:bg-white/3 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-5">
          <div>
            <h2 className="text-2xl font-bold text-green-600">
              Need an update on an existing order?
            </h2>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
              Guest orders can be checked using the order reference and checkout
              phone number.
            </p>
          </div>
          <SecondaryButton to="/track-order">Track an order</SecondaryButton>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;
