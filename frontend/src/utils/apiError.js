export function getApiErrorMessage(
  error,
  fallback = "Something went wrong. Please try again.",
) {
  // Backend response error
  const serverMessage = error?.response?.data?.message;

  if (typeof serverMessage === "string" && serverMessage.trim()) {
    return serverMessage;
  }

  // Network or server connectivity error
  if (error?.request && !error?.response) {
    return "Unable to connect to FoodRest. Please check your connection and try again.";
  }

  return fallback;
}
