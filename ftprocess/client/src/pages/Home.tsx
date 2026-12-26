// import React, { Suspense, lazy, useEffect, useRef, useState } from "react";
// import Banner from "./Banner";

// const ProductShowcase = lazy(() => import("./ProductShowcase"));
// const Poster = lazy(() => import("../pages/Poster"));
// const Banners = lazy(() => import("../components/Banners"));
// const OurProducts = lazy(() => import("./OurProducts"));
// const Posters = lazy(() => import("../pages/Posters"));
// const Bannerss = lazy(() => import("./Bannerss"));
// const Video = lazy(() => import("./Video"));
// const FeatureHighlights = lazy(() => import("./FeatureHighlights"));
// const Testimonials = lazy(() => import("../components/Testimonials"));

// const HOME_SEO = {
//   title: "Kalashree Homz — Home Linens, Bedsheets & Living Essentials",
//   description:
//     "Shop Kalashree Homz for soft bedsheets, plush bath linens, cushion covers, and everyday home essentials crafted for comfortable living across India.",
//   canonical: "https://www.kalashreehomz.co/",
// };

// interface DeferredSectionProps {
//   children: React.ReactNode;
//   minHeightClass?: string;
//   rootMargin?: string;
// }

// const DeferredSection: React.FC<DeferredSectionProps> = ({
//   children,
//   minHeightClass = "min-h-[240px]",
//   rootMargin = "120px 0px",
// }) => {
//   const [shouldRender, setShouldRender] = useState(false);
//   const holderRef = useRef<HTMLDivElement>(null);

//   useEffect(() => {
//     if (shouldRender) return;

//     const el = holderRef.current;
//     if (!el || typeof IntersectionObserver === "undefined") {
//       setShouldRender(true);
//       return;
//     }

//     const observer = new IntersectionObserver(
//       (entries) => {
//         if (entries.some((entry) => entry.isIntersecting)) {
//           setShouldRender(true);
//           observer.disconnect();
//         }
//       },
//       { rootMargin }
//     );

//     observer.observe(el);
//     return () => observer.disconnect();
//   }, [shouldRender, rootMargin]);

//   if (!shouldRender) {
//     return (
//       <div
//         ref={holderRef}
//         aria-hidden="true"
//         className={`w-full ${minHeightClass} bg-[#FFFBF5]`}
//       />
//     );
//   }

//   return (
//     <Suspense
//       fallback={<div aria-hidden="true" className={`w-full ${minHeightClass} bg-[#FFFBF5]`} />}
//     >
//       {children}
//     </Suspense>
//   );
// };

// const Home: React.FC = () => {
//   useEffect(() => {
//     document.title = HOME_SEO.title;

//     let metaDesc = document.querySelector('meta[name="description"]');
//     if (!metaDesc) {
//       metaDesc = document.createElement("meta");
//       metaDesc.setAttribute("name", "description");
//       document.head.appendChild(metaDesc);
//     }
//     metaDesc.setAttribute("content", HOME_SEO.description);

//     let canonical = document.querySelector('link[rel="canonical"]');
//     if (!canonical) {
//       canonical = document.createElement("link");
//       canonical.setAttribute("rel", "canonical");
//       document.head.appendChild(canonical);
//     }
//     canonical.setAttribute("href", HOME_SEO.canonical);
//   }, []);

//   return (
//     <div className="relative bg-[#FFFBF5]">
//       <div className="pt-16 md:pt-20 lg:pt-24">
//         {/* Priority 1: Above-the-fold Hero Banner loads immediately */}
//         <Banner />

//         {/* Below-the-fold sections load only as the user approaches them */}
//         <DeferredSection minHeightClass="min-h-[360px]" rootMargin="160px 0px">
//           <ProductShowcase />
//         </DeferredSection>

//         <DeferredSection minHeightClass="min-h-[220px]">
//           <Poster />
//         </DeferredSection>

//         <DeferredSection minHeightClass="min-h-[220px]">
//           <Banners />
//         </DeferredSection>

//         <DeferredSection minHeightClass="min-h-[380px]">
//           <OurProducts />
//         </DeferredSection>

//         <DeferredSection minHeightClass="min-h-[240px]">
//           <Posters />
//         </DeferredSection>

//         <DeferredSection minHeightClass="min-h-[220px]">
//           <Bannerss />
//         </DeferredSection>

//         <DeferredSection minHeightClass="min-h-[260px]">
//           <Video />
//         </DeferredSection>

//         <DeferredSection minHeightClass="min-h-[160px]">
//           <FeatureHighlights />
//         </DeferredSection>

//         <DeferredSection minHeightClass="min-h-[220px]">
//           <Testimonials />
//         </DeferredSection>
//       </div>
//     </div>
//   );
// };

// export default Home;




















import React, { Suspense, lazy, useEffect, useRef, useState } from "react";
import Banner from "./Banner";

const ProductShowcase = lazy(() => import("./ProductShowcase"));
const Poster = lazy(() => import("../pages/Poster"));
const Banners = lazy(() => import("../components/Banners"));
const OurProducts = lazy(() => import("./OurProducts"));
const Posters = lazy(() => import("../pages/Posters"));
const Bannerss = lazy(() => import("./Bannerss"));
const Video = lazy(() => import("./Video"));
const FeatureHighlights = lazy(() => import("./FeatureHighlights"));
const Testimonials = lazy(() => import("../components/Testimonials"));

const HOME_SEO = {
  title: "Kalashree Homz — Home Linens, Bedsheets & Living Essentials",
  description:
    "Shop Kalashree Homz for soft bedsheets, plush bath linens, cushion covers, and everyday home essentials crafted for comfortable living across India.",
  canonical: "https://www.kalashreehomz.co/",
};

interface DeferredSectionProps {
  children: React.ReactNode;
  minHeightClass?: string;
  rootMargin?: string;
}

const DeferredSection: React.FC<DeferredSectionProps> = ({
  children,
  minHeightClass = "min-h-[240px]",
  rootMargin = "160px 0px",
}) => {
  const [shouldRender, setShouldRender] = useState(false);
  const holderRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (shouldRender) return;

    const el = holderRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setShouldRender(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldRender(true);
          observer.disconnect();
        }
      },
      { rootMargin }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldRender, rootMargin]);

  if (!shouldRender) {
    return (
      <div
        ref={holderRef}
        aria-hidden="true"
        className={`w-full ${minHeightClass} bg-[#FFFBF5]`}
      />
    );
  }

  return (
    <Suspense
      fallback={<div aria-hidden="true" className={`w-full ${minHeightClass} bg-[#FFFBF5]`} />}
    >
      {children}
    </Suspense>
  );
};

const Home: React.FC = () => {
  useEffect(() => {
    document.title = HOME_SEO.title;

    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement("meta");
      metaDesc.setAttribute("name", "description");
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute("content", HOME_SEO.description);

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    canonical.setAttribute("href", HOME_SEO.canonical);
  }, []);

  return (
    <div className="relative bg-[#FFFBF5]">
      <div className="pt-16 md:pt-20 lg:pt-24">
        <Banner />

        <DeferredSection minHeightClass="min-h-[360px]" rootMargin="280px 0px">
          <ProductShowcase />
        </DeferredSection>

        <DeferredSection minHeightClass="min-h-[220px]">
          <Poster />
        </DeferredSection>

        <DeferredSection minHeightClass="min-h-[220px]">
          <Banners />
        </DeferredSection>

        <DeferredSection minHeightClass="min-h-[380px]">
          <OurProducts />
        </DeferredSection>

        <DeferredSection minHeightClass="min-h-[240px]">
          <Posters />
        </DeferredSection>

        <DeferredSection minHeightClass="min-h-[220px]">
          <Bannerss />
        </DeferredSection>

        <DeferredSection minHeightClass="min-h-[260px]">
          <Video />
        </DeferredSection>

        <DeferredSection minHeightClass="min-h-[160px]">
          <FeatureHighlights />
        </DeferredSection>

        <DeferredSection minHeightClass="min-h-[220px]">
          <Testimonials />
        </DeferredSection>
      </div>
    </div>
  );
};

export default Home;

