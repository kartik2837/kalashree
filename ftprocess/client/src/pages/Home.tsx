import React, { Suspense, lazy, useEffect } from "react";
import Banner from "./Banner";
import ProductShowcase from "./ProductShowcase";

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

const SectionPlaceholder: React.FC<{ minHeightClass?: string }> = ({
  minHeightClass = "min-h-[240px]",
}) => (
  <div
    aria-hidden="true"
    className={`w-full ${minHeightClass} bg-[#FFFBF5]`}
  />
);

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
        <ProductShowcase />

        <Suspense fallback={<SectionPlaceholder minHeightClass="min-h-[280px]" />}>
          <Poster />
        </Suspense>

        <Suspense fallback={<SectionPlaceholder minHeightClass="min-h-[260px]" />}>
          <Banners />
        </Suspense>

        <Suspense fallback={<SectionPlaceholder minHeightClass="min-h-[420px]" />}>
          <OurProducts />
        </Suspense>

        <Suspense fallback={<SectionPlaceholder minHeightClass="min-h-[280px]" />}>
          <Posters />
        </Suspense>

        <Suspense fallback={<SectionPlaceholder minHeightClass="min-h-[260px]" />}>
          <Bannerss />
        </Suspense>

        <Suspense fallback={<SectionPlaceholder minHeightClass="min-h-[300px]" />}>
          <Video />
        </Suspense>

        <Suspense fallback={<SectionPlaceholder minHeightClass="min-h-[200px]" />}>
          <FeatureHighlights />
        </Suspense>

        <Suspense fallback={<SectionPlaceholder minHeightClass="min-h-[260px]" />}>
          <Testimonials />
        </Suspense>
      </div>
    </div>
  );
};

export default Home;
