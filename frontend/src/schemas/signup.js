import * as yup from "yup";

const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d]{8,25}$/;

const SignupSchema = yup.object().shape({
  fullname: yup.string().trim().min(3).max(30).required("Fullname is required"),
  username: yup.string().trim().min(3).max(30).required("Username is required"),
  email: yup
    .string()
    .trim()
    .email("Enter a valid email address")
    .required("Email is required"),
  password: yup
    .string()
    .min(8)
    .max(25)
    .matches(passwordPattern, {
      message: "Use lowercase + uppercase + digits for the password",
    })
    .required("Password is required"),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref("password")], "Both passwords must match")
    .required("Password is required"),
});

export default SignupSchema;
