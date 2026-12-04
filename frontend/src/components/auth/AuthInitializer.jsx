import { useEffect } from "react";
import { useDispatch } from "react-redux";

import { refreshSession } from "../../api/session";
import { resetUser } from "../../store/userSlice";

const AuthInitializer = ({ children }) => {
  const dispatch = useDispatch();

  useEffect(() => {
    let isMounted = true;

    const restoreSession = async () => {
      try {
        await refreshSession();
      } catch (error) {
        if (isMounted) {
          dispatch(resetUser());
        }

        // 401 is an expected result for visitors
        // without a valid refresh token.
        if (error.response?.status !== 401) {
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
