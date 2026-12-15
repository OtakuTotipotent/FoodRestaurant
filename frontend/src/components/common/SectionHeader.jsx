const SectionHeader = ({ eyebrow, title, description, className = "" }) => {
  return (
    <div className={`mx-auto mb-8 max-w-2xl text-center sm:mb-9 ${className}`}>
      {eyebrow && (
        <p className="mb-1 text-sm font-semibold tracking-wide text-green-600 sm:text-base">
          {eyebrow}
        </p>
      )}

      <h2 className="text-2xl font-bold uppercase tracking-wide text-green-600 dark:text-green-500 sm:text-3xl">
        {title}
      </h2>

      {description && (
        <p className="mt-3 text-sm leading-6 text-gray-600 dark:text-gray-300 sm:text-base">
          {description}
        </p>
      )}
    </div>
  );
};

export default SectionHeader;
