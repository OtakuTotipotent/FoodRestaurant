import { Link } from "react-router-dom";

const PrimaryButton = ({
  to = "",
  text = "Primary Button",
  className = "",
  icon,
}) => {
  return (
    <Link
      to={to}
      className={`mt-7 inline-flex items-center gap-3 rounded-md px-5 py-3 text-sm font-semibold text-white transition bg-green-600 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900 hover:scale-105 ${className}`}
    >
      {text} {icon ?? icon}
    </Link>
  );
};

export default PrimaryButton;
