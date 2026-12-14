import { useState } from "react";
import { FaUtensils } from "react-icons/fa6";

import { resolveAssetUrl } from "../../utils/assetUrl";

const ProductImage = ({
  src,
  alt,
  className = "",
  imageClassName = "",
  loading = "lazy",
}) => {
  const imageSrc = resolveAssetUrl(src);
  const [failedSrc, setFailedSrc] = useState("");

  const hasImage = imageSrc && failedSrc !== imageSrc;

  return (
    <div
      className={`flex items-center justify-center overflow-hidden bg-gray-50 dark:bg-gray-800 ${className}`}
    >
      {hasImage ? (
        <img
          src={imageSrc}
          alt={alt || "FoodRest menu item"}
          loading={loading}
          onError={() => setFailedSrc(imageSrc)}
          className={`h-full w-full object-contain p-3 ${imageClassName}`}
        />
      ) : (
        <div
          className="flex h-full w-full items-center justify-center text-green-600/80 dark:text-green-500"
          role="img"
          aria-label={alt || "Product image unavailable"}
        >
          <FaUtensils className="text-5xl sm:text-6xl" aria-hidden="true" />
        </div>
      )}
    </div>
  );
};

export default ProductImage;
