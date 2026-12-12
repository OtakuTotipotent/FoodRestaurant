const StatCard = ({
  title,
  value,
  caption,
  icon: Icon,
  iconStyle = "bg-green-100 text-green-600 dark:bg-green-950 dark:text-green-400",
}) => {
  return (
    <article className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-900">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
            {title}
          </p>

          <h3 className="mt-3 text-2xl font-bold text-blue-950 dark:text-white">
            {value}
          </h3>

          {caption && (
            <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
              {caption}
            </p>
          )}
        </div>

        {Icon && (
          <div className={`rounded-lg p-3 ${iconStyle}`}>
            <Icon className="text-xl" />
          </div>
        )}
      </div>
    </article>
  );
};

export default StatCard;
