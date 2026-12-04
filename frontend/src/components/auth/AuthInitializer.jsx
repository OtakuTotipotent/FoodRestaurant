import { useEffect } from "react";
import { useDispatch } from "react-redux";

import { refreshSession } from "../../api/auth";
import { setUser, resetUser } from "../../store/userSlice";

const AuthInitializer = ({ children }) => {
  const dispatch = useDispatch();

  useEffect(() => {
    let isMounted = true;

    const restoreSession = async () => {
      try {
        const response = await refreshSession();

        if (!response?.auth || !response?.user) {
          throw new Error("Invalid authentication response.");
        }

        if (isMounted) {
          dispatch(
            setUser({
              ...response.user,
              auth: true,
            }),
          );
        }
      } catch (error) {
        if (isMounted) {
          dispatch(resetUser());
        }

        // A 401 is expected when no valid session exists.
        if (error.response?.status >= 500) {
          console.error("Session restoration failed:", error);
        }
      }
    };

    restoreSession();

    return () => {
      isMounted = false;
    };
  }, [dispatch]);

  return children;
};

export default AuthInitializer;
