import { useState } from "react";
import { useFormik } from "formik";
import { useDispatch } from "react-redux";
import { useNavigate, useLocation } from "react-router-dom";
import TextInput from "../components/common/TextInput";
import signinSchema from "../schemas/signin";
import { signin } from "../api/auth";
import { setUser } from "../store/userSlice";
import { getApiErrorMessage } from "../utils/apiError";
import PrimaryButton from "../components/common/PrimaryButton";

// SignIn Component
const SignIn = () => {
  // Variables
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState("");

  // Get Values
  const {
    values,
    touched,
    handleBlur,
    handleChange,
    handleSubmit,
    isSubmitting,
    errors,
  } = useFormik({
    initialValues: {
      username: "",
      password: "",
    },

    validationSchema: signinSchema,

    onSubmit: async (values) => {
      setError("");

      const data = {
        username: values.username.trim(),
        password: values.password,
      };

      try {
        const response = await signin(data);

        // Store user DTO
        dispatch(
          setUser({
            ...response.user,
            auth: response.auth,
          }),
        );

        // Redirect
        navigate(location.state?.from || "/", {
          replace: true,
        });
      } catch (error) {
        setError(
          getApiErrorMessage(error, "Unable to sign in. Please try again."),
        );
      }
    },
  });

  return (
    <div className="mx-auto my-10 max-w-sm rounded-2xl border border-gray-200 bg-white px-5 py-6 shadow-sm dark:border-white/10 dark:bg-gray-950 md:my-20 md:px-7">
      <h2 className="my-2 text-3xl font-bold text-green-600">
        Sign in to FoodRest
      </h2>
      {location.state?.message && (
        <p
          role="status"
          className="mt-3 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700 dark:border-green-900 dark:bg-green-950/30 dark:text-green-300"
        >
          {location.state.message}
        </p>
      )}

      <form onSubmit={handleSubmit} className="grid gap-6 mt-6">
        {/* Username */}
        <TextInput
          type="text"
          value={values.username}
          name="username"
          onBlur={handleBlur}
          onChange={handleChange}
          placeholder="Your unique username"
          error={errors.username && touched.username ? 1 : undefined}
          errormessage={errors.username}
        />

        {/* Password */}
        <TextInput
          type="password"
          name="password"
          value={values.password}
          onBlur={handleBlur}
          onChange={handleChange}
          placeholder="Enter your password"
          error={errors.password && touched.password ? 1 : undefined}
          errormessage={errors.password}
        />

        {/* Signin Button */}
        <PrimaryButton type="submit" block loading={isSubmitting}>
          Sign in
        </PrimaryButton>

        {/* Signup Reference */}
        <span className="flex gap-2">
          Don't have an account?
          <button
            type="button"
            onClick={() =>
              navigate("/signup", {
                state: location.state,
              })
            }
            className="font-medium text-green-600 hover:underline"
          >
            Signup
          </button>
        </span>

        {/* External Errors */}
        {error != "" ? (
          <p
            role="alert"
            className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300"
          >
            {error}
          </p>
        ) : (
          ""
        )}
      </form>
    </div>
  );
};

export default SignIn;
