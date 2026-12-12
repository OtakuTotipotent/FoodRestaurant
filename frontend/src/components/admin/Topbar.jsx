import { FaBars, FaRegUser } from "react-icons/fa6";

const Topbar = ({ fullname, username, onMenuClick }) => {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between px-5 md:px-8 backdrop-blur-lg border-b border-gray-200 dark:border-gray-800">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open admin navigation"
          className="rounded-full p-2 text-lg bg-gray-200 dark:bg-gray-800 text-green-600 hover:bg-green-600 hover:text-white lg:hidden cursor-pointer"
        >
          <FaBars />
        </button>

        <div>
          <p className="text-sm font-semibold text-green-600">Administration</p>

          <p className="hidden text-xs text-gray-500 dark:text-gray-400 sm:block">
            FoodRest management workspace
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <p className="hidden sm:block text-sm font-semibold text-green-600">
          {fullname || username}
        </p>

        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 text-green-600 dark:bg-green-950">
          <FaRegUser />
        </div>
      </div>
    </header>
  );
};

export default Topbar;
