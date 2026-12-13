const { ValidationError } = require("joi");

const errorHandler = (error, req, res, next) => {
  // Default error
  let status = 500;
  let data = {
    message: "Internal Server Error",
  };

  // JWT errors
  const jwtErrors = [
    "TokenExpiredError",
    "JsonWebTokenError",
    "NotBeforeError",
  ];

  if (jwtErrors.includes(error.name)) {
    return res.status(401).json({
      message: "Unauthorized",
    });
  }

  // File upload errors
  if (error.name === "MulterError") {
    const status = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;

    return res.status(status).json({
      message:
        error.code === "LIMIT_FILE_SIZE"
          ? "Image must not exceed 5 MB."
          : "Invalid image upload.",
    });
  }

  // Validation error
  if (error instanceof ValidationError) {
    status = 400;
    data.message = error.message;

    return res.status(status).json(data);
  }

  // Other errors
  if (error.status) {
    status = error.status;
  }

  if (error.message) {
    data.message = error.message;
  }

  return res.status(status).json(data);
};

module.exports = errorHandler;
