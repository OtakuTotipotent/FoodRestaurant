import { Navigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";

const Protected = ({ children, allowedRoles }) => {
  const location = useLocation();

  const { auth, authStatus, role } = useSelector((state) => state.user);

  // Wait for authentication restoration
  if (authStatus === "checking") {
    return (
      <div className="min-h-96 flex flex-col items-center justify-center gap-3">
        <div className="h-10 w-10 rounded-full border-4 border-green-600 border-t-transparent animate-spin" />

        <p className="text-sm font-medium text-gray-600 dark:text-gray-300">
          Restoring your session...
        </p>
      </div>
    );
  }

  // Authentication required
  if (!auth) {
    return <Navigate to="/signin" replace state={{ from: location }} />;
  }

  // Authorization required
  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default Protected;
