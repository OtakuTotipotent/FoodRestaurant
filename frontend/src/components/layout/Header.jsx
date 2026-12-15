import { useState, useRef, useEffect } from "react";
import { NavLink } from "react-router-dom";
import { useSelector } from "react-redux";
import { useDispatch } from "react-redux";
import {
  FaHeart,
  FaCartShopping,
  FaUser,
  FaMagnifyingGlass,
  FaUtensils,
  FaBars,
  FaRightToBracket,
  FaGear,
  FaArrowRightFromBracket,
  FaUserPlus,
  FaHouse,
  FaXmark,
  FaBucket,
  FaWebAwesome,
  FaRoad,
  FaSun,
  FaMoon,
  FaUserShield,
} from "react-icons/fa6";
import { signout } from "../../api/auth";
import { resetUser } from "../../store/userSlice";
import { getApiErrorMessage } from "../../utils/apiError";
import { useTheme } from "../../context/ThemeContext";
import GlobalSearch from "../common/GlobalSearch";

// Header Component
export default function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const navMenuRef = useRef(null);
  const menuRef = useRef();
  const dispatch = useDispatch();

  // Theme toggle
  const { isDarkMode, toggleTheme } = useTheme();

  const {
    auth: isAuthenticated,
    authStatus,
    role,
  } = useSelector((state) => state.user);

  const cartItemCount = useSelector((state) =>
    state.cart.items.reduce((total, item) => total + item.quantity, 0),
  );

  // Close menus
  useEffect(() => {
    const handleOutsideInteraction = (event) => {
      if (navMenuRef.current && !navMenuRef.current.contains(event.target)) {
        setIsOpen(false);
      }

      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsUserMenuOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        setIsUserMenuOpen(false);
      }
    };

    document.addEventListener("pointerdown", handleOutsideInteraction);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideInteraction);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const nav_links = [
    { icon: <FaHouse />, name: "Home", path: "/" },
    { icon: <FaBucket />, name: "Products", path: "/products" },
    { icon: <FaRoad />, name: "Track Order", path: "/track-order" },
    { icon: <FaWebAwesome />, name: "About", path: "/about" },
  ];

  // Handle Sign Out
  const handleSignout = async () => {
    try {
      await signout();

      dispatch(resetUser());
    } catch (error) {
      console.error(getApiErrorMessage(error, "Sign out failed."));
    }
  };

  // Header Markup
  return (
    <nav className="fixed inset-x-0 top-0 z-50 flex items-center justify-between border-b border-gray-200/70 bg-white/85 px-4 py-3 backdrop-blur-xl dark:border-white/10 dark:bg-black/65">
      {/* Logo */}
      <NavLink
        to="/"
        className="text-gray-900 text-xl font-semibold flex gap-1.5 items-center dark:text-white"
      >
        <FaUtensils className="text-green-600" /> FoodRest.
      </NavLink>

      {/* Navbar */}
      <div ref={navMenuRef} className="relative">
        {/* Desktop */}
        <ul className="hidden md:flex gap-0.5 md:gap-1 items-center">
          {nav_links.map((link) => (
            <li key={link.path}>
              <NavLink
                to={link.path}
                end={link.path === "/"}
                className={({ isActive }) =>
                  `rounded-md py-2 px-3 text-sm transition ${
                    isActive
                      ? "bg-green-600 text-white"
                      : "text-gray-600 dark:text-gray-200 hover:bg-green-600 hover:text-white"
                  }`
                }
              >
                {link.name}
              </NavLink>
            </li>
          ))}
        </ul>

        {/* Toggle */}
        <button
          type="button"
          onClick={() => setIsOpen((current) => !current)}
          aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={isOpen}
          aria-controls="mobile-navigation"
          className="md:hidden cursor-pointer text-2xl text-green-600"
        >
          {isOpen ? <FaXmark /> : <FaBars />}
        </button>

        {/* Mobile */}
        {isOpen && (
          <ul
            id="mobile-navigation"
            className="absolute top-12 grid w-64 -translate-x-1/2 gap-1 rounded-xl border border-gray-200/70 bg-white/90 p-2 shadow-xl backdrop-blur-2xl dark:border-white/10 dark:bg-black/80 md:hidden"
          >
            {nav_links.map((link) => (
              <li key={link.path}>
                <NavLink
                  to={link.path}
                  end={link.path === "/"}
                  onClick={() => setIsOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-4 rounded px-5 py-2 text-gray-700 transition hover:bg-green-600 hover:text-white dark:text-gray-200 ${
                      isActive ? "bg-green-600 text-white" : ""
                    }`
                  }
                >
                  {link.icon}
                  {link.name}
                </NavLink>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* User & Auth */}
      <div className="flex gap-1 md:gap-2 items-center">
        {/* Global Search */}
        <button
          onClick={() => setIsSearchOpen(true)}
          className="h-10 w-10 rounded-full bg-gray-200 dark:bg-gray-700 text-green-600 hidden md:flex items-center justify-center hover:bg-green-600 hover:text-white transition-colors cursor-pointer"
        >
          <FaMagnifyingGlass />
        </button>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="h-10 w-10 rounded-full bg-gray-200 dark:bg-gray-700 text-green-600 hidden md:flex items-center justify-center hover:bg-green-600 hover:text-white transition cursor-pointer"
        >
          {isDarkMode ? <FaSun /> : <FaMoon />}
        </button>

        {/* Cart */}
        <NavLink
          to="/cart"
          aria-label={`Shopping cart with ${cartItemCount} items`}
          className={({ isActive }) =>
            `relative hidden h-10 w-10 items-center justify-center rounded-full transition-colors md:flex ${
              isActive
                ? "bg-green-600 text-white"
                : "bg-gray-200 text-green-600 hover:bg-green-600 hover:text-white dark:bg-gray-700"
            }`
          }
        >
          <FaCartShopping />

          {cartItemCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
              {cartItemCount > 99 ? "99+" : cartItemCount}
            </span>
          )}
        </NavLink>

        {/* Favorites */}
        <NavLink
          to="/favorites"
          className={({ isActive }) =>
            `h-10 w-10 rounded-full hidden md:flex items-center justify-center transition-colors ${
              isActive
                ? "bg-green-600 text-white"
                : "bg-gray-200 dark:bg-gray-700 text-green-600 hover:bg-green-600 hover:text-white"
            }`
          }
        >
          <FaHeart />
        </NavLink>

        {/* User Menu */}
        <div ref={menuRef} className="relative">
          <button
            onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
            className={`h-10 w-10 rounded-full bg-gray-200 dark:bg-gray-700 text-green-600 flex items-center justify-center hover:bg-green-600 hover:text-white transition-colors cursor-pointer ${isUserMenuOpen && "bg-green-600 dark:bg-green-600 text-white"}`}
          >
            <FaUser />
          </button>

          {isUserMenuOpen && authStatus !== "checking" && (
            <div className="absolute right-2 mt-4 z-40 grid w-56 overflow-hidden rounded-xl border border-gray-200/70 bg-white/90 shadow-xl backdrop-blur-2xl dark:border-white/10 dark:bg-black/80">
              {/* Global Search */}
              <button
                onClick={() => setIsSearchOpen(true)}
                className="flex cursor-pointer items-center gap-4 px-4 py-3 text-gray-700 hover:bg-green-600 hover:text-white dark:text-gray-200 md:hidden"
              >
                <FaMagnifyingGlass />
                Search
              </button>

              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                className="flex cursor-pointer items-center gap-4 px-4 py-3 text-gray-700 transition hover:bg-green-600 hover:text-white dark:text-gray-200 md:hidden"
              >
                {isDarkMode ? <FaSun /> : <FaMoon />}
                Theme
              </button>

              {/* Cart */}
              <NavLink
                to="/cart"
                className="flex items-center gap-4 px-4 py-3 text-gray-700 transition hover:bg-green-600 hover:text-white dark:text-gray-200 md:hidden"
                onClick={() => setIsUserMenuOpen(false)}
              >
                <FaCartShopping />
                Cart ({cartItemCount})
              </NavLink>

              <NavLink
                to="/favorites"
                onClick={() => setIsUserMenuOpen(false)}
                className="flex items-center gap-4 px-4 py-3 text-gray-700 transition hover:bg-green-600 hover:text-white dark:text-gray-200 md:hidden"
              >
                <FaHeart />
                Favorites
              </NavLink>

              {!isAuthenticated ? (
                <>
                  <NavLink
                    to="/signin"
                    className="px-4 py-3 text-green-600 hover:text-white hover:bg-green-600 flex items-center gap-4"
                  >
                    <FaRightToBracket />
                    Sign In
                  </NavLink>

                  <NavLink
                    to="/signup"
                    className="px-4 py-3 text-green-600 hover:text-white hover:bg-green-600 flex items-center gap-4"
                  >
                    <FaUserPlus />
                    Sign Up
                  </NavLink>
                </>
              ) : (
                <>
                  <NavLink
                    to="/orders"
                    onClick={() => setIsUserMenuOpen(false)}
                    className="flex cursor-pointer items-center gap-4 px-4 py-3 text-gray-700 transition hover:bg-green-600 hover:text-white dark:text-gray-200"
                  >
                    <FaRoad />
                    My Orders
                  </NavLink>

                  <NavLink
                    to="/account"
                    onClick={() => setIsUserMenuOpen(false)}
                    className="flex cursor-pointer items-center gap-4 px-4 py-3 text-gray-700 transition hover:bg-green-600 hover:text-white dark:text-gray-200"
                  >
                    <FaGear />
                    Account
                  </NavLink>

                  {role === "admin" && (
                    <NavLink
                      to="/admin"
                      className="flex cursor-pointer items-center gap-4 px-4 py-3 text-gray-700 transition hover:bg-green-600 hover:text-white dark:text-gray-200"
                    >
                      <FaUserShield />
                      Administration
                    </NavLink>
                  )}

                  <button
                    onClick={handleSignout}
                    className="flex cursor-pointer items-center gap-4 px-4 py-3 text-red-600 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-white/5"
                  >
                    <FaArrowRightFromBracket />
                    Sign Out
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
      <GlobalSearch
        open={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />
    </nav>
  );
}
