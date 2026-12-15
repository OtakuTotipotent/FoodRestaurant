import { Link } from "react-router-dom";
import LoadingSpinner from "./LoadingSpinner";

const PrimaryButton = ({
  to,
  text,
  children,
  className = "",
  icon,
  onClick,
  type = "button",
  disabled = false,
  loading = false,
  external = false,
  block = false,
  size = "md",
}) => {
  const sizeClasses = {
    sm: "px-3 py-2 text-xs",
    md: "px-5 py-3 text-sm",
    lg: "px-6 py-3.5 text-base",
  };
  const content = (
    <>
      {loading && <LoadingSpinner size="sm" label="Please wait" />}
      {children || text || "Continue"}
      {icon && <span aria-hidden="true">{icon}</span>}
    </>
  );
  const classes = `${block ? "flex w-full" : "inline-flex"} ${sizeClasses[size] || sizeClasses.md} items-center justify-center gap-2 rounded-md bg-green-600 font-semibold text-white shadow-sm transition duration-200 hover:scale-[1.03] hover:bg-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100 dark:focus-visible:ring-offset-black ${className}`;

  if (to && external)
    return (
      <a href={to} target="_blank" rel="noreferrer" className={classes}>
        {content}
      </a>
    );
  if (to)
    return (
      <Link
        to={to}
        aria-disabled={disabled || loading}
        tabIndex={disabled || loading ? -1 : undefined}
        className={`${classes} ${disabled || loading ? "pointer-events-none opacity-50" : ""}`}
      >
        {content}
      </Link>
    );
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={classes}
    >
      {content}
    </button>
  );
};

export default PrimaryButton;
