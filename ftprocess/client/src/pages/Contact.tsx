import React, { useState, useEffect } from "react";
import {
  FiMapPin,
  FiPhone,
  FiMail,
  FiClock,
  FiSend,
  FiMessageSquare,
  FiFacebook,
  FiTwitter,
  FiLinkedin,
  FiInstagram,
  FiCheckCircle,
} from "react-icons/fi";
import toast from "react-hot-toast";
import { BASE_URL } from "../api/apiClient";
import { applyPageSEO } from "../utils/seo";

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

interface ContactConfigData {
  brandName: string;
  heroTitle: string;
  heroSubtitle: string;
  address: string;
  phone: string;
  phoneHours: string;
  emailPrimary: string;
  emailSupport: string;
  businessHours: string[];
  mapEmbedUrl: string;
  socialLinks: {
    facebook: string;
    twitter: string;
    linkedin: string;
    instagram: string;
  };
  faqs: FaqItem[];
  ctaTitle: string;
  ctaSubtitle: string;
}

const CONTACT_CACHE_KEY = "kh_contact_config_v1";

const DEFAULT_CONTACT_CONFIG: ContactConfigData = {
  brandName: "Kalashree Homz",
  heroTitle: "Contact Us",
  heroSubtitle:
    "Have questions about bedsheets, bath linens, bulk orders, or custom home setups? We are here to help.",
  address:
    "Plot No. 47, Knowledge Park 5, Near Ecotech III, Greater Noida, 201306, Uttar Pradesh",
  phone: "+91 9312315676",
  phoneHours: "Mon - Sat, 9:00 AM - 7:00 PM",
  emailPrimary: "care@kalashreehomz.co",
  emailSupport: "support@kalashreehomz.co",
  businessHours: [
    "Monday - Friday: 9:00 AM - 8:00 PM",
    "Saturday: 10:00 AM - 6:00 PM",
    "Sunday: Closed",
  ],
  mapEmbedUrl:
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3503.9818!2d77.5215!3d28.5747!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390ceaf2c1b0a1c7%3A0x5d8424b4b65c5d87!2sKnowledge%20Park%20V%2C%20Greater%20Noida%2C%20Uttar%20Pradesh!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin",
  socialLinks: {
    facebook: "https://facebook.com",
    twitter: "https://twitter.com",
    linkedin: "https://linkedin.com",
    instagram: "https://instagram.com",
  },
  faqs: [
    {
      id: "faq-1",
      question: "What is your response time?",
      answer:
        "We typically respond to all inquiries within 24 hours on business days.",
    },
    {
      id: "faq-2",
      question: "How can I track or check my order?",
      answer:
        "You can check your order status anytime in the My Orders section or reach out with your order ID.",
    },
    {
      id: "faq-3",
      question: "Do you offer bulk or festive gifting pricing?",
      answer:
        "Yes, special pricing is available for bulk and festive gifting orders. Select Bulk / Wholesale Inquiry in the form.",
    },
    {
      id: "faq-4",
      question: "Where do you deliver?",
      answer:
        "We deliver across major cities and pin codes throughout India with safe packaging.",
    },
  ],
  ctaTitle: "Need Quick Assistance?",
  ctaSubtitle:
    "Reach out directly by phone or email for order help, fabric guidance, or wholesale queries.",
};

function getApiUrl(path: string): string {
  const base = (BASE_URL || "http://localhost:5000").replace(/\/$/, "");
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return base.endsWith("/api") ? `${base}${cleanPath}` : `${base}/api${cleanPath}`;
}

function normalizeHours(raw: unknown, fallback: string[]): string[] {
  if (Array.isArray(raw)) {
    const cleaned = raw.map((item) => String(item || "").trim()).filter(Boolean);
    return cleaned.length > 0 ? cleaned : fallback;
  }
  if (typeof raw === "string" && raw.trim()) {
    const split = raw
      .split(/\r?\n|,/)
      .map((item) => item.trim())
      .filter(Boolean);
    return split.length > 0 ? split : fallback;
  }
  return fallback;
}

function readCachedContactConfig(): ContactConfigData {
  try {
    const raw = sessionStorage.getItem(CONTACT_CACHE_KEY);
    if (!raw) return DEFAULT_CONTACT_CONFIG;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return DEFAULT_CONTACT_CONFIG;
    return {
      ...DEFAULT_CONTACT_CONFIG,
      ...parsed,
      businessHours: normalizeHours(parsed.businessHours, DEFAULT_CONTACT_CONFIG.businessHours),
      socialLinks: {
        ...DEFAULT_CONTACT_CONFIG.socialLinks,
        ...(parsed.socialLinks || {}),
      },
      faqs:
        Array.isArray(parsed.faqs) && parsed.faqs.length > 0
          ? parsed.faqs
          : DEFAULT_CONTACT_CONFIG.faqs,
    };
  } catch {
    return DEFAULT_CONTACT_CONFIG;
  }
}

export default function Contact() {
  const [config, setConfig] = useState<ContactConfigData>(readCachedContactConfig);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState(false);

  useEffect(() => {
    applyPageSEO({
      title: `Contact ${config.brandName} — Order Support & Bulk Inquiries`,
      description:
        config.heroSubtitle ||
        `Get in touch with ${config.brandName} for bedsheets, bath linens, order support, and wholesale inquiries.`,
      canonicalPath: "/contact",
    });
  }, [config.brandName, config.heroSubtitle]);

  useEffect(() => {
    let active = true;

    const loadContactConfig = async () => {
      try {
        const urls = [getApiUrl("/contact/config"), getApiUrl("/contact-config")];

        let payload: any = null;
        for (const url of urls) {
          const res = await fetch(url).catch(() => null);
          if (res && res.ok) {
            const json = await res.json().catch(() => null);
            const candidate = json?.config ?? json?.contact ?? json?.data ?? json;
            if (candidate && typeof candidate === "object") {
              payload = candidate;
              break;
            }
          }
        }

        if (!active || !payload) return;

        setConfig((prev) => {
          const next: ContactConfigData = {
            ...prev,
            brandName:
              typeof payload.brandName === "string" && payload.brandName.trim()
                ? payload.brandName
                : prev.brandName,
            heroTitle:
              typeof payload.heroTitle === "string" && payload.heroTitle.trim()
                ? payload.heroTitle
                : prev.heroTitle,
            heroSubtitle:
              typeof payload.heroSubtitle === "string" && payload.heroSubtitle.trim()
                ? payload.heroSubtitle
                : prev.heroSubtitle,
            address:
              typeof payload.address === "string" && payload.address.trim()
                ? payload.address
                : prev.address,
            phone:
              typeof payload.phone === "string" && payload.phone.trim()
                ? payload.phone
                : prev.phone,
            phoneHours:
              typeof payload.phoneHours === "string"
                ? payload.phoneHours
                : prev.phoneHours,
            emailPrimary:
              typeof payload.emailPrimary === "string" && payload.emailPrimary.trim()
                ? payload.emailPrimary
                : prev.emailPrimary,
            emailSupport:
              typeof payload.emailSupport === "string"
                ? payload.emailSupport
                : prev.emailSupport,
            businessHours: normalizeHours(payload.businessHours, prev.businessHours),
            mapEmbedUrl:
              typeof payload.mapEmbedUrl === "string"
                ? payload.mapEmbedUrl
                : prev.mapEmbedUrl,
            socialLinks: {
              facebook:
                typeof payload.socialLinks?.facebook === "string"
                  ? payload.socialLinks.facebook
                  : prev.socialLinks.facebook,
              twitter:
                typeof payload.socialLinks?.twitter === "string"
                  ? payload.socialLinks.twitter
                  : prev.socialLinks.twitter,
              linkedin:
                typeof payload.socialLinks?.linkedin === "string"
                  ? payload.socialLinks.linkedin
                  : prev.socialLinks.linkedin,
              instagram:
                typeof payload.socialLinks?.instagram === "string"
                  ? payload.socialLinks.instagram
                  : prev.socialLinks.instagram,
            },
            faqs:
              Array.isArray(payload.faqs) && payload.faqs.length > 0
                ? payload.faqs
                : prev.faqs,
            ctaTitle:
              typeof payload.ctaTitle === "string" && payload.ctaTitle.trim()
                ? payload.ctaTitle
                : prev.ctaTitle,
            ctaSubtitle:
              typeof payload.ctaSubtitle === "string" && payload.ctaSubtitle.trim()
                ? payload.ctaSubtitle
                : prev.ctaSubtitle,
          };

          try {
            sessionStorage.setItem(CONTACT_CACHE_KEY, JSON.stringify(next));
          } catch {
            // Ignore storage error
          }

          return next;
        });
      } catch {
        // Keep cached or DEFAULT_CONTACT_CONFIG on network failure
      }
    };

    loadContactConfig();
    return () => {
      active = false;
    };
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmittedNotice(false);

    try {
      const res = await fetch(getApiUrl("/contact"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        throw new Error("Request failed");
      }

      toast.success("Message sent successfully! We will get back to you soon.");
      setSubmittedNotice(true);
      setFormData({
        name: "",
        email: "",
        phone: "",
        subject: "",
        message: "",
      });
    } catch {
      toast.error("Could not send message. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const cleanTelHref = `tel:${config.phone.replace(/[^+\d]/g, "")}`;

  return (
    <div className="min-h-screen bg-[#FFFBF5]">
      <div className="h-16 md:h-20 lg:h-24" />

      <section className="bg-gradient-to-r from-stone-900 via-stone-800 to-orange-950 text-white py-12 md:py-14">
        <div className="container mx-auto px-4 max-w-7xl text-center">
          <span className="inline-block bg-orange-500/20 border border-orange-400/30 text-orange-300 text-xs font-extrabold uppercase tracking-wider px-4 py-1 rounded-full mb-3">
            {config.brandName}
          </span>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-3">
            {config.heroTitle}
          </h1>
          <p className="text-stone-300 text-base sm:text-lg max-w-2xl mx-auto">
            {config.heroSubtitle}
          </p>
        </div>
      </section>

      <div className="container mx-auto px-4 max-w-7xl py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-stone-200/80 rounded-3xl shadow-xs p-6 sm:p-7">
              <h2 className="text-2xl font-extrabold text-stone-900 mb-2">Get in Touch</h2>
              <p className="text-stone-500 text-sm mb-6">
                Connect with {config.brandName} using any of the details below.
              </p>

              <div className="space-y-5">
                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 bg-orange-100 rounded-2xl flex items-center justify-center flex-shrink-0">
                    <FiMapPin className="w-5 h-5 text-orange-600" />
                  </div>
                  <div>
                    <h3 className="font-bold text-stone-900 text-sm mb-0.5">Address</h3>
                    <p className="text-stone-600 text-sm leading-relaxed">{config.address}</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 bg-orange-100 rounded-2xl flex items-center justify-center flex-shrink-0">
                    <FiPhone className="w-5 h-5 text-orange-600" />
                  </div>
                  <div>
                    <h3 className="font-bold text-stone-900 text-sm mb-0.5">Phone</h3>
                    <p className="text-stone-700 font-semibold text-sm">{config.phone}</p>
                    {config.phoneHours && (
                      <p className="text-stone-500 text-xs mt-0.5">{config.phoneHours}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 bg-orange-100 rounded-2xl flex items-center justify-center flex-shrink-0">
                    <FiMail className="w-5 h-5 text-orange-600" />
                  </div>
                  <div>
                    <h3 className="font-bold text-stone-900 text-sm mb-0.5">Email</h3>
                    <p className="text-stone-600 text-sm whitespace-nowrap">{config.emailPrimary}</p>
                    {config.emailSupport && config.emailSupport !== config.emailPrimary && (
                      <p className="text-stone-600 text-sm whitespace-nowrap">
                        {config.emailSupport}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 bg-orange-100 rounded-2xl flex items-center justify-center flex-shrink-0">
                    <FiClock className="w-5 h-5 text-orange-600" />
                  </div>
                  <div>
                    <h3 className="font-bold text-stone-900 text-sm mb-0.5">Business Hours</h3>
                    <div className="text-stone-600 text-sm space-y-0.5">
                      {config.businessHours.map((line, index) => (
                        <p key={index}>{line}</p>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white border border-stone-200/80 rounded-3xl shadow-xs p-6">
              <h3 className="font-bold text-stone-900 text-sm mb-3">
                Follow {config.brandName}
              </h3>
              <div className="flex gap-3">
                {config.socialLinks.facebook && (
                  <a
                    href={config.socialLinks.facebook}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Facebook"
                    className="w-10 h-10 bg-stone-100 rounded-xl flex items-center justify-center hover:bg-orange-500 text-stone-700 hover:text-white transition"
                  >
                    <FiFacebook className="w-4 h-4" />
                  </a>
                )}
                {config.socialLinks.twitter && (
                  <a
                    href={config.socialLinks.twitter}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Twitter"
                    className="w-10 h-10 bg-stone-100 rounded-xl flex items-center justify-center hover:bg-orange-500 text-stone-700 hover:text-white transition"
                  >
                    <FiTwitter className="w-4 h-4" />
                  </a>
                )}
                {config.socialLinks.linkedin && (
                  <a
                    href={config.socialLinks.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="LinkedIn"
                    className="w-10 h-10 bg-stone-100 rounded-xl flex items-center justify-center hover:bg-orange-500 text-stone-700 hover:text-white transition"
                  >
                    <FiLinkedin className="w-4 h-4" />
                  </a>
                )}
                {config.socialLinks.instagram && (
                  <a
                    href={config.socialLinks.instagram}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Instagram"
                    className="w-10 h-10 bg-stone-100 rounded-xl flex items-center justify-center hover:bg-orange-500 text-stone-700 hover:text-white transition"
                  >
                    <FiInstagram className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="bg-white border border-stone-200/80 rounded-3xl shadow-xs p-6 sm:p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-11 h-11 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center">
                  <FiMessageSquare className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-2xl font-extrabold text-stone-900">Send Us a Message</h2>
                  <p className="text-xs text-stone-500">
                    Fill out the form and our team will reply promptly.
                  </p>
                </div>
              </div>

              {submittedNotice && (
                <div className="mb-6 flex items-center gap-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-2xl text-sm font-semibold">
                  <FiCheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                  <span>Thank you! Your inquiry has been recorded.</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-stone-700 mb-2">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      required
                      value={formData.name}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition"
                      placeholder="Enter your full name"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-stone-700 mb-2">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      name="email"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition"
                      placeholder="Enter your email address"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-stone-700 mb-2">
                      Phone / WhatsApp
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition"
                      placeholder="+91 98765 43210"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-stone-700 mb-2">
                      Subject *
                    </label>
                    <select
                      name="subject"
                      required
                      value={formData.subject}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition bg-white"
                    >
                      <option value="">Select Subject</option>
                      <option value="General Inquiry">General Inquiry</option>
                      <option value="Product Inquiry">Product &amp; Sizing Inquiry</option>
                      <option value="Order Support">Order &amp; Delivery Support</option>
                      <option value="Bulk / Wholesale">Bulk / Wholesale Inquiry</option>
                      <option value="Feedback">Feedback</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-stone-700 mb-2">
                    Message *
                  </label>
                  <textarea
                    name="message"
                    required
                    rows={5}
                    value={formData.message}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition resize-none"
                    placeholder="Write your question or order details..."
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`w-full py-3.5 rounded-xl font-bold text-sm text-white transition-all flex items-center justify-center gap-2 ${
                    isSubmitting
                      ? "bg-stone-400 cursor-not-allowed"
                      : "bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 shadow-md"
                  }`}
                >
                  <FiSend className="w-4 h-4" />
                  {isSubmitting ? "Sending Message..." : "Send Message"}
                </button>
              </form>
            </div>
          </div>
        </div>

        {config.mapEmbedUrl && (
          <section className="mt-12">
            <div className="bg-white border border-stone-200/80 rounded-3xl shadow-xs overflow-hidden">
              <div className="p-6 border-b border-stone-100">
                <h2 className="text-xl font-extrabold text-stone-900">
                  Visit {config.brandName}
                </h2>
                <p className="text-stone-500 text-sm mt-1">{config.address}</p>
              </div>
              <div className="h-80 md:h-96 w-full">
                <iframe
                  src={config.mapEmbedUrl}
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title={`${config.brandName} Location`}
                />
              </div>
            </div>
          </section>
        )}

        <section className="mt-12">
          <div className="text-center mb-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-stone-900 mb-2">
              Frequently Asked Questions
            </h2>
            <p className="text-stone-500 text-sm">
              Quick answers about {config.brandName} orders and support
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {config.faqs.map((faq) => (
              <div
                key={faq.id}
                className="bg-white border border-stone-200/80 rounded-2xl p-6 shadow-xs"
              >
                <h3 className="font-bold text-stone-900 mb-2">{faq.question}</h3>
                <p className="text-stone-600 text-sm leading-relaxed">{faq.answer}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-12 bg-gradient-to-r from-orange-500 to-orange-600 rounded-3xl p-8 text-center text-white shadow-md">
          <h3 className="text-2xl font-extrabold mb-2">{config.ctaTitle}</h3>
          <p className="text-orange-100 text-sm sm:text-base mb-6 max-w-2xl mx-auto">
            {config.ctaSubtitle}
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <a
              href={cleanTelHref}
              className="inline-flex items-center gap-2 px-6 py-3 bg-white text-orange-600 rounded-xl font-bold text-sm hover:bg-stone-100 transition shadow-xs"
            >
              <FiPhone className="w-4 h-4" />
              Call {config.phone}
            </a>
            <a
              href={`mailto:${config.emailSupport || config.emailPrimary}`}
              className="inline-flex items-center gap-2 px-6 py-3 border-2 border-white text-white rounded-xl font-bold text-sm hover:bg-white/10 transition"
            >
              <FiMail className="w-4 h-4" />
              Email Us
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}