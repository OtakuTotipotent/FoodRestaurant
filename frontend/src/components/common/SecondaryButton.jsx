import { Link } from "react-router-dom";

const SecondaryButton = ({
  to,
  text,
  children,
  className = "",
  icon,
  onClick,
  type = "button",
  disabled = false,
}) => {
  const content = (
    <>
      {children || text || "Continue"}
      {icon && <span aria-hidden="true">{icon}</span>}
    </>
  );
  const classes = `inline-flex items-center justify-center gap-2 rounded-md border border-green-600 bg-white px-5 py-3 text-sm font-semibold text-green-700 transition hover:opacity-75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:border-green-500 dark:bg-black dark:text-green-400 dark:focus-visible:ring-offset-black ${className}`;
  if (to)
    return (
      <Link
        to={to}
        aria-disabled={disabled}
        className={`${classes} ${disabled ? "pointer-events-none" : ""}`}
      >
        {content}
      </Link>
    );
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={classes}
    >
      {content}
    </button>
  );
};

export default SecondaryButton;
