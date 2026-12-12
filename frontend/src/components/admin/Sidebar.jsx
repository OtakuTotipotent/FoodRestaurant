import { NavLink, Link } from "react-router-dom";

import { FaGaugeHigh, FaUtensils, FaArrowLeft, FaXmark } from "react-icons/fa6";

const Sidebar = ({ isOpen, onClose }) => {
  const navigation = [
    {
      title: "Dashboard",
      path: "/admin",
      icon: FaGaugeHigh,
      end: true,
    },
  ];

  return (
    <>
      {isOpen && (
        <button
          type="button"
          aria-label="Close admin sidebar"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-gray-200 bg-white transition-transform duration-300 dark:border-gray-700 dark:bg-gray-900 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        {/* Logo */}
        <div className="flex h-16 items-center justify-between border-b border-gray-200 px-5 dark:border-gray-700">
          <Link
            to="/"
            className="flex items-center gap-2 text-xl font-semibold text-blue-950 dark:text-white"
          >
            <FaUtensils className="text-green-600" />
            FoodRest.
          </Link>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="text-xl text-gray-500 lg:hidden"
          >
            <FaXmark />
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 px-4 py-6">
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
            Administration
          </p>

          <nav className="grid gap-1">
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.end}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-md px-3 py-3 text-sm font-semibold transition ${
                      isActive
                        ? "bg-green-600 text-white"
                        : "text-gray-600 hover:bg-green-50 hover:text-green-700 dark:text-gray-300 dark:hover:bg-gray-800"
                    }`
                  }
                >
                  <Icon />
                  {item.title}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Back to storefront */}
        <div className="border-t border-gray-200 p-4 dark:border-gray-700">
          <Link
            to="/"
            className="flex items-center gap-3 rounded-md px-3 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            <FaArrowLeft />
            Back to FoodRest
          </Link>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
