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
import PrimaryButton from "../components/common/PrimaryButton";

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
    <div className="mx-auto my-10 max-w-sm rounded-2xl border border-gray-200 bg-white px-5 py-6 shadow-sm dark:border-white/10 dark:bg-gray-950 md:my-20 md:px-7">
      <h2 className="my-2 text-3xl font-bold text-green-600">
        Create your account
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
        <PrimaryButton type="submit" block loading={isSubmitting}>
          Create account
        </PrimaryButton>

        {/* Signup Reference */}
        <span className="flex gap-2">
          Already have an account?
          <button
            type="button"
            onClick={() =>
              navigate("/signin", {
                state: location.state,
              })
            }
            className="font-medium text-green-600 hover:underline"
          >
            Signin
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

export default SignUp;
