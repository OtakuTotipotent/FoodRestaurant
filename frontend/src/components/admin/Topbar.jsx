import { FaBars, FaShieldHalved } from "react-icons/fa6";

const Topbar = ({ fullname, username, onMenuClick }) => {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-gray-200 bg-white/90 px-5 backdrop-blur-lg dark:border-gray-700 dark:bg-gray-900/90 md:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open admin navigation"
          className="rounded-md p-2 text-xl text-green-600 hover:bg-green-50 dark:hover:bg-gray-800 lg:hidden"
        >
          <FaBars />
        </button>

        <div>
          <p className="text-sm font-semibold text-blue-950 dark:text-white">
            Administration
          </p>

          <p className="hidden text-xs text-gray-500 dark:text-gray-400 sm:block">
            FoodRest management workspace
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden text-right sm:block">
          <p className="text-sm font-semibold text-blue-950 dark:text-white">
            {fullname || username}
          </p>

          <p className="text-xs text-green-600">Administrator</p>
        </div>

        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 text-green-600 dark:bg-green-950">
          <FaShieldHalved />
        </div>
      </div>
    </header>
  );
};

export default Topbar;
