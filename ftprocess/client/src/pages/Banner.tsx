










// import React, { useState, useEffect, useRef } from "react";
// import { BASE_URL } from "../api/apiClient";

// interface BannerData {
//   _id: string;
//   image?: string;
//   title?: string;
//   subtitle?: string;
//   buttonText?: string;
//   buttonLink?: string;
//   isActive: boolean;
//   order: number;
//   media?: {
//     type: 'image' | 'video';
//     url: string;
//     publicId?: string;
//     thumbnail?: string;
//   };
// }

// const Banner: React.FC = () => {
//   const [banners, setBanners] = useState<BannerData[]>([]);
//   const [loading, setLoading] = useState(true);
//   const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
//   const [videoErrors, setVideoErrors] = useState<Record<number, boolean>>({});

//   // ---- Top offset – बिना gap के ----
//   const getTopOffset = () => 0;
//   const [topOffset] = useState(getTopOffset());

//   // ---- Fetch banners ----
//   useEffect(() => {
//     fetchBanners();
//   }, []);

//   const fetchBanners = async () => {
//     try {
//       const response = await fetch(`${BASE_URL}/api/banners`);
//       const result = await response.json();
//       let bannerData = result.data || result;
//       const activeBanners = bannerData.filter((b: BannerData) => b.isActive === true);
//       activeBanners.sort((a: BannerData, b: BannerData) => (a.order || 0) - (b.order || 0));
//       setBanners(activeBanners);
//       videoRefs.current = new Array(activeBanners.length).fill(null);
//       setVideoErrors({});
//     } catch (err) {
//       console.error("Error fetching banners:", err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   // ---- Helper functions ----
//   const getImageUrl = (imagePath: string): string => {
//     if (!imagePath) return "https://via.placeholder.com/1920x800/FF6B35/FFFFFF?text=Banner";
//     if (imagePath.startsWith("http")) return imagePath;
//     if (imagePath.startsWith("/uploads/")) return `${BASE_URL}${imagePath}`;
//     if (imagePath.startsWith("uploads/")) return `${BASE_URL}/${imagePath}`;
//     return `${BASE_URL}/uploads/${imagePath}`;
//   };

//   const getMediaUrl = (banner: BannerData): string => {
//     if (banner.media) {
//       if (banner.media.type === "video") return banner.media.thumbnail || banner.media.url;
//       return banner.media.url;
//     }
//     return banner.image ? getImageUrl(banner.image) : "https://via.placeholder.com/1920x800/FF6B35/FFFFFF?text=Banner";
//   };

//   const isVideoBanner = (banner: BannerData): boolean => {
//     return banner.media?.type === "video";
//   };

//   const getVideoSrc = (banner: BannerData): string => {
//     const url = banner.media?.url || "";
//     if (!url) return "";
//     if (url.startsWith("http")) return url;
//     if (url.startsWith("/uploads/")) return `${BASE_URL}${url}`;
//     if (url.startsWith("uploads/")) return `${BASE_URL}/${url}`;
//     return `${BASE_URL}/uploads/${url}`;
//   };

//   // ---- Play first video (if any) ----
//   useEffect(() => {
//     if (banners.length === 0) return;
//     const firstVideo = videoRefs.current[0];
//     if (firstVideo && !videoErrors[0]) {
//       firstVideo.currentTime = 0;
//       firstVideo.playbackRate = 0.6;
//       firstVideo.play().catch(() => setVideoErrors(prev => ({ ...prev, [0]: true })));
//     }
//   }, [banners, videoErrors]);

//   // ---- Loading / empty ----
//   if (loading) {
//     return (
//       <div className="w-full h-screen flex items-center justify-center bg-gray-100">
//         <div className="animate-spin rounded-full h-16 w-16 border-4 border-orange-500 border-t-transparent"></div>
//       </div>
//     );
//   }
//   if (banners.length === 0) return null;

//   // ============================================================
//   // RENDER – सिर्फ पहला स्लाइड दिखेगा (static)
//   // ============================================================
//   return (
//     <>
//       <style>{`
//         html, body {
//           margin: 0 !important;
//           padding: 0 !important;
//           overflow-x: hidden !important;
//         }

//         .banner-container {
//           position: relative;
//           width: 100%;
//           aspect-ratio: 1920 / 800;
//           margin-top: ${topOffset}px;
//           background: #000;
//         }

//         .banner-slide {
//           position: absolute;
//           inset: 0;
//           width: 100%;
//           height: 100%;
//           transition: opacity 0.7s ease-out;
//         }

//         .banner-content {
//           position: relative;
//           z-index: 1;
//           width: 100%;
//           height: 100%;
//           display: flex;
//           align-items: center;
//           justify-content: center;
//         }

//         .banner-media {
//           object-fit: contain !important;
//           object-position: center center !important;
//           width: 100% !important;
//           height: 100% !important;
//           max-width: 100% !important;
//           max-height: 100% !important;
//           display: block !important;
//         }

//         .blur-bg {
//           position: absolute;
//           inset: 0;
//           width: 100%;
//           height: 100%;
//           object-fit: cover;
//           filter: blur(20px);
//           transform: scale(1.1);
//           z-index: 0;
//           opacity: 0.6;
//           pointer-events: none;
//         }

//         .banner-text {
//           position: absolute;
//           inset: 0;
//           display: flex;
//           align-items: center;
//           justify-content: center;
//           pointer-events: none;
//           z-index: 2;
//           padding: 1rem;
//           text-align: center;
//           color: white;
//           text-shadow: 0 2px 10px rgba(0,0,0,0.8);
//         }
//         .banner-text h1 {
//           font-size: 3rem;
//           font-weight: bold;
//           margin-bottom: 0.5rem;
//         }
//         .banner-text p {
//           font-size: 1.25rem;
//           opacity: 0.9;
//         }

//         @media (max-width: 768px) {
//           .banner-text h1 { font-size: 1.8rem; }
//           .banner-text p { font-size: 1rem; }
//         }
//         @media (max-width: 480px) {
//           .banner-text h1 { font-size: 1.4rem; }
//           .banner-text p { font-size: 0.85rem; }
//         }
//         @media (max-width: 360px) {
//           .banner-text h1 { font-size: 1.2rem; }
//           .banner-text p { font-size: 0.75rem; }
//         }
//       `}</style>

//       <div className="banner-container">
//         {/* ✅ सिर्फ पहला बैनर (index 0) दिखेगा – कोई आगे-पीछे नहीं */}
//         {banners.slice(0, 1).map((banner, index) => {
//           const isVideo = isVideoBanner(banner);
//           const mediaUrl = getMediaUrl(banner);
//           const videoSrc = getVideoSrc(banner);
//           const hasVideoError = videoErrors[index];
//           const showVideo = isVideo && videoSrc && !hasVideoError;
//           const srcForBg = isVideo ? (banner.media?.thumbnail || mediaUrl) : mediaUrl;

//           return (
//             <div
//               key={banner._id}
//               className="banner-slide opacity-100 z-10"
//             >
//               {srcForBg && (
//                 <img src={srcForBg} alt="" className="blur-bg" aria-hidden="true" />
//               )}

//               <div className="banner-content">
//                 {showVideo ? (
//                   <video
//                     ref={(el) => { videoRefs.current[index] = el; }}
//                     src={videoSrc}
//                     poster={banner.media?.thumbnail || ""}
//                     className="banner-media"
//                     autoPlay
//                     muted
//                     playsInline
//                     preload="metadata"
//                     onError={() => setVideoErrors(prev => ({ ...prev, [index]: true }))}
//                     loop
//                   />
//                 ) : (
//                   <img
//                     src={mediaUrl}
//                     alt={banner.title || "Banner"}
//                     className="banner-media"
//                     onError={(e) => {
//                       (e.target as HTMLImageElement).src =
//                         "https://via.placeholder.com/1920x800/FF6B35/FFFFFF?text=Banner";
//                     }}
//                   />
//                 )}
//               </div>

//               {(banner.title || banner.subtitle) && (
//                 <div className="banner-text">
//                   <div>
//                     {banner.title && <h1>{banner.title}</h1>}
//                     {banner.subtitle && <p>{banner.subtitle}</p>}
//                   </div>
//                 </div>
//               )}
//             </div>
//           );
//         })}
//       </div>
//     </>
//   );
// };

// export default Banner;












import React, { useState, useEffect, useRef, useCallback } from "react";
import { BASE_URL } from "../api/apiClient";

interface BannerData {
  _id: string;
  image?: string;
  title?: string;
  subtitle?: string;
  buttonText?: string;
  buttonLink?: string;
  isActive: boolean;
  order: number;
  media?: {
    type: "image" | "video";
    url: string;
    publicId?: string;
    thumbnail?: string;
  };
}

const BANNERS_CACHE_KEY = "kh_home_banners_v1";

function readCachedBanners(): BannerData[] {
  try {
    const raw = sessionStorage.getItem(BANNERS_CACHE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const Banner: React.FC = () => {
  const initialCached = readCachedBanners();
  const [banners, setBanners] = useState<BannerData[]>(initialCached);
  const [loading, setLoading] = useState(initialCached.length === 0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [topOffset, setTopOffset] = useState<number>(0);
  const [videoErrors, setVideoErrors] = useState<Record<number, boolean>>({});

  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const touchStartX = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const bannerRef = useRef<HTMLDivElement>(null);

  // ---- Navbar offset (सिर्फ़ fixed/sticky navbar के लिए) ----
  useEffect(() => {
    const updateNavbarOffset = () => {
      const navEl = document.querySelector("nav");
      if (!navEl) {
        setTopOffset(0);
        return;
      }

      const position = window.getComputedStyle(navEl).position;
      if (position !== "fixed" && position !== "sticky") {
        setTopOffset(0);
        return;
      }

      const navRect = navEl.getBoundingClientRect();
      const parentEl = bannerRef.current?.parentElement;
      let parentTopOffset = 0;
      if (parentEl && parentEl !== document.body) {
        const parentTop = parentEl.getBoundingClientRect().top + window.scrollY;
        if (parentTop > 0 && parentTop < 250) {
          parentTopOffset = parentTop;
        }
      }
      const exactOffset = Math.max(0, Math.round(navRect.height - parentTopOffset) - 2);
      setTopOffset(exactOffset);
    };

    updateNavbarOffset();
    const rafId = requestAnimationFrame(updateNavbarOffset);
    window.addEventListener("resize", updateNavbarOffset);

    const navEl = document.querySelector("nav");
    let observer: ResizeObserver | null = null;
    if (navEl && typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(updateNavbarOffset);
      observer.observe(navEl);
    }

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", updateNavbarOffset);
      if (observer) observer.disconnect();
    };
  }, [loading, banners.length]);

  // ---- Fetch banners ----
  useEffect(() => {
    let active = true;

    const fetchBanners = async () => {
      try {
        const response = await fetch(`${BASE_URL}/api/banners`);
        const result = await response.json();
        if (!active) return;

        const bannerData = result.data || result;
        const activeBanners = Array.isArray(bannerData)
          ? bannerData.filter((b: BannerData) => b.isActive === true)
          : [];

        activeBanners.sort((a: BannerData, b: BannerData) => (a.order || 0) - (b.order || 0));
        setBanners(activeBanners);
        videoRefs.current = new Array(activeBanners.length).fill(null);
        setVideoErrors({});

        try {
          sessionStorage.setItem(BANNERS_CACHE_KEY, JSON.stringify(activeBanners));
        } catch {
          // Ignore storage quota error
        }
      } catch (err) {
        console.error("Error fetching banners:", err);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchBanners();
    return () => {
      active = false;
    };
  }, []);

  const goToNext = useCallback(() => {
    setCurrentIndex((prev) => (banners.length > 0 ? (prev + 1) % banners.length : 0));
  }, [banners.length]);

  const goToPrev = useCallback(() => {
    setCurrentIndex((prev) =>
      banners.length > 0 ? (prev - 1 + banners.length) % banners.length : 0
    );
  }, [banners.length]);

  // ---- Autoplay ----
  useEffect(() => {
    if (banners.length <= 1 || isHovered) {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      return;
    }

    const startAutoPlay = () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        if (!document.hidden) {
          goToNext();
        }
      }, 3500);
    };

    startAutoPlay();

    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (timerRef.current) window.clearTimeout(timerRef.current);
      } else {
        startAutoPlay();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [banners.length, currentIndex, isHovered, goToNext]);

  // ---- Video play/pause ----
  useEffect(() => {
    if (banners.length === 0) return;
    videoRefs.current.forEach((video, idx) => {
      if (!video) return;
      if (idx === currentIndex && !videoErrors[idx]) {
        video.currentTime = 0;
        video.playbackRate = 0.75;
        video.play().catch(() => setVideoErrors((prev) => ({ ...prev, [idx]: true })));
      } else {
        video.pause();
      }
    });
  }, [currentIndex, banners, videoErrors]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    setIsHovered(true);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current !== null) {
      const diff = touchStartX.current - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 40) {
        if (diff > 0) goToNext();
        else goToPrev();
      }
    }
    touchStartX.current = null;
    setIsHovered(false);
  };

  // ---- URL helpers ----
  const getImageUrl = (imagePath: string): string => {
    const clean = (imagePath || "").trim();
    if (!clean) return "/placeholder-image.jpg";
    if (clean.startsWith("http")) return encodeURI(clean);
    const base = (BASE_URL || "").replace(/\/$/, "");
    if (clean.startsWith("/uploads/")) return encodeURI(`${base}${clean}`);
    if (clean.startsWith("uploads/")) return encodeURI(`${base}/${clean}`);
    return encodeURI(`${base}/uploads/${clean.replace(/^\/+/, "")}`);
  };

  const getMediaUrl = (banner: BannerData): string => {
    if (banner.media) {
      if (banner.media.type === "video") {
        return getImageUrl(banner.media.thumbnail || banner.media.url);
      }
      return getImageUrl(banner.media.url);
    }
    return banner.image ? getImageUrl(banner.image) : "/placeholder-image.jpg";
  };

  const isVideoBanner = (banner: BannerData): boolean => banner.media?.type === "video";

  const getVideoSrc = (banner: BannerData): string => {
    const url = (banner.media?.url || "").trim();
    if (!url) return "";
    return getImageUrl(url);
  };

  // ---- Loading skeleton ----
  if (loading) {
    return (
      <div
        ref={bannerRef}
        style={{ marginTop: `${topOffset}px` }}
        className="w-full h-48 sm:h-72 md:h-96 bg-gradient-to-r from-orange-100/70 via-amber-50 to-orange-100/70 animate-pulse"
      />
    );
  }

  if (banners.length === 0) return null;

  return (
    <>
      <style>{`
        .banner-wrapper {
          position: relative;
          width: 100%;
          overflow: hidden;
          user-select: none;
          display: block;
          line-height: 0;
          margin: 0 !important;
          padding: 0 !important;
          background: transparent;
        }

        .banner-track {
          display: flex;
          align-items: flex-start;
          width: 100%;
          will-change: transform;
          transition: transform 0.6s cubic-bezier(0.22, 1, 0.36, 1);
          margin: 0;
          padding: 0;
        }

        .banner-slide {
          position: relative;
          min-width: 100%;
          width: 100%;
          flex-shrink: 0;
          display: flex;
          align-items: flex-start;
          justify-content: center;
          background: transparent;
          margin: 0;
          padding: 0;
        }

        .banner-media {
          width: 100% !important;
          height: auto !important;
          object-fit: contain !important;
          object-position: center top !important;
          display: block !important;
          margin: 0 !important;
          padding: 0 !important;
          line-height: 0;
        }

        .banner-text {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          z-index: 2;
          padding: 1rem 3.5rem;
          text-align: center;
          color: white;
          line-height: normal;
          text-shadow: 0 2px 14px rgba(0,0,0,0.85);
        }
        .banner-text h2 {
          font-size: 2.8rem;
          font-weight: 800;
          margin-bottom: 0.4rem;
          line-height: 1.15;
        }
        .banner-text p {
          font-size: 1.2rem;
          opacity: 0.95;
          max-width: 720px;
        }

        @keyframes progressFill {
          from { width: 0%; }
          to { width: 100%; }
        }
        .animate-bannerProgress {
          animation: progressFill 3.5s linear forwards;
        }

        @media (max-width: 768px) {
          .banner-text h2 { font-size: 1.65rem; }
          .banner-text p { font-size: 0.95rem; }
        }
        @media (max-width: 480px) {
          .banner-text { padding: 0.75rem 2.5rem; }
          .banner-text h2 { font-size: 1.25rem; }
          .banner-text p { font-size: 0.8rem; }
        }
      `}</style>

      <div
        ref={bannerRef}
        className="banner-wrapper group"
        style={
          {
            marginTop: `${topOffset}px`,
            marginBottom: 0,
            "--nav-offset": `${Math.max(0, topOffset)}px`,
          } as React.CSSProperties
        }
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div
          className="banner-track"
          style={{ transform: `translate3d(-${currentIndex * 100}%, 0, 0)` }}
        >
          {banners.map((banner, index) => {
            const isVideo = isVideoBanner(banner);
            const mediaUrl = getMediaUrl(banner);
            const videoSrc = getVideoSrc(banner);
            const hasVideoError = videoErrors[index];
            const showVideo = isVideo && videoSrc && !hasVideoError;
            const isFirstSlide = index === 0;

            return (
              <div key={banner._id} className="banner-slide">
                {showVideo ? (
                  <video
                    ref={(el) => {
                      videoRefs.current[index] = el;
                    }}
                    src={videoSrc}
                    poster={banner.media?.thumbnail ? getImageUrl(banner.media.thumbnail) : ""}
                    className="banner-media"
                    muted
                    playsInline
                    preload={isFirstSlide ? "metadata" : "none"}
                    onError={() => setVideoErrors((prev) => ({ ...prev, [index]: true }))}
                    loop
                  />
                ) : (
                  <img
                    src={mediaUrl}
                    alt={banner.title || `Kalashree Homz Banner ${index + 1}`}
                    loading={isFirstSlide ? "eager" : "lazy"}
                    decoding="async"
                    fetchPriority={isFirstSlide ? "high" : "low"}
                    className="banner-media"
                    onError={(e) => {
                      const img = e.currentTarget as HTMLImageElement;
                      img.onerror = null;
                      img.src = "/placeholder-image.jpg";
                    }}
                  />
                )}

                {/* ✅ Shop Now button हटा दिया — सिर्फ़ title + subtitle */}
                {(banner.title || banner.subtitle) && (
                  <div className="banner-text">
                    {banner.title && <h2>{banner.title}</h2>}
                    {banner.subtitle && <p>{banner.subtitle}</p>}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {banners.length > 1 && (
          <>
            <button
              type="button"
              onClick={goToPrev}
              aria-label="Previous banner"
              className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-11 sm:h-11 rounded-full bg-amber-950/55 hover:bg-orange-500 text-white flex items-center justify-center backdrop-blur-sm transition-all opacity-85 sm:opacity-0 sm:group-hover:opacity-100 shadow-md"
            >
              <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
              </svg>
            </button>

            <button
              type="button"
              onClick={goToNext}
              aria-label="Next banner"
              className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-11 sm:h-11 rounded-full bg-amber-950/55 hover:bg-orange-500 text-white flex items-center justify-center backdrop-blur-sm transition-all opacity-85 sm:opacity-0 sm:group-hover:opacity-100 shadow-md"
            >
              <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
              </svg>
            </button>

            <div className="absolute bottom-2.5 sm:bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-950/55 backdrop-blur-md">
              {banners.map((b, idx) => (
                <button
                  type="button"
                  key={b._id}
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`Go to banner ${idx + 1}`}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    currentIndex === idx
                      ? "w-6 bg-orange-500"
                      : "w-2 bg-white/60 hover:bg-white"
                  }`}
                />
              ))}
              <span className="ml-1.5 text-[10px] sm:text-xs font-bold text-white/90 tabular-nums">
                {currentIndex + 1}/{banners.length}
              </span>
            </div>

            {!isHovered && (
              <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-white/15 z-20">
                <div
                  key={currentIndex}
                  className="h-full bg-gradient-to-r from-orange-500 to-rose-500 animate-bannerProgress"
                />
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
};

export default Banner;