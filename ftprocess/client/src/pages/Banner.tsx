// import React, { useState, useEffect, useRef, useCallback } from "react";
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
//     type: "image" | "video";
//     url: string;
//     publicId?: string;
//     thumbnail?: string;
//   };
// }

// const BANNERS_CACHE_KEY = "kh_home_banners_v1";

// const FALLBACK_BANNER_SVG =
//   "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1260' height='540'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%231c1917'/%3E%3Cstop offset='100%25' stop-color='%23431407'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='100%25' height='100%25' fill='url(%23g)'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%23fb923c' font-family='sans-serif' font-size='36' font-weight='bold'%3EKalashree Homz%3C/text%3E%3C/svg%3E";

// function optimizeCloudinaryBanner(url: string): string {
//   if (!url || !url.includes("res.cloudinary.com") || !url.includes("/upload/")) {
//     return url;
//   }
//   if (url.includes("/upload/w_") || url.includes("/upload/q_auto")) {
//     return url;
//   }
//   const isMobile = typeof window !== "undefined" && window.innerWidth <= 768;
//   const targetWidth = isMobile ? 840 : 1260;
//   return url.replace("/upload/", `/upload/w_${targetWidth},q_auto,f_auto/`);
// }

// function readCachedBanners(): BannerData[] {
//   try {
//     const raw = sessionStorage.getItem(BANNERS_CACHE_KEY);
//     if (!raw) return [];
//     const parsed = JSON.parse(raw);
//     return Array.isArray(parsed) ? parsed : [];
//   } catch {
//     return [];
//   }
// }

// const Banner: React.FC = () => {
//   const initialCached = readCachedBanners();
//   const [banners, setBanners] = useState<BannerData[]>(initialCached);
//   const [loading, setLoading] = useState(initialCached.length === 0);
//   const [currentIndex, setCurrentIndex] = useState(0);
//   const [isHovered, setIsHovered] = useState(false);
//   const [videoErrors, setVideoErrors] = useState<Record<number, boolean>>({});

//   const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
//   const touchStartX = useRef<number | null>(null);
//   const timerRef = useRef<number | null>(null);
//   const bannerRef = useRef<HTMLDivElement>(null);

//   useEffect(() => {
//     let active = true;
//     const cleanBase = (BASE_URL || "").replace(/\/$/, "");
//     const apiEndpoint = cleanBase.endsWith("/api")
//       ? `${cleanBase}/banners`
//       : `${cleanBase}/api/banners`;

//     const fetchBanners = async () => {
//       try {
//         const pendingPrefetch = (window as any).__KH_BANNER_PROMISE__;
//         if (pendingPrefetch) {
//           (window as any).__KH_BANNER_PROMISE__ = null;
//           const prefetched = await pendingPrefetch;
//           if (active && Array.isArray(prefetched) && prefetched.length > 0) {
//             setBanners(prefetched);
//             videoRefs.current = new Array(prefetched.length).fill(null);
//             setLoading(false);
//             return;
//           }
//         }

//         const response = await fetch(apiEndpoint);
//         const result = await response.json();
//         if (!active) return;

//         const bannerData = result.data || result;
//         const activeBanners = Array.isArray(bannerData)
//           ? bannerData.filter((b: BannerData) => b.isActive === true)
//           : [];

//         activeBanners.sort((a: BannerData, b: BannerData) => (a.order || 0) - (b.order || 0));
//         setBanners(activeBanners);
//         videoRefs.current = new Array(activeBanners.length).fill(null);
//         setVideoErrors({});

//         try {
//           sessionStorage.setItem(BANNERS_CACHE_KEY, JSON.stringify(activeBanners));
//         } catch {
//           // Ignore storage quota error
//         }
//       } catch (err) {
//         console.error("Error fetching banners:", err);
//       } finally {
//         if (active) setLoading(false);
//       }
//     };

//     fetchBanners();
//     return () => {
//       active = false;
//     };
//   }, []);

//   const goToNext = useCallback(() => {
//     setCurrentIndex((prev) => (banners.length > 0 ? (prev + 1) % banners.length : 0));
//   }, [banners.length]);

//   const goToPrev = useCallback(() => {
//     setCurrentIndex((prev) =>
//       banners.length > 0 ? (prev - 1 + banners.length) % banners.length : 0
//     );
//   }, [banners.length]);

//   useEffect(() => {
//     if (banners.length <= 1 || isHovered) {
//       if (timerRef.current) window.clearTimeout(timerRef.current);
//       return;
//     }

//     const startAutoPlay = () => {
//       if (timerRef.current) window.clearTimeout(timerRef.current);
//       timerRef.current = window.setTimeout(() => {
//         if (!document.hidden) {
//           goToNext();
//         }
//       }, 3500);
//     };

//     startAutoPlay();

//     const handleVisibilityChange = () => {
//       if (document.hidden) {
//         if (timerRef.current) window.clearTimeout(timerRef.current);
//       } else {
//         startAutoPlay();
//       }
//     };

//     document.addEventListener("visibilitychange", handleVisibilityChange);

//     return () => {
//       if (timerRef.current) window.clearTimeout(timerRef.current);
//       document.removeEventListener("visibilitychange", handleVisibilityChange);
//     };
//   }, [banners.length, currentIndex, isHovered, goToNext]);

//   useEffect(() => {
//     if (banners.length === 0) return;
//     videoRefs.current.forEach((video, idx) => {
//       if (!video) return;
//       if (idx === currentIndex && !videoErrors[idx]) {
//         video.currentTime = 0;
//         video.play().catch(() => setVideoErrors((prev) => ({ ...prev, [idx]: true })));
//       } else {
//         video.pause();
//       }
//     });
//   }, [currentIndex, banners, videoErrors]);

//   const handleTouchStart = (e: React.TouchEvent) => {
//     touchStartX.current = e.touches[0].clientX;
//     setIsHovered(true);
//   };

//   const handleTouchEnd = (e: React.TouchEvent) => {
//     if (touchStartX.current !== null) {
//       const diff = touchStartX.current - e.changedTouches[0].clientX;
//       if (Math.abs(diff) > 40) {
//         if (diff > 0) goToNext();
//         else goToPrev();
//       }
//     }
//     touchStartX.current = null;
//     setIsHovered(false);
//   };

//   const getImageUrl = (imagePath: string): string => {
//     const clean = (imagePath || "").trim();
//     if (!clean) return FALLBACK_BANNER_SVG;
//     if (clean.startsWith("http") || clean.startsWith("data:")) {
//       return optimizeCloudinaryBanner(encodeURI(clean));
//     }
//     const base = (BASE_URL || "").replace(/\/$/, "");
//     if (clean.startsWith("/uploads/")) return encodeURI(`${base}${clean}`);
//     if (clean.startsWith("uploads/")) return encodeURI(`${base}/${clean}`);
//     return encodeURI(`${base}/uploads/${clean.replace(/^\/+/, "")}`);
//   };

//   const getMediaUrl = (banner: BannerData): string => {
//     if (banner.media) {
//       if (banner.media.type === "video") {
//         return getImageUrl(banner.media.thumbnail || banner.media.url);
//       }
//       return getImageUrl(banner.media.url);
//     }
//     return banner.image ? getImageUrl(banner.image) : FALLBACK_BANNER_SVG;
//   };

//   const isVideoBanner = (banner: BannerData): boolean => banner.media?.type === "video";

//   const getVideoSrc = (banner: BannerData): string => {
//     const url = (banner.media?.url || "").trim();
//     if (!url) return "";
//     return getImageUrl(url);
//   };

//   // Reserved 21:9 skeleton to prevent CLS
//   if (loading) {
//     return (
//       <div
//         ref={bannerRef}
//         aria-hidden="true"
//         className="w-full aspect-[21/9] bg-gradient-to-r from-orange-100/70 via-amber-50 to-orange-100/70"
//       />
//     );
//   }

//   if (banners.length === 0) return null;

//   return (
//     <>
//       <style>{`
//         .banner-wrapper {
//           position: relative;
//           width: 100%;
//           aspect-ratio: 21 / 9;
//           overflow: hidden;
//           user-select: none;
//           display: block;
//           line-height: 0;
//           margin: 0;
//           padding: 0;
//           background: #1c1917;
//         }

//         .banner-track {
//           display: flex;
//           width: 100%;
//           height: 100%;
//           will-change: transform;
//           transition: transform 0.6s cubic-bezier(0.22, 1, 0.36, 1);
//           margin: 0;
//           padding: 0;
//         }

//         .banner-slide {
//           position: relative;
//           min-width: 100%;
//           width: 100%;
//           height: 100%;
//           flex-shrink: 0;
//           display: flex;
//           align-items: center;
//           justify-content: center;
//           background: #1c1917;
//           margin: 0;
//           padding: 0;
//         }

//         .banner-media {
//           width: 100%;
//           height: 100%;
//           object-fit: cover;
//           object-position: center;
//           display: block;
//           margin: 0;
//           padding: 0;
//         }

//         .banner-text {
//           position: absolute;
//           inset: 0;
//           display: flex;
//           flex-direction: column;
//           align-items: center;
//           justify-content: center;
//           z-index: 2;
//           padding: 1rem 3.5rem;
//           text-align: center;
//           color: white;
//           line-height: normal;
//           text-shadow: 0 2px 14px rgba(0, 0, 0, 0.85);
//         }
//         .banner-text h2 {
//           font-size: 2.6rem;
//           font-weight: 800;
//           margin-bottom: 0.4rem;
//           line-height: 1.15;
//         }
//         .banner-text p {
//           font-size: 1.15rem;
//           opacity: 0.95;
//           max-width: 720px;
//         }

//         @keyframes progressFill {
//           from { transform: scaleX(0); }
//           to { transform: scaleX(1); }
//         }
//         .animate-bannerProgress {
//           transform-origin: left center;
//           will-change: transform;
//           animation: progressFill 3.5s linear forwards;
//         }

//         @media (max-width: 768px) {
//           .banner-text { padding: 0.6rem 2.4rem; }
//           .banner-text h2 { font-size: 1.35rem; margin-bottom: 0.2rem; }
//           .banner-text p { font-size: 0.82rem; }
//         }
//       `}</style>

//       <div
//         ref={bannerRef}
//         className="banner-wrapper group"
//         onMouseEnter={() => setIsHovered(true)}
//         onMouseLeave={() => setIsHovered(false)}
//         onTouchStart={handleTouchStart}
//         onTouchEnd={handleTouchEnd}
//       >
//         <div
//           className="banner-track"
//           style={{ transform: `translate3d(-${currentIndex * 100}%, 0, 0)` }}
//         >
//           {banners.map((banner, index) => {
//             const isVideo = isVideoBanner(banner);
//             const mediaUrl = getMediaUrl(banner);
//             const videoSrc = getVideoSrc(banner);
//             const hasVideoError = videoErrors[index];
//             const showVideo = isVideo && videoSrc && !hasVideoError;
//             const isFirstSlide = index === 0;

//             return (
//               <div key={banner._id} className="banner-slide">
//                 {showVideo ? (
//                   <video
//                     ref={(el) => {
//                       videoRefs.current[index] = el;
//                     }}
//                     src={videoSrc}
//                     poster={banner.media?.thumbnail ? getImageUrl(banner.media.thumbnail) : ""}
//                     className="banner-media"
//                     muted
//                     playsInline
//                     preload={isFirstSlide ? "metadata" : "none"}
//                     onError={() => setVideoErrors((prev) => ({ ...prev, [index]: true }))}
//                     loop
//                   />
//                 ) : (
//                   <img
//                     src={mediaUrl}
//                     alt={banner.title || `Kalashree Homz Banner ${index + 1}`}
//                     width={1260}
//                     height={540}
//                     loading={isFirstSlide ? "eager" : "lazy"}
//                     decoding="async"
//                     fetchPriority={isFirstSlide ? "high" : "low"}
//                     className="banner-media"
//                     onError={(e) => {
//                       const img = e.currentTarget as HTMLImageElement;
//                       img.onerror = null;
//                       img.src = FALLBACK_BANNER_SVG;
//                     }}
//                   />
//                 )}

//                 {(banner.title || banner.subtitle) && (
//                   <div className="banner-text">
//                     {banner.title && <h2>{banner.title}</h2>}
//                     {banner.subtitle && <p>{banner.subtitle}</p>}
//                   </div>
//                 )}
//               </div>
//             );
//           })}
//         </div>

//         {banners.length > 1 && (
//           <>
//             <button
//               type="button"
//               onClick={goToPrev}
//               aria-label="Previous banner"
//               className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-11 sm:h-11 rounded-full bg-amber-950/55 hover:bg-orange-500 text-white flex items-center justify-center backdrop-blur-sm transition-all opacity-85 sm:opacity-0 sm:group-hover:opacity-100 shadow-md"
//             >
//               <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
//               </svg>
//             </button>

//             <button
//               type="button"
//               onClick={goToNext}
//               aria-label="Next banner"
//               className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-11 sm:h-11 rounded-full bg-amber-950/55 hover:bg-orange-500 text-white flex items-center justify-center backdrop-blur-sm transition-all opacity-85 sm:opacity-0 sm:group-hover:opacity-100 shadow-md"
//             >
//               <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
//               </svg>
//             </button>

//             <div className="absolute bottom-2.5 sm:bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-950/55 backdrop-blur-md">
//               {banners.map((b, idx) => (
//                 <button
//                   type="button"
//                   key={b._id}
//                   onClick={() => setCurrentIndex(idx)}
//                   aria-label={`Go to banner ${idx + 1}`}
//                   className={`h-2 rounded-full transition-all duration-300 ${
//                     currentIndex === idx
//                       ? "w-6 bg-orange-500"
//                       : "w-2 bg-white/60 hover:bg-white"
//                   }`}
//                 />
//               ))}
//               <span className="ml-1.5 text-[10px] sm:text-xs font-bold text-white/90 tabular-nums">
//                 {currentIndex + 1}/{banners.length}
//               </span>
//             </div>

//             {!isHovered && (
//               <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-white/15 z-20 overflow-hidden">
//                 <div
//                   key={currentIndex}
//                   className="w-full h-full bg-gradient-to-r from-orange-500 to-rose-500 animate-bannerProgress"
//                 />
//               </div>
//             )}
//           </>
//         )}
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

const FALLBACK_BANNER_SVG =
  "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1260' height='540'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%231c1917'/%3E%3Cstop offset='100%25' stop-color='%23431407'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='100%25' height='100%25' fill='url(%23g)'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%23fb923c' font-family='sans-serif' font-size='36' font-weight='bold'%3EKalashree Homz%3C/text%3E%3C/svg%3E";

function optimizeCloudinaryBanner(url: string): string {
  if (!url || !url.includes("res.cloudinary.com") || !url.includes("/upload/")) {
    return url;
  }
  if (url.includes("/upload/w_") || url.includes("/upload/q_auto") || url.includes("/upload/f_auto")) {
    return url;
  }
  const isMobile = typeof window !== "undefined" && window.innerWidth <= 768;
  const targetWidth = isMobile ? 820 : 1260;
  return url.replace("/upload/", `/upload/f_auto,q_auto:eco,w_${targetWidth},c_limit/`);
}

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
  const [videoErrors, setVideoErrors] = useState<Record<number, boolean>>({});

  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const touchStartX = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const bannerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    const cleanBase = (BASE_URL || "").replace(/\/$/, "");
    const apiEndpoint = cleanBase.endsWith("/api")
      ? `${cleanBase}/banners`
      : `${cleanBase}/api/banners`;

    const fetchBanners = async () => {
      try {
        const pendingPrefetch = (window as any).__KH_BANNER_PROMISE__;
        if (pendingPrefetch) {
          (window as any).__KH_BANNER_PROMISE__ = null;
          const prefetched = await pendingPrefetch;
          if (active && Array.isArray(prefetched) && prefetched.length > 0) {
            setBanners(prefetched);
            videoRefs.current = new Array(prefetched.length).fill(null);
            setLoading(false);
            return;
          }
        }

        const response = await fetch(apiEndpoint);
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

  useEffect(() => {
    if (banners.length === 0) return;
    videoRefs.current.forEach((video, idx) => {
      if (!video) return;
      if (idx === currentIndex && !videoErrors[idx]) {
        video.currentTime = 0;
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

  const getImageUrl = (imagePath: string): string => {
    const clean = (imagePath || "").trim();
    if (!clean) return FALLBACK_BANNER_SVG;
    if (clean.startsWith("http") || clean.startsWith("data:")) {
      return optimizeCloudinaryBanner(encodeURI(clean));
    }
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
    return banner.image ? getImageUrl(banner.image) : FALLBACK_BANNER_SVG;
  };

  const isVideoBanner = (banner: BannerData): boolean => banner.media?.type === "video";

  const getVideoSrc = (banner: BannerData): string => {
    const url = (banner.media?.url || "").trim();
    if (!url) return "";
    return getImageUrl(url);
  };

  if (loading) {
    return (
      <div
        ref={bannerRef}
        aria-hidden="true"
        className="w-full aspect-[16/9] md:aspect-[21/9] bg-gradient-to-r from-orange-100/70 via-amber-50 to-orange-100/70"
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
          aspect-ratio: 16 / 9;
          overflow: hidden;
          user-select: none;
          display: block;
          line-height: 0;
          margin: 0;
          padding: 0;
          background: #1c1917;
        }
        @media (min-width: 768px) {
          .banner-wrapper {
            aspect-ratio: 21 / 9;
          }
        }
        .banner-track {
          display: flex;
          width: 100%;
          height: 100%;
          will-change: transform;
          transition: transform 0.6s cubic-bezier(0.22, 1, 0.36, 1);
          margin: 0;
          padding: 0;
        }
        .banner-slide {
          position: relative;
          min-width: 100%;
          width: 100%;
          height: 100%;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #1c1917;
          margin: 0;
          padding: 0;
        }
        .banner-media {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center;
          display: block;
          margin: 0;
          padding: 0;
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
          text-shadow: 0 2px 14px rgba(0, 0, 0, 0.85);
        }
        .banner-text h2 {
          font-size: 2.6rem;
          font-weight: 800;
          margin-bottom: 0.4rem;
          line-height: 1.15;
        }
        .banner-text p {
          font-size: 1.15rem;
          opacity: 0.95;
          max-width: 720px;
        }
        @keyframes progressFill {
          from { transform: scaleX(0); }
          to { transform: scaleX(1); }
        }
        .animate-bannerProgress {
          transform-origin: left center;
          will-change: transform;
          animation: progressFill 3.5s linear forwards;
        }
        @media (max-width: 768px) {
          .banner-text { padding: 0.6rem 2.4rem; }
          .banner-text h2 { font-size: 1.35rem; margin-bottom: 0.2rem; }
          .banner-text p { font-size: 0.82rem; }
        }
      `}</style>

      <div
        ref={bannerRef}
        className="banner-wrapper group"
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
                    width={1260}
                    height={540}
                    loading={isFirstSlide ? "eager" : "lazy"}
                    decoding={isFirstSlide ? "sync" : "async"}
                    fetchPriority={isFirstSlide ? "high" : "low"}
                    className="banner-media"
                    onError={(e) => {
                      const img = e.currentTarget as HTMLImageElement;
                      img.onerror = null;
                      img.src = FALLBACK_BANNER_SVG;
                    }}
                  />
                )}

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
              <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-white/15 z-20 overflow-hidden">
                <div
                  key={currentIndex}
                  className="w-full h-full bg-gradient-to-r from-orange-500 to-rose-500 animate-bannerProgress"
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

