import * as Yup from "yup";

const phonePattern = /^\+?[0-9\s().-]{7,20}$/;

const orderSchema = Yup.object({
  customerName: Yup.string()
    .trim()
    .min(2, "Name must contain at least 2 characters.")
    .max(60, "Name cannot exceed 60 characters.")
    .required("Customer name is required."),

  phone: Yup.string()
    .trim()
    .matches(phonePattern, "Enter a valid phone number.")
    .required("Phone number is required."),

  address: Yup.string()
    .trim()
    .min(5, "Address must contain at least 5 characters.")
    .max(300, "Address cannot exceed 300 characters.")
    .required("Delivery address is required."),

  message: Yup.string()
    .trim()
    .max(500, "Message cannot exceed 500 characters.")
    .default(""),
});

export default orderSchema;
