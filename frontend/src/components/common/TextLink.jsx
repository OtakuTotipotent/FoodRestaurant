import { Link } from "react-router-dom";

const TextLink = ({ to, href, children, external = false, className = "" }) => {
  const classes = `font-semibold text-green-700 underline-offset-4 transition hover:text-green-600 hover:underline dark:text-green-400 dark:hover:text-green-300 ${className}`;
  if (href || external) {
    return (
      <a
        href={href || to}
        className={classes}
        target={external ? "_blank" : undefined}
        rel={external ? "noreferrer" : undefined}
      >
        {children}
      </a>
    );
  }
  return (
    <Link to={to || "/"} className={classes}>
      {children}
    </Link>
  );
};

export default TextLink;
