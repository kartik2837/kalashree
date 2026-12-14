import React, { useEffect, useState } from "react";

const getPosterAssetUrl = (): string => {
  try {
    return new URL("../assets/poster.jpeg", import.meta.url).href;
  } catch {
    return "/assets/poster.jpeg";
  }
};

const Poster: React.FC = () => {
  const [imgSrc, setImgSrc] = useState<string>(getPosterAssetUrl());

  useEffect(() => {
    const primary = getPosterAssetUrl();
    const probe = new Image();
    probe.src = primary;
    probe.onerror = () => {
      setImgSrc("/assets/poster.jpeg");
    };
  }, []);

  return (
    <div className="w-full aspect-[4/1] overflow-hidden bg-white m-0 p-0">
      <img
        src={imgSrc}
        alt="4:1 Banner"
        className="w-full h-full object-cover block m-0 p-0"
      />
    </div>
  );
};

export default Poster;
