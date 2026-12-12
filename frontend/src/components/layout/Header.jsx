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
  FaGaugeHigh,
} from "react-icons/fa6";
import { signout } from "../../api/auth";
import { resetUser } from "../../store/userSlice";
import { getApiErrorMessage } from "../../utils/apiError";

// Header Component
export default function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const navMenuRef = useRef(null);
  const menuRef = useRef();
  const dispatch = useDispatch();

  const {
    auth: isAuthenticated,
    authStatus,
    role,
  } = useSelector((state) => state.user);

  const cartItemCount = useSelector((state) =>
    state.cart.items.reduce((total, item) => total + item.quantity, 0),
  );

  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem("theme");

    if (saved) {
      return saved === "dark";
    }
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  // Theme toggle
  useEffect(() => {
    const html = document.documentElement;

    if (darkMode) {
      html.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      html.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [darkMode]);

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
    { icon: <FaRoad />, name: "Order", path: "/orders" },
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
    <nav className="fixed top-0 left-0 right-0 px-4 py-3 flex items-center justify-between z-50 backdrop-blur-xl">
      {/* Logo */}
      <NavLink
        to="/"
        className="text-blue-950 text-xl font-medium flex gap-1.5 items-center dark:text-gray-200"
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
            className="md:hidden grid gap-1 p-2 absolute top-12 bg-green-600 dark:bg-gray-700 border border-gray-700/40 dark:border-green-600/40 rounded-lg w-64 -translate-x-1/2"
          >
            {nav_links.map((link) => (
              <li key={link.path}>
                <NavLink
                  to={link.path}
                  end={link.path === "/"}
                  onClick={() => setIsOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-4 rounded px-5 py-2 transition text-gray-200 ${
                      isActive
                        ? "bg-blue-950 text-white dark:bg-green-600"
                        : "hover:bg-blue-950 hover:text-white dark:hover:bg-green-600"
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
          onClick={() => prompt("Search anything within FoodRest.")}
          className="h-10 w-10 rounded-full bg-gray-200 dark:bg-gray-700 text-green-600 hidden md:flex items-center justify-center hover:bg-green-600 hover:text-white hover:rotate-12 transition-transform cursor-pointer"
        >
          <FaMagnifyingGlass />
        </button>

        {/* Theme Toggle */}
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="h-10 w-10 rounded-full bg-gray-200 dark:bg-gray-700 text-green-600 hidden md:flex items-center justify-center hover:bg-green-600 hover:text-white hover:rotate-12 transition cursor-pointer"
        >
          {darkMode ? <FaSun /> : <FaMoon />}
        </button>

        {/* Cart */}
        <NavLink
          to="/cart"
          aria-label={`Shopping cart with ${cartItemCount} items`}
          className={({ isActive }) =>
            `relative hidden h-10 w-10 items-center justify-center rounded-full transition-transform md:flex ${
              isActive
                ? "rotate-12 bg-green-600 text-white"
                : "bg-gray-200 text-green-600 hover:rotate-12 hover:bg-green-600 hover:text-white dark:bg-gray-700"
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
        {isAuthenticated && (
          <NavLink
            to="/favorites"
            className={({ isActive }) =>
              `h-10 w-10 rounded-full hidden md:flex items-center justify-center transition-transform ${
                isActive
                  ? "bg-green-600 text-white rotate-12"
                  : "bg-gray-200 dark:bg-gray-700 text-green-600 hover:bg-green-600 hover:text-white hover:rotate-12"
              }`
            }
          >
            <FaHeart />
          </NavLink>
        )}

        {/* Admin */}
        {isAuthenticated && role === "admin" && (
          <NavLink
            to="/admin"
            className={({ isActive }) =>
              `hidden md:flex items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold transition ${
                isActive
                  ? "bg-green-600 text-white"
                  : "text-green-600 hover:bg-green-600 hover:text-white"
              }`
            }
          >
            <FaGaugeHigh />
            Admin
          </NavLink>
        )}

        {/* User Menu */}
        <div ref={menuRef} className="relative">
          <button
            onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
            className={`h-10 w-10 rounded-full bg-gray-200 dark:bg-gray-700 text-green-600 flex items-center justify-center hover:bg-green-600 hover:text-white hover:rotate-12 transition-transform cursor-pointer ${isUserMenuOpen && "bg-green-600 dark:bg-green-600 text-white rotate-12"}`}
          >
            <FaUser />
          </button>

          {isUserMenuOpen && authStatus !== "checking" && (
            <div className="absolute right-2 mt-4 w-56 rounded-lg bg-blue-950 shadow-lg border border-gray-700/40 overflow-hidden grid z-40">
              {/* Global Search */}
              <button
                onClick={() => prompt("Search anything within FoodRest.")}
                className="px-4 py-3 text-white hover:bg-green-600 flex md:hidden items-center gap-4 cursor-pointer"
              >
                <FaMagnifyingGlass />
                Search
              </button>

              {/* Theme Toggle */}
              <button
                onClick={() => setDarkMode(!darkMode)}
                className="px-4 py-3 text-white hover:bg-green-600 flex md:hidden items-center gap-4 cursor-pointer"
              >
                {darkMode ? <FaSun /> : <FaMoon />}
                Theme
              </button>

              {/* Cart */}
              <NavLink
                to="/cart"
                className="flex items-center gap-4 px-4 py-3 text-white hover:bg-green-600 md:hidden"
              >
                <FaCartShopping />
                Cart ({cartItemCount})
              </NavLink>

              {!isAuthenticated ? (
                <>
                  <NavLink
                    to="signin"
                    className="px-4 py-3 text-green-600 hover:text-white hover:bg-green-600 flex items-center gap-4"
                  >
                    <FaRightToBracket />
                    Sign In
                  </NavLink>

                  <NavLink
                    to="signup"
                    className="px-4 py-3 text-green-600 hover:text-white hover:bg-green-600 flex items-center gap-4"
                  >
                    <FaUserPlus />
                    Sign Up
                  </NavLink>
                </>
              ) : (
                <>
                  <NavLink
                    to="favorites"
                    className="px-4 py-3 text-white hover:bg-green-600 flex md:hidden items-center gap-4 cursor-pointer"
                  >
                    <FaHeart />
                    Favorites
                  </NavLink>

                  <NavLink
                    to="settings"
                    className="px-4 py-3 text-white hover:bg-green-600 flex items-center gap-4 cursor-pointer"
                  >
                    <FaGear />
                    Settings
                  </NavLink>

                  {role === "admin" && (
                    <NavLink
                      to="/admin"
                      className="px-4 py-3 text-white hover:bg-green-600 flex items-center gap-4 cursor-pointer"
                    >
                      <FaGaugeHigh />
                      Admin Dashboard
                    </NavLink>
                  )}

                  <button
                    onClick={handleSignout}
                    className="px-4 py-3 text-red-500 hover:bg-gray-200 dark:hover:bg-gray-950/70 flex items-center gap-4 cursor-pointer"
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
    </nav>
  );
}
