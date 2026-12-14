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
  delayMs?: number;
  rootMargin?: string;
}

const DeferredSection: React.FC<DeferredSectionProps> = ({
  children,
  minHeightClass = "min-h-[240px]",
  delayMs = 2500,
  rootMargin = "150px",
}) => {
  const [shouldRender, setShouldRender] = useState(false);
  const holderRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (shouldRender) return;

    const timer = window.setTimeout(() => {
      setShouldRender(true);
    }, delayMs);

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined" && holderRef.current) {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            setShouldRender(true);
            window.clearTimeout(timer);
            observer?.disconnect();
          }
        },
        { rootMargin }
      );
      observer.observe(holderRef.current);
    }

    return () => {
      window.clearTimeout(timer);
      observer?.disconnect();
    };
  }, [shouldRender, delayMs, rootMargin]);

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
    <Suspense fallback={<div aria-hidden="true" className={`w-full ${minHeightClass} bg-[#FFFBF5]`} />}>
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
        {/* Priority 1: Hero Banner (~50 KB WebP) loads immediately */}
        <Banner />

        {/* Priority 2: Loads shortly after hero banner or on scroll */}
        <DeferredSection minHeightClass="min-h-[380px]" delayMs={900} rootMargin="200px">
          <ProductShowcase />
        </DeferredSection>

        <DeferredSection minHeightClass="min-h-[240px]" delayMs={2200}>
          <Poster />
        </DeferredSection>

        <DeferredSection minHeightClass="min-h-[240px]" delayMs={2600}>
          <Banners />
        </DeferredSection>

        <DeferredSection minHeightClass="min-h-[400px]" delayMs={3000}>
          <OurProducts />
        </DeferredSection>

        <DeferredSection minHeightClass="min-h-[260px]" delayMs={3400}>
          <Posters />
        </DeferredSection>

        <DeferredSection minHeightClass="min-h-[240px]" delayMs={3800}>
          <Bannerss />
        </DeferredSection>

        <DeferredSection minHeightClass="min-h-[280px]" delayMs={4200}>
          <Video />
        </DeferredSection>

        <DeferredSection minHeightClass="min-h-[180px]" delayMs={4500}>
          <FeatureHighlights />
        </DeferredSection>

        <DeferredSection minHeightClass="min-h-[240px]" delayMs={4800}>
          <Testimonials />
        </DeferredSection>
      </div>
    </div>
  );
};

export default Home;
