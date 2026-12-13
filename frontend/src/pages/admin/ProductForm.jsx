/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useFormik } from "formik";
import { FaArrowLeft, FaImage } from "react-icons/fa6";

import ProductImage from "../../components/common/ProductImage";

import { addNewProduct, editProduct, getProductById } from "../../api/products";

import productSchema from "../../schemas/product";
import { getApiErrorMessage } from "../../utils/apiError";

const initialValues = {
  title: "",
  category: "",
  description: "",
  quantity: 0,
  price: "",
  size: "Small",
  isAvailable: true,
};

const fieldClass =
  "w-full rounded-md border border-gray-200 bg-gray-100 px-4 py-3 text-sm text-blue-950 outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-600/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white";

const ProductForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const isEditing = Boolean(id);

  const [product, setProduct] = useState(null);
  const [formValues, setFormValues] = useState(initialValues);

  const [selectedImage, setSelectedImage] = useState(null);
  const [imageError, setImageError] = useState("");

  const [isLoading, setIsLoading] = useState(isEditing);
  const [pageError, setPageError] = useState("");
  const [submitError, setSubmitError] = useState("");

  // Generate a preview URL for the selected file
  const previewUrl = useMemo(
    () => (selectedImage ? URL.createObjectURL(selectedImage) : ""),
    [selectedImage],
  );

  // Release temporary preview URLs
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  // Load product when editing
  useEffect(() => {
    if (!isEditing) {
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();

    const fetchProduct = async () => {
      setIsLoading(true);
      setPageError("");

      try {
        const response = await getProductById(id, {
          signal: controller.signal,
        });

        if (controller.signal.aborted) return;

        const currentProduct = response.product;

        if (!currentProduct) {
          throw new Error("Product information is missing.");
        }

        setProduct(currentProduct);

        setFormValues({
          title: currentProduct.title,
          category: currentProduct.category,
          description: currentProduct.description,
          quantity: currentProduct.quantity,
          price: currentProduct.price,
          size: currentProduct.size,
          isAvailable: currentProduct.isAvailable,
        });
      } catch (error) {
        if (controller.signal.aborted || error.code === "ERR_CANCELED") {
          return;
        }

        setPageError(getApiErrorMessage(error, "Unable to load this product."));
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    fetchProduct();

    return () => controller.abort();
  }, [id, isEditing]);

  const formik = useFormik({
    initialValues: formValues,
    enableReinitialize: true,
    validationSchema: productSchema,

    onSubmit: async (values) => {
      setSubmitError("");
      setImageError("");

      if (!isEditing && !selectedImage) {
        setImageError("Please select a product image.");
        return;
      }

      const formData = new FormData();

      Object.entries(values).forEach(([key, value]) => {
        formData.append(key, String(value));
      });

      if (selectedImage) {
        formData.append("image", selectedImage);
      }

      try {
        const response = isEditing
          ? await editProduct(id, formData)
          : await addNewProduct(formData);

        navigate("/admin/products", {
          replace: true,
          state: {
            successMessage: response.message,
          },
        });
      } catch (error) {
        setSubmitError(
          getApiErrorMessage(
            error,
            "Unable to save the product. Please try again.",
          ),
        );
      }
    },
  });

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setSelectedImage(null);
      setImageError("Select a JPG, PNG or WebP image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setSelectedImage(null);
      setImageError("Image must not exceed 5 MB.");
      event.target.value = "";
      return;
    }

    setImageError("");
    setSelectedImage(file);
  };

  const fieldError = (name) => formik.touched[name] && formik.errors[name];

  if (isLoading) {
    return (
      <div className="flex min-h-72 items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-green-600 border-t-transparent" />
      </div>
    );
  }

  if (pageError) {
    return (
      <div
        role="alert"
        className="rounded-lg border border-red-200 bg-red-50 p-5 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300"
      >
        {pageError}

        <div className="mt-4">
          <Link to="/admin/products" className="font-semibold underline">
            Return to products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto grid w-full min-w-0 max-w-4xl gap-6">
      {/* Heading */}
      <div className="flex items-center gap-3">
        <Link
          to="/admin/products"
          aria-label="Back to products"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-200 text-green-600 transition hover:bg-green-600 hover:text-white dark:bg-gray-800"
        >
          <FaArrowLeft />
        </Link>

        <div className="min-w-0">
          <p className="text-sm font-semibold text-blue-950 dark:text-white">
            Product management
          </p>

          <h1 className="text-2xl font-bold text-green-600">
            {isEditing ? "Edit product" : "Add product"}
          </h1>
        </div>
      </div>

      {/* Form */}
      <form
        onSubmit={formik.handleSubmit}
        className="grid min-w-0 gap-6 rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900 sm:p-6"
      >
        <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_260px]">
          {/* Main fields */}
          <div className="grid min-w-0 gap-5">
            <div className="grid gap-2">
              <label
                htmlFor="title"
                className="text-sm font-semibold text-gray-700 dark:text-gray-200"
              >
                Product title
              </label>

              <input
                id="title"
                name="title"
                value={formik.values.title}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="e.g. Chicken Burger"
                className={fieldClass}
              />

              {fieldError("title") && (
                <p className="text-xs text-red-500">{formik.errors.title}</p>
              )}
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="grid gap-2">
                <label
                  htmlFor="category"
                  className="text-sm font-semibold text-gray-700 dark:text-gray-200"
                >
                  Category
                </label>

                <input
                  id="category"
                  name="category"
                  value={formik.values.category}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  placeholder="e.g. Burgers"
                  className={fieldClass}
                />

                {fieldError("category") && (
                  <p className="text-xs text-red-500">
                    {formik.errors.category}
                  </p>
                )}
              </div>

              <div className="grid gap-2">
                <label
                  htmlFor="size"
                  className="text-sm font-semibold text-gray-700 dark:text-gray-200"
                >
                  Size
                </label>

                <select
                  id="size"
                  name="size"
                  value={formik.values.size}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className={fieldClass}
                >
                  {["Small", "Medium", "Large", "Extra"].map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>

                {fieldError("size") && (
                  <p className="text-xs text-red-500">{formik.errors.size}</p>
                )}
              </div>
            </div>

            <div className="grid gap-2">
              <label
                htmlFor="description"
                className="text-sm font-semibold text-gray-700 dark:text-gray-200"
              >
                Description
              </label>

              <textarea
                id="description"
                name="description"
                rows={3}
                value={formik.values.description}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="Describe this product..."
                className={`${fieldClass} min-h-24 max-h-40 resize-y`}
              />

              {fieldError("description") && (
                <p className="text-xs text-red-500">
                  {formik.errors.description}
                </p>
              )}
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="grid gap-2">
                <label
                  htmlFor="price"
                  className="text-sm font-semibold text-gray-700 dark:text-gray-200"
                >
                  Price (PKR)
                </label>

                <input
                  id="price"
                  name="price"
                  type="number"
                  min="0"
                  step="0.01"
                  value={formik.values.price}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  placeholder="450"
                  className={fieldClass}
                />

                {fieldError("price") && (
                  <p className="text-xs text-red-500">{formik.errors.price}</p>
                )}
              </div>

              <div className="grid gap-2">
                <label
                  htmlFor="quantity"
                  className="text-sm font-semibold text-gray-700 dark:text-gray-200"
                >
                  Available quantity
                </label>

                <input
                  id="quantity"
                  name="quantity"
                  type="number"
                  min="0"
                  step="1"
                  value={formik.values.quantity}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className={fieldClass}
                />

                {fieldError("quantity") && (
                  <p className="text-xs text-red-500">
                    {formik.errors.quantity}
                  </p>
                )}
              </div>
            </div>

            <label className="flex items-center gap-3 text-sm font-medium text-gray-700 dark:text-gray-200">
              <input
                type="checkbox"
                name="isAvailable"
                checked={formik.values.isAvailable}
                onChange={formik.handleChange}
                className="h-4 w-4 accent-green-600"
              />
              Product is available for ordering
            </label>
          </div>

          {/* Image upload */}
          <div className="grid content-start gap-3">
            <p className="text-sm font-semibold text-gray-700 dark:text-gray-200">
              Product image
            </p>

            <ProductImage
              src={previewUrl || product?.image}
              alt={formik.values.title || "Product preview"}
              className="h-56 w-full rounded-md border border-gray-200 dark:border-gray-700"
              imageClassName="p-3"
            />

            <label
              htmlFor="image"
              className="flex cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-green-600/50 bg-green-50 px-4 py-3 text-sm font-semibold text-green-700 transition hover:bg-green-100 dark:bg-green-950/20 dark:text-green-400 dark:hover:bg-green-950/40"
            >
              <FaImage />
              {selectedImage ? "Change image" : "Choose image"}
            </label>

            <input
              id="image"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              className="sr-only"
            />

            <p className="text-xs leading-5 text-gray-500 dark:text-gray-400">
              JPG, PNG or WebP. Maximum file size: 5 MB.
            </p>

            {imageError && <p className="text-xs text-red-500">{imageError}</p>}

            {isEditing && (
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Leave the image unchanged to keep the existing product image.
              </p>
            )}
          </div>
        </div>

        {/* Server error */}
        {submitError && (
          <div
            role="alert"
            className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300"
          >
            {submitError}
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-wrap justify-end gap-3 border-t border-gray-200 pt-5 dark:border-gray-800">
          <Link
            to="/admin/products"
            className="rounded-md border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-100 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={formik.isSubmitting}
            className="rounded-md bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {formik.isSubmitting
              ? "Saving..."
              : isEditing
                ? "Save changes"
                : "Create product"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProductForm;
