import { FaRotateRight } from "react-icons/fa6";

export default function ErrorMessage({ error, refetch }) {
  return (
    <div className="sticky top-20 mx-2 z-20">
      <div
        role="alert"
        className="flex flex-col justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 dark:border-red-900/60 dark:bg-red-950/30 sm:flex-row sm:items-center backdrop-blur-3xl"
      >
        <p className="text-sm text-red-700 dark:text-red-300">{error}</p>

        <button
          type="button"
          onClick={refetch}
          className="shrink-0 rounded-md bg-red-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-800 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 cursor-pointer flex items-center gap-2"
        >
          <FaRotateRight />
          Try again
        </button>
      </div>
    </div>
  );
}
