import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FiCheckCircle,
  FiTruck,
  FiShield,
  FiHeadphones,
  FiAward,
  FiUsers,
  FiClock,
  FiStar,
} from "react-icons/fi";
import { BASE_URL } from "../api/apiClient";
import { applyPageSEO } from "../utils/seo";
import aboutImg from "../assets/images/badsheet.jpeg";

interface FeatureHighlight {
  id: string;
  title: string;
  subtitle: string;
  iconKey: "quality" | "shipping" | "warranty" | "support";
}

interface StatItem {
  id: string;
  value: string;
  label: string;
}

interface PillarCard {
  id: string;
  title: string;
  description: string;
  iconKey: "award" | "users" | "clock";
}

interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  comment: string;
  rating: number;
}

interface AboutData {
  badgeText: string;
  brandTitle: string;
  brandHighlight: string;
  brandTagline: string;
  heroImage: string;
  heroBadgeNumber: string;
  heroBadgeLabel: string;
  descriptionPrimary: string;
  descriptionSecondary: string;
  missionTitle: string;
  missionText: string;
  visionTitle: string;
  visionText: string;
  ctaTitle: string;
  ctaSubtitle: string;
  features: FeatureHighlight[];
  stats: StatItem[];
  pillars: PillarCard[];
  testimonials: TestimonialItem[];
}

const DEFAULT_ABOUT_DATA: AboutData = {
  badgeText: "About Kalashree Homz",
  brandTitle: "Kalashree Homz",
  brandHighlight: "Comfort",
  brandTagline: "Crafted for Every Home",
  heroImage: aboutImg,
  heroBadgeNumber: "10+",
  heroBadgeLabel: "Home Textile Collections",
  descriptionPrimary:
    "Kalashree Homz brings together soft, breathable fabrics, refined craftsmanship, and everyday practicality for modern Indian homes. From luxury bedsheets and plush bath towels to designer cushion covers and curtains, every piece is created to elevate daily living.",
  descriptionSecondary:
    "With a focus on durable weaves, rich color palettes, and honest pricing, Kalashree Homz helps families turn ordinary rooms into warm, inviting spaces.",
  missionTitle: "Our Mission",
  missionText:
    "To craft reliable, comfortable, and stylish home linens and essentials that bring hotel-grade softness and everyday convenience to homes across India.",
  visionTitle: "Our Vision",
  visionText:
    "To be a trusted household name for home textiles and living essentials, recognized for consistent fabric quality, thoughtful design, and responsive customer care.",
  ctaTitle: "Ready to Refresh Your Home?",
  ctaSubtitle:
    "Explore our latest bedsheets, towels, and home decor essentials or reach out to our team for assistance.",
  features: [
    { id: "f1", title: "Quality Assured", subtitle: "Carefully Checked Fabrics", iconKey: "quality" },
    { id: "f2", title: "Pan-India Delivery", subtitle: "Safe & Timely Dispatch", iconKey: "shipping" },
    { id: "f3", title: "Genuine Value", subtitle: "Direct & Fair Pricing", iconKey: "warranty" },
    { id: "f4", title: "Customer Support", subtitle: "Quick Order Assistance", iconKey: "support" },
  ],
  stats: [
    { id: "s1", value: "5,000+", label: "Happy Homes" },
    { id: "s2", value: "1,200+", label: "Orders Delivered" },
    { id: "s3", value: "25+", label: "Fabric & Design Variants" },
    { id: "s4", value: "100%", label: "Quality Focus" },
  ],
  pillars: [
    {
      id: "p1",
      title: "Soft & Durable Weaves",
      description:
        "Thoughtfully selected cotton, microfiber, and textured blends designed for comfort and regular washing.",
      iconKey: "award",
    },
    {
      id: "p2",
      title: "Curated Home Aesthetics",
      description:
        "Coordinated colors and patterns that pair effortlessly with bedroom, living room, and bath spaces.",
      iconKey: "users",
    },
    {
      id: "p3",
      title: "Reliable Dispatch",
      description:
        "Packed with care and shipped promptly so your orders arrive clean, intact, and ready to use.",
      iconKey: "clock",
    },
  ],
  testimonials: [
    {
      id: "t1",
      name: "Priya Sharma",
      role: "Homeowner",
      comment:
        "The bedsheets feel wonderfully soft and keep the bedroom looking neat and welcoming every day.",
      rating: 5,
    },
    {
      id: "t2",
      name: "Rahul Verma",
      role: "Verified Buyer",
      comment:
        "Good fabric weight, clean stitching, and timely delivery. Very happy with the overall quality.",
      rating: 5,
    },
    {
      id: "t3",
      name: "Neha Gupta",
      role: "Repeat Customer",
      comment:
        "Comfortable towels and cushion covers at a sensible price. Ordering again for festive gifting.",
      rating: 5,
    },
  ],
};

function resolveAboutImageUrl(raw?: string): string {
  const trimmed = (raw || "").trim();
  if (!trimmed) return aboutImg;

  if (trimmed.includes("src/assets") || trimmed.startsWith("/src/")) {
    return aboutImg;
  }

  if (trimmed.startsWith("data:image/")) {
    return trimmed;
  }

  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return encodeURI(trimmed);
  }

  if (trimmed.startsWith("/assets/") || trimmed.startsWith("assets/")) {
    return encodeURI(trimmed.startsWith("/") ? trimmed : `/${trimmed}`);
  }

  const base = (BASE_URL || "").replace(/\/$/, "");
  if (!base) return aboutImg;

  const cleanPath = trimmed.startsWith("/uploads/")
    ? trimmed
    : trimmed.startsWith("uploads/")
      ? `/${trimmed}`
      : `/uploads/${trimmed.replace(/^\/+/, "")}`;

  return encodeURI(`${base}${cleanPath}`);
}

function renderFeatureIcon(iconKey: FeatureHighlight["iconKey"]) {
  switch (iconKey) {
    case "quality":
      return <FiCheckCircle className="w-5 h-5 text-emerald-600" />;
    case "shipping":
      return <FiTruck className="w-5 h-5 text-blue-600" />;
    case "warranty":
      return <FiShield className="w-5 h-5 text-purple-600" />;
    case "support":
    default:
      return <FiHeadphones className="w-5 h-5 text-orange-600" />;
  }
}

function renderFeatureBadgeBg(iconKey: FeatureHighlight["iconKey"]) {
  switch (iconKey) {
    case "quality":
      return "bg-emerald-100";
    case "shipping":
      return "bg-blue-100";
    case "warranty":
      return "bg-purple-100";
    case "support":
    default:
      return "bg-orange-100";
  }
}

function renderPillarIcon(iconKey: PillarCard["iconKey"]) {
  switch (iconKey) {
    case "users":
      return <FiUsers className="w-7 h-7 text-orange-600 group-hover:text-white transition" />;
    case "clock":
      return <FiClock className="w-7 h-7 text-orange-600 group-hover:text-white transition" />;
    case "award":
    default:
      return <FiAward className="w-7 h-7 text-orange-600 group-hover:text-white transition" />;
  }
}

export default function About() {
  const [aboutData, setAboutData] = useState<AboutData>(DEFAULT_ABOUT_DATA);

  useEffect(() => {
    applyPageSEO({
      title: "About Kalashree Homz — Home Linens & Living Essentials",
      description:
        "Learn about Kalashree Homz mission, quality bedsheets, bath linens, cushion covers, and home essentials crafted for families across India.",
      canonicalPath: "/about",
    });
  }, []);

  useEffect(() => {
    let active = true;

    const loadDynamicAbout = async () => {
      try {
        const apiBase = (BASE_URL || "http://localhost:5000").replace(/\/$/, "");
        const endpoint = apiBase.endsWith("/api")
          ? `${apiBase}/about?_t=${Date.now()}`
          : `${apiBase}/api/about?_t=${Date.now()}`;

        const response = await fetch(endpoint, { method: "GET" });
        if (!response.ok || !active) return;

        const json = await response.json().catch(() => null);
        const payload = json?.about ?? json?.data?.about ?? json?.data ?? json;
        if (!payload || typeof payload !== "object") return;

        setAboutData((prev) => ({
          ...prev,
          badgeText: payload.badgeText || prev.badgeText,
          brandTitle: payload.brandTitle || prev.brandTitle,
          brandHighlight: payload.brandHighlight || prev.brandHighlight,
          brandTagline: payload.brandTagline || prev.brandTagline,
          heroImage:
            typeof payload.heroImage === "string" && payload.heroImage.trim()
              ? resolveAboutImageUrl(payload.heroImage)
              : prev.heroImage,
          heroBadgeNumber: payload.heroBadgeNumber || prev.heroBadgeNumber,
          heroBadgeLabel: payload.heroBadgeLabel || prev.heroBadgeLabel,
          descriptionPrimary: payload.descriptionPrimary || prev.descriptionPrimary,
          descriptionSecondary: payload.descriptionSecondary || prev.descriptionSecondary,
          missionTitle: payload.missionTitle || prev.missionTitle,
          missionText: payload.missionText || prev.missionText,
          visionTitle: payload.visionTitle || prev.visionTitle,
          visionText: payload.visionText || prev.visionText,
          ctaTitle: payload.ctaTitle || prev.ctaTitle,
          ctaSubtitle: payload.ctaSubtitle || prev.ctaSubtitle,
          features:
            Array.isArray(payload.features) && payload.features.length > 0
              ? payload.features
              : prev.features,
          stats:
            Array.isArray(payload.stats) && payload.stats.length > 0
              ? payload.stats
              : prev.stats,
          pillars:
            Array.isArray(payload.pillars) && payload.pillars.length > 0
              ? payload.pillars
              : prev.pillars,
          testimonials:
            Array.isArray(payload.testimonials) && payload.testimonials.length > 0
              ? payload.testimonials
              : prev.testimonials,
        }));
      } catch {
        // Use DEFAULT_ABOUT_DATA when endpoint is unavailable or restricted
      }
    };

    loadDynamicAbout();
    return () => {
      active = false;
    };
  }, []);

  const displayedImage = resolveAboutImageUrl(aboutData.heroImage);

  return (
    <div className="min-h-screen bg-[#FFFBF5]">
      <div className="h-16 md:h-20 lg:h-24" />

      <section className="bg-white border-b border-stone-100">
        <div className="container mx-auto px-4 max-w-7xl py-12 md:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 relative group">
              <div className="absolute -inset-3 bg-gradient-to-r from-orange-400/20 to-amber-500/20 rounded-3xl blur-xl opacity-70 group-hover:opacity-100 transition duration-500" />
              <div className="relative rounded-3xl overflow-hidden shadow-xl bg-stone-100 border border-stone-200/70">
                <img
                  src={displayedImage}
                  alt={aboutData.brandTitle}
                  loading="lazy"
                  onError={(e) => {
                    const imgEl = e.currentTarget as HTMLImageElement;
                    imgEl.onerror = null;
                    imgEl.src = aboutImg;
                  }}
                  className="w-full h-auto max-h-[520px] object-cover transform group-hover:scale-105 transition duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5">
                  <div className="bg-white/95 backdrop-blur-sm rounded-2xl p-4 shadow-md flex items-center justify-between">
                    <div>
                      <p className="text-orange-600 font-extrabold text-2xl md:text-3xl leading-none">
                        {aboutData.heroBadgeNumber}
                      </p>
                      <p className="text-stone-700 font-bold text-xs sm:text-sm mt-1">
                        {aboutData.heroBadgeLabel}
                      </p>
                    </div>
                    <span className="text-xs font-extrabold uppercase tracking-wider text-orange-700 bg-orange-100 px-3 py-1 rounded-full">
                      {aboutData.brandTitle}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="mb-3">
                <span className="bg-orange-100 text-orange-700 text-xs font-extrabold uppercase tracking-wider px-4 py-1.5 rounded-full">
                  {aboutData.badgeText}
                </span>
              </div>

              <h1 className="text-4xl md:text-5xl font-extrabold text-stone-900 mb-4 leading-tight">
                {aboutData.brandTitle}{" "}
                <span className="text-orange-500 block">{aboutData.brandHighlight}</span>
                <span className="text-2xl md:text-3xl font-bold text-stone-700 block mt-1">
                  {aboutData.brandTagline}
                </span>
              </h1>

              <p className="text-stone-600 text-base sm:text-lg mb-4 leading-relaxed">
                {aboutData.descriptionPrimary}
              </p>

              <p className="text-stone-500 text-sm sm:text-base mb-8 leading-relaxed">
                {aboutData.descriptionSecondary}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                {aboutData.features.map((feat) => (
                  <div
                    key={feat.id}
                    className="flex items-center gap-3 bg-stone-50/80 border border-stone-200/70 rounded-2xl p-3"
                  >
                    <div
                      className={`w-10 h-10 ${renderFeatureBadgeBg(
                        feat.iconKey
                      )} rounded-xl flex items-center justify-center flex-shrink-0`}
                    >
                      {renderFeatureIcon(feat.iconKey)}
                    </div>
                    <div>
                      <p className="font-bold text-stone-900 text-sm">{feat.title}</p>
                      <p className="text-xs text-stone-500">{feat.subtitle}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-4">
                <Link
                  to="/products"
                  className="px-6 py-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-xl font-bold text-sm hover:from-orange-600 hover:to-orange-700 transition shadow-md"
                >
                  Explore Products
                </Link>
                <Link
                  to="/contact"
                  className="px-6 py-3 border-2 border-orange-500 text-orange-600 rounded-xl font-bold text-sm hover:bg-orange-50 transition"
                >
                  Contact Us
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-gradient-to-r from-orange-500 to-orange-600 py-12">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {aboutData.stats.map((stat) => (
              <div key={stat.id}>
                <p className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white">
                  {stat.value}
                </p>
                <p className="text-orange-100 font-semibold text-sm sm:text-base mt-2">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-stone-50 border border-stone-200/70 rounded-3xl p-8 shadow-sm hover:shadow-md transition">
              <div className="w-14 h-14 bg-orange-100 rounded-2xl flex items-center justify-center mb-4">
                <svg
                  className="w-7 h-7 text-orange-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 10V3L4 14h7v7l9-11h-7z"
                  />
                </svg>
              </div>
              <h2 className="text-2xl font-extrabold text-stone-900 mb-3">
                {aboutData.missionTitle}
              </h2>
              <p className="text-stone-600 leading-relaxed">{aboutData.missionText}</p>
            </div>

            <div className="bg-stone-50 border border-stone-200/70 rounded-3xl p-8 shadow-sm hover:shadow-md transition">
              <div className="w-14 h-14 bg-orange-100 rounded-2xl flex items-center justify-center mb-4">
                <svg
                  className="w-7 h-7 text-orange-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                  />
                </svg>
              </div>
              <h2 className="text-2xl font-extrabold text-stone-900 mb-3">
                {aboutData.visionTitle}
              </h2>
              <p className="text-stone-600 leading-relaxed">{aboutData.visionText}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#FFFBF5] py-16">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-extrabold text-stone-900 mb-3">
              Why Choose <span className="text-orange-500">{aboutData.brandTitle}</span>
            </h2>
            <p className="text-stone-600 max-w-2xl mx-auto text-sm sm:text-base">
              Thoughtful materials, practical comfort, and dependable service for everyday homes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {aboutData.pillars.map((pillar) => (
              <div
                key={pillar.id}
                className="bg-white border border-stone-200/80 rounded-3xl p-6 text-center shadow-sm hover:shadow-md transition group"
              >
                <div className="w-16 h-16 bg-orange-100 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:bg-orange-500 transition">
                  {renderPillarIcon(pillar.iconKey)}
                </div>
                <h3 className="text-xl font-bold text-stone-900 mb-2">{pillar.title}</h3>
                <p className="text-stone-600 text-sm leading-relaxed">{pillar.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-extrabold text-stone-900 mb-3">
              What Our <span className="text-orange-500">Customers Say</span>
            </h2>
            <p className="text-stone-600 max-w-2xl mx-auto text-sm sm:text-base">
              Feedback from families across India using {aboutData.brandTitle} products in their homes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {aboutData.testimonials.map((item) => {
              const initials = item.name
                .split(" ")
                .map((part) => part[0])
                .join("")
                .slice(0, 2)
                .toUpperCase();

              return (
                <div
                  key={item.id}
                  className="bg-stone-50 border border-stone-200/70 rounded-3xl p-6 shadow-sm"
                >
                  <div className="flex gap-1 mb-4">
                    {[...Array(Math.max(1, Math.min(5, item.rating || 5)))].map((_, i) => (
                      <FiStar key={i} className="w-4 h-4 text-amber-400 fill-current" />
                    ))}
                  </div>
                  <p className="text-stone-600 text-sm mb-4 leading-relaxed">
                    &ldquo;{item.comment}&rdquo;
                  </p>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                      <span className="text-orange-600 font-bold text-xs">{initials}</span>
                    </div>
                    <div>
                      <p className="font-bold text-stone-900 text-sm">{item.name}</p>
                      <p className="text-xs text-stone-500">{item.role}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-gradient-to-r from-orange-500 to-orange-600 py-16">
        <div className="container mx-auto px-4 max-w-7xl text-center">
          <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-3">
            {aboutData.ctaTitle}
          </h2>
          <p className="text-orange-100 text-base sm:text-lg mb-8 max-w-2xl mx-auto">
            {aboutData.ctaSubtitle}
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link
              to="/products"
              className="px-8 py-3 bg-white text-orange-600 rounded-xl font-bold text-sm hover:bg-stone-100 transition shadow-md"
            >
              Browse Products
            </Link>
            <Link
              to="/contact"
              className="px-8 py-3 border-2 border-white text-white rounded-xl font-bold text-sm hover:bg-white/10 transition"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
