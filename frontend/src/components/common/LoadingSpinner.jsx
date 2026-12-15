const LoadingSpinner = ({
  size = "md",
  label = "Loading",
  className = "",
  inline = false,
}) => {
  const sizes = {
    sm: "h-4 w-4 border-2",
    md: "h-6 w-6 border-[3px]",
    lg: "h-10 w-10 border-4",
  };
  return (
    <span
      className={`inline-flex items-center gap-2 ${className}`}
      role={inline ? undefined : "status"}
      aria-live={inline ? undefined : "polite"}
    >
      <span
        className={`${sizes[size] || sizes.md} animate-spin rounded-full border-current border-r-transparent`}
        aria-hidden="true"
      />
      {label && !inline && <span className="sr-only">{label}</span>}
    </span>
  );
};

export default LoadingSpinner;
