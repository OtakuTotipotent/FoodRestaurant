const API_BASE_URL = import.meta.env.VITE_INTERNAL_API_URL;

export const resolveAssetUrl = (src) => {
  if (!src || typeof src !== "string") return "";

  // Preserve browser-generated previews and data URLs
  if (/^(blob:|data:)/i.test(src)) return src;

  if (!API_BASE_URL) return src;

  try {
    const apiUrl = new URL(API_BASE_URL, window.location.origin);
    const imageUrl = new URL(src, apiUrl);

    // Product images belong to the backend's public uploads directory.
    // Use the current API origin, even if MongoDB contains an older host.
    if (imageUrl.pathname.startsWith("/public/uploads/")) {
      return new URL(imageUrl.pathname, apiUrl.origin).href;
    }

    return imageUrl.href;
  } catch {
    return src;
  }
};
