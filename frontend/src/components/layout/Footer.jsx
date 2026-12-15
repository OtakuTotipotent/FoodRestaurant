import { Link } from "react-router-dom";
import {
  FaFacebookF,
  FaInstagram,
  FaTiktok,
  FaXTwitter,
  FaPhone,
  FaWhatsapp,
  FaEnvelope,
  FaLocationDot,
  FaClock,
} from "react-icons/fa6";
import { useSiteSettings } from "../../context/SiteSettingsContext";

const Footer = () => {
  const { settings } = useSiteSettings();
  const phoneHref = (settings.phone || "").replace(/[^0-9+]/g, "");
  const whatsappHref = (settings.whatsapp || settings.phone || "").replace(
    /\D/g,
    "",
  );
  const socialItems = [
    ["Facebook", settings.socialLinks?.facebook, FaFacebookF],
    ["Instagram", settings.socialLinks?.instagram, FaInstagram],
    ["TikTok", settings.socialLinks?.tiktok, FaTiktok],
    ["X", settings.socialLinks?.x, FaXTwitter],
  ].filter(([, url]) => Boolean(url));
  const linkClass =
    "text-sm text-gray-600 transition hover:text-green-600 dark:text-gray-300 dark:hover:text-green-400";

  return (
    <footer
      id="contact"
      className="border-t border-gray-200 bg-white px-5 py-10 dark:border-white/10 dark:bg-black sm:px-8 lg:px-12"
    >
      <div className="mx-auto grid max-w-7xl gap-8 sm:grid-cols-2 lg:grid-cols-4">
        <div className="grid content-start gap-3">
          <Link to="/" className="text-xl font-bold text-green-600">
            {settings.restaurantName || "FoodRest"}.
          </Link>
          <p className="max-w-xs text-sm leading-6 text-gray-600 dark:text-gray-300">
            Freshly prepared food, convenient ordering and service that brings
            people together.
          </p>
          <div className="flex flex-wrap gap-2">
            {socialItems.map(([label, url, Icon]) => (
              <a
                key={label}
                href={url}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
                className="grid h-9 w-9 place-items-center rounded-full bg-green-50 text-green-700 transition hover:bg-green-600 hover:text-white dark:bg-white/10 dark:text-green-400"
              >
                <Icon />
              </a>
            ))}
          </div>
        </div>

        <div className="grid content-start gap-3">
          <h2 className="font-semibold text-green-600">Explore</h2>
          <Link to="/" className={linkClass}>
            Home
          </Link>
          <Link to="/products" className={linkClass}>
            Menu & dishes
          </Link>
          <Link to="/about" className={linkClass}>
            About FoodRest
          </Link>
          <Link to="/cart" className={linkClass}>
            Your cart
          </Link>
          <Link to="/favorites" className={linkClass}>
            Your favorites
          </Link>
          <Link to="/track-order" className={linkClass}>
            Track an order
          </Link>
        </div>

        <div className="grid content-start gap-3">
          <h2 className="font-semibold text-green-600">Order support</h2>
          <Link to="/checkout" className={linkClass}>
            Guest checkout
          </Link>
          <Link to="/orders" className={linkClass}>
            My orders
          </Link>
          <a href="/#order" className={linkClass}>
            Quick order
          </a>
          {settings.openingHours && (
            <p className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-300">
              <FaClock className="mt-1 shrink-0 text-green-600" />
              {settings.openingHours}
            </p>
          )}
        </div>

        <div className="grid content-start gap-3">
          <h2 className="font-semibold text-green-600">Contact us</h2>
          {settings.phone && (
            <a
              href={`tel:${phoneHref}`}
              className={`${linkClass} flex items-center gap-2`}
            >
              <FaPhone className="text-green-600" />
              {settings.phone}
            </a>
          )}
          {settings.whatsapp && (
            <a
              href={`https://wa.me/${whatsappHref}`}
              target="_blank"
              rel="noreferrer"
              className={`${linkClass} flex items-center gap-2`}
            >
              <FaWhatsapp className="text-green-600" />
              WhatsApp
            </a>
          )}
          {settings.email && (
            <a
              href={`mailto:${settings.email}`}
              className={`${linkClass} flex items-center gap-2`}
            >
              <FaEnvelope className="text-green-600" />
              {settings.email}
            </a>
          )}
          {settings.address && (
            <p className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-300">
              <FaLocationDot className="mt-1 shrink-0 text-green-600" />
              {settings.address}
            </p>
          )}
        </div>
      </div>
      <div className="mx-auto mt-8 max-w-7xl border-t border-gray-200 pt-5 text-center text-xs text-gray-500 dark:border-white/10 dark:text-gray-400">
        © {new Date().getFullYear()}{" "}
        <span className="font-semibold text-green-600">
          {settings.restaurantName || "FoodRest"}
        </span>
        . All rights reserved.
      </div>
    </footer>
  );
};

export default Footer;
