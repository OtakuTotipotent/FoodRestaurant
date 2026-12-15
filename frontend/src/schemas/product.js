import * as Yup from "yup";

const productSchema = Yup.object({
  title: Yup.string()
    .trim()
    .min(3, "Title must contain at least 3 characters.")
    .max(30, "Title cannot exceed 30 characters.")
    .required("Product title is required."),

  category: Yup.string()
    .trim()
    .min(3, "Category must contain at least 3 characters.")
    .max(30, "Category cannot exceed 30 characters.")
    .required("Category is required."),

  description: Yup.string()
    .trim()
    .max(100, "Description cannot exceed 100 characters.")
    .required("Description is required."),

  quantity: Yup.number()
    .typeError("Quantity must be a number.")
    .integer("Quantity must be a whole number.")
    .min(0, "Quantity cannot be negative.")
    .required("Quantity is required."),

  price: Yup.number()
    .typeError("Price must be a number.")
    .min(0, "Price cannot be negative.")
    .required("Price is required."),

  size: Yup.string()
    .oneOf(
      ["Small", "Medium", "Large", "Extra"],
      "Select a valid product size.",
    )
    .required("Product size is required."),

  isAvailable: Yup.boolean().required(),
});

export default productSchema;
