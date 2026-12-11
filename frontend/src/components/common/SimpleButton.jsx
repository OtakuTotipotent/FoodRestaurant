const SimpleButton = ({
  type = "button",
  text = "Simple Button",
  className = "",
  icon,
}) => {
  return (
    <button
      type={type}
      className={`flex items-center justify-center gap-2 rounded-md bg-green-600 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-green-600/80 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer ${className}`}
    >
      {text} {icon ?? icon}
    </button>
  );
};

export default SimpleButton;
