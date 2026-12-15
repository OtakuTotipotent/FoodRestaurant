const statusStyles = {
  Pending:
    "bg-yellow-100 text-yellow-800 dark:bg-yellow-950/50 dark:text-yellow-300",

  Confirmed: "bg-blue-100 text-blue-800 dark:bg-blue-950/50 dark:text-blue-300",

  Preparing:
    "bg-orange-100 text-orange-800 dark:bg-orange-950/50 dark:text-orange-300",

  "Ready for Pickup":
    "bg-purple-100 text-purple-800 dark:bg-purple-950/50 dark:text-purple-300",

  Delivered:
    "bg-green-100 text-green-800 dark:bg-green-950/50 dark:text-green-300",

  Completed:
    "bg-green-100 text-green-800 dark:bg-green-950/50 dark:text-green-300",

  Cancelled: "bg-red-100 text-red-800 dark:bg-red-950/50 dark:text-red-300",
};

const StatusBadge = ({ status }) => {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${
        statusStyles[status] || "bg-gray-100 text-gray-700"
      }`}
    >
      {status}
    </span>
  );
};

export default StatusBadge;
