import { FaBars, FaSun, FaMoon } from "react-icons/fa6";

import { useTheme } from "../../context/ThemeContext";

const Topbar = ({ fullname, username, onMenuClick }) => {
  const { isDarkMode, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full min-w-0 items-center justify-between gap-3 border-b border-gray-200 bg-white/90 px-4 backdrop-blur-lg dark:border-gray-800 dark:bg-gray-900/90 sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open admin navigation"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-200 text-green-600 transition hover:bg-green-600 hover:text-white dark:bg-gray-800 lg:hidden cursor-pointer"
        >
          <FaBars />
        </button>

        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-green-600">
            Administration
          </p>

          <p className="hidden text-xs text-gray-500 dark:text-gray-400 sm:block">
            FoodRest management workspace
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        {/* Theme toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={
            isDarkMode ? "Switch to light theme" : "Switch to dark theme"
          }
          title={isDarkMode ? "Switch to light theme" : "Switch to dark theme"}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-200 text-green-600 transition hover:bg-green-600 hover:text-white hover:rotate-12 dark:bg-gray-800 cursor-pointer"
        >
          {isDarkMode ? <FaSun /> : <FaMoon />}
        </button>

        <div className="hidden text-right sm:block">
          <p className="max-w-36 truncate text-sm font-semibold text-green-600">
            {fullname || username}
          </p>

          <p className="text-xs text-gray-500 dark:text-gray-400">
            Administrator
          </p>
        </div>
      </div>
    </header>
  );
};

export default Topbar;
