import { Link } from "react-router-dom";

const SecondaryButton = ({
  to = "",
  text = "Secondary Button",
  className = "",
  icon,
}) => {
  return (
    <Link
      to={to}
      className={`inline-flex items-center gap-2 text-sm font-semibold text-green-600 transition border rounded-full px-4 py-1 hover:text-green-700 ${className}`}
    >
      {text} {icon ?? icon}
    </Link>
  );
};

export default SecondaryButton;
