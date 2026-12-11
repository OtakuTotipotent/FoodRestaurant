import { useState } from "react";
import { useFormik } from "formik";
import { useDispatch } from "react-redux";
import { useNavigate, useLocation } from "react-router-dom";
import TextInput from "../components/common/TextInput";
import signinSchema from "../schemas/signin";
import { signin } from "../api/auth";
import { setUser } from "../store/userSlice";
import { getApiErrorMessage } from "../utils/apiError";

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
    <div className="max-w-sm mx-auto my-10 md:my-20 bg-gray-200 dark:bg-gray-700 rounded-xl px-2 md:px-6 py-2 md:py-4">
      <h2 className="my-2 text-green-600 font-semibold text-3xl">
        Signin Your Account
      </h2>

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
        <button
          type="submit"
          disabled={isSubmitting}
          className="py-2 text-white bg-green-600 rounded-md hover:opacity-90 font-semibold text-lg cursor-pointer disabled:cursor-not-allowed"
        >
          Sign in
        </button>

        {/* Signup Reference */}
        <span className="flex gap-2">
          Don't have an account?
          <button
            onClick={() =>
              navigate("/signup", {
                state: location.state,
              })
            }
            className="text-green-600 hover:underline font-medium cursor-pointer"
          >
            Signup
          </button>
        </span>

        {/* External Errors */}
        {}
        {error != "" ? (
          <p className="bg-red-400/70 p-2 rounded-md text-sm">{error}</p>
        ) : (
          ""
        )}
      </form>
    </div>
  );
};

export default SignIn;
