import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { getMyProfile, updateMyProfile, changeMyPassword } from "../api/user";
import { setUser, resetUser } from "../store/userSlice";
import { getApiErrorMessage } from "../utils/apiError";
import PrimaryButton from "../components/common/PrimaryButton";
import LoadingSpinner from "../components/common/LoadingSpinner";

const fieldClass =
  "w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-green-600 focus:ring-2 focus:ring-green-600/20 dark:border-white/10 dark:bg-gray-900 dark:text-white";
const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d]{8,25}$/;

const AccountPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.user);
  const [profile, setProfile] = useState({
    fullname: user.fullname,
    username: user.username,
    email: user.email,
  });
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [profileNotice, setProfileNotice] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordNotice, setPasswordNotice] = useState("");

  useEffect(() => {
    let active = true;
    getMyProfile()
      .then((response) => {
        if (!active || !response.user) return;
        setProfile({
          fullname: response.user.fullname,
          username: response.user.username,
          email: response.user.email,
        });
        dispatch(setUser({ ...response.user, auth: true }));
      })
      .catch((error) => {
        if (active)
          setProfileError(
            getApiErrorMessage(error, "Unable to load your account."),
          );
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [dispatch]);

  const handleProfileSubmit = async (event) => {
    event.preventDefault();
    setProfileError("");
    setProfileNotice("");
    setIsSavingProfile(true);
    try {
      const response = await updateMyProfile({
        fullname: profile.fullname.trim(),
        username: profile.username.trim(),
        email: profile.email.trim(),
      });
      dispatch(setUser({ ...response.user, auth: true }));
      setProfile({
        fullname: response.user.fullname,
        username: response.user.username,
        email: response.user.email,
      });
      setProfileNotice(response.message || "Profile updated successfully.");
    } catch (error) {
      setProfileError(
        getApiErrorMessage(error, "Unable to update your profile."),
      );
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (event) => {
    event.preventDefault();
    setPasswordError("");
    setPasswordNotice("");
    if (!passwordPattern.test(newPassword)) {
      setPasswordError(
        "Use 8–25 characters with at least one uppercase letter, one lowercase letter and one number.",
      );
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("The new password and confirmation do not match.");
      return;
    }
    setIsChangingPassword(true);
    try {
      const response = await changeMyPassword({
        currentPassword,
        password: newPassword,
        confirmPassword,
      });
      setPasswordNotice(
        response.message || "Password changed. Please sign in again.",
      );
      dispatch(resetUser());
      window.setTimeout(
        () =>
          navigate("/signin", {
            replace: true,
            state: { message: response.message },
          }),
        900,
      );
    } catch (error) {
      setPasswordError(
        getApiErrorMessage(error, "Unable to change your password."),
      );
    } finally {
      setIsChangingPassword(false);
    }
  };

  if (isLoading)
    return (
      <div className="flex justify-center py-20">
        <LoadingSpinner size="lg" />
      </div>
    );

  return (
    <section className="mx-auto max-w-4xl px-5 py-10 sm:px-8">
      <div className="mb-8">
        <p className="text-sm font-semibold text-green-600">
          Your FoodRest account
        </p>
        <h1 className="mt-1 text-3xl font-bold text-green-600">
          Account settings
        </h1>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
          Manage your profile and keep your sign-in details up to date.
        </p>
      </div>

      {profileError && (
        <p
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300"
        >
          {profileError}
        </p>
      )}

      <form
        onSubmit={handleProfileSubmit}
        className="grid gap-5 rounded-2xl border border-gray-200 bg-white p-5 dark:border-white/10 dark:bg-gray-950 sm:p-7"
      >
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Personal information
          </h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Your saved details are used with your registered orders.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-2 text-sm font-medium text-gray-700 dark:text-gray-200">
            Full name
            <input
              required
              minLength={2}
              maxLength={30}
              value={profile.fullname}
              onChange={(event) =>
                setProfile((current) => ({
                  ...current,
                  fullname: event.target.value,
                }))
              }
              className={fieldClass}
            />
          </label>
          <label className="grid gap-2 text-sm font-medium text-gray-700 dark:text-gray-200">
            Username
            <input
              required
              minLength={3}
              maxLength={30}
              autoComplete="username"
              value={profile.username}
              onChange={(event) =>
                setProfile((current) => ({
                  ...current,
                  username: event.target.value.toLowerCase(),
                }))
              }
              className={fieldClass}
            />
          </label>
          <label className="grid gap-2 text-sm font-medium text-gray-700 dark:text-gray-200 sm:col-span-2">
            Email address
            <input
              required
              type="email"
              maxLength={254}
              autoComplete="email"
              value={profile.email}
              onChange={(event) =>
                setProfile((current) => ({
                  ...current,
                  email: event.target.value,
                }))
              }
              className={fieldClass}
            />
          </label>
        </div>
        {profileNotice && (
          <p
            role="status"
            className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700 dark:border-green-900 dark:bg-green-950/30 dark:text-green-300"
          >
            {profileNotice}
          </p>
        )}
        <div className="flex justify-end">
          <PrimaryButton type="submit" loading={isSavingProfile}>
            Save profile
          </PrimaryButton>
        </div>
      </form>

      <form
        onSubmit={handlePasswordSubmit}
        className="mt-6 grid gap-5 rounded-2xl border border-gray-200 bg-white p-5 dark:border-white/10 dark:bg-gray-950 sm:p-7"
      >
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Change password
          </h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Changing your password signs you out of this session. Sign in again
            using the new password.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-2 text-sm font-medium text-gray-700 dark:text-gray-200 sm:col-span-2">
            Current password
            <input
              required
              type="password"
              autoComplete="current-password"
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              className={fieldClass}
            />
          </label>
          <label className="grid gap-2 text-sm font-medium text-gray-700 dark:text-gray-200">
            New password
            <input
              required
              type="password"
              autoComplete="new-password"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              className={fieldClass}
            />
          </label>
          <label className="grid gap-2 text-sm font-medium text-gray-700 dark:text-gray-200">
            Confirm new password
            <input
              required
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              className={fieldClass}
            />
          </label>
        </div>
        {passwordError && (
          <p
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300"
          >
            {passwordError}
          </p>
        )}
        {passwordNotice && (
          <p
            role="status"
            className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700 dark:border-green-900 dark:bg-green-950/30 dark:text-green-300"
          >
            {passwordNotice}
          </p>
        )}
        <div className="flex justify-end">
          <PrimaryButton type="submit" loading={isChangingPassword}>
            Change password
          </PrimaryButton>
        </div>
      </form>
    </section>
  );
};

export default AccountPage;
