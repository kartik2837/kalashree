import React, { useState } from "react";

const getPosterAssetUrl = (): string => {
  try {
    return new URL("../assets/poster.jpeg", import.meta.url).href;
  } catch {
    return "/assets/poster.jpeg";
  }
};

const Poster: React.FC = () => {
  const [imgSrc, setImgSrc] = useState<string>(getPosterAssetUrl);

  const handleError = () => {
    setImgSrc((prev) => {
      if (prev.endsWith(".jpeg")) return "/assets/poster.png";
      return "";
    });
  };

  if (!imgSrc) return null;

  return (
    <div className="w-full aspect-[4/1] overflow-hidden bg-white m-0 p-0">
      <img
        src={imgSrc}
        alt="Kalashree Homz Featured Collection Banner"
        width={1600}
        height={400}
        loading="lazy"
        decoding="async"
        onError={handleError}
        className="w-full h-full object-cover block m-0 p-0"
      />
    </div>
  );
};

export default Poster;
