const CardSkeleton = () => {
  return Array.from({ length: 3 }, (_, index) => (
    <div
      key={index}
      className="animate-pulse rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900"
    >
      <div className="h-44 rounded-md bg-gray-200 dark:bg-gray-700" />
      <div className="mx-auto mt-5 h-3 w-1/3 rounded bg-gray-200 dark:bg-gray-700" />
      <div className="mx-auto mt-3 h-5 w-2/3 rounded bg-gray-200 dark:bg-gray-700" />
      <div className="mx-auto mt-4 h-4 w-1/3 rounded bg-gray-200 dark:bg-gray-700" />
      <div className="mx-auto mt-4 h-10 w-32 rounded-md bg-gray-200 dark:bg-gray-700" />
    </div>
  ));
};

export default CardSkeleton;
