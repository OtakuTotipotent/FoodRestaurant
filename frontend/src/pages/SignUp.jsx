// Imports
import { useState } from "react";
import { useFormik } from "formik";
import { useDispatch } from "react-redux";
import { useNavigate, useLocation } from "react-router-dom";
import { signup } from "../api/auth";
import { setUser } from "../store/userSlice";
import signupSchema from "../schemas/signup";
import { getApiErrorMessage } from "../utils/apiError";
import TextInput from "../components/common/TextInput";

// Sign Up Component
const SignUp = () => {
  // variables
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const [error, setError] = useState("");

  // Processing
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
      fullname: "",
      username: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
    validationSchema: signupSchema,

    onSubmit: async (values) => {
      setError("");

      const data = {
        fullname: values.fullname.trim(),
        username: values.username.trim(),
        email: values.email.trim(),
        password: values.password,
        confirmPassword: values.confirmPassword,
      };

      try {
        const response = await signup(data);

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
          getApiErrorMessage(
            error,
            "Unable to create your account. Please try again.",
          ),
        );
      }
    },
  });

  return (
    <div className="max-w-sm mx-auto my-10 md:my-20 bg-gray-200 dark:bg-gray-700 rounded-xl px-2 md:px-6 py-2 md:py-4">
      <h2 className="my-2 text-green-600 font-semibold text-3xl">
        Create Your Account
      </h2>

      <form onSubmit={handleSubmit} className="grid gap-6 mt-6">
        {/* Name */}
        <TextInput
          type="text"
          value={values.fullname}
          name="fullname"
          onBlur={handleBlur}
          onChange={handleChange}
          placeholder="Enter your full name"
          error={errors.fullname && touched.fullname ? 1 : undefined}
          errormessage={errors.fullname}
        />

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

        {/* Email */}
        <TextInput
          type="email"
          value={values.email}
          name="email"
          onBlur={handleBlur}
          onChange={handleChange}
          placeholder="Your email address"
          error={errors.email && touched.email ? 1 : undefined}
          errormessage={errors.email}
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

        {/* Password Confirmation */}
        <TextInput
          type="password"
          name="confirmPassword"
          value={values.confirmPassword}
          onBlur={handleBlur}
          onChange={handleChange}
          placeholder="Enter your password once again"
          error={
            errors.confirmPassword && touched.confirmPassword ? 1 : undefined
          }
          errormessage={errors.confirmPassword}
        />

        {/* Signup Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="py-2 text-white bg-green-600 rounded-md hover:opacity-90 font-semibold text-lg cursor-pointer"
        >
          Sign up
        </button>

        {/* Signup Reference */}
        <span className="flex gap-2">
          Already have an account?
          <button
            onClick={() =>
              navigate("/signin", {
                state: location.state,
              })
            }
            className="text-green-600 hover:underline font-medium cursor-pointer"
          >
            Signin
          </button>
        </span>

        {/* External Errors */}
        {error != "" ? (
          <p className="bg-red-400/70 p-2 rounded-md text-sm">{error}</p>
        ) : (
          ""
        )}
      </form>
    </div>
  );
};

export default SignUp;
