import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import defaultLogo from '../assets/FINAL LOGO FOR BRAND REGISTER-Picsart-BackgroundRemover.png';
import apiClient, { BASE_URL } from '../api/apiClient';

interface FooterLinkItem {
  label: string;
  url: string;
  external?: boolean;
}

interface SocialLinksConfig {
  facebook?: string;
  instagram?: string;
  youtube?: string;
  whatsapp?: string;
}

interface FooterConfig {
  brandName: string;
  logoUrl: string;
  description: string;
  socialLinks: SocialLinksConfig;
  quickLinksTitle: string;
  quickLinks: FooterLinkItem[];
  collectionsTitle: string;
  collections: FooterLinkItem[];
  contactTitle: string;
  address: string;
  phone: string;
  email: string;
  hours: string;
  newsletterTitle: string;
  newsletterSubtitle: string;
  newsletterPlaceholder: string;
  newsletterButtonText: string;
  copyrightText: string;
  bottomLinks: FooterLinkItem[];
}

interface FooterProps {
  year?: number;
}

const FOOTER_CACHE_KEY = 'kh_footer_config_v2';

const DEFAULT_FOOTER_CONFIG: FooterConfig = {
  brandName: 'Kalashree Homz',
  logoUrl: defaultLogo,
  description:
    'Kalashree Homz – your trusted destination for premium towels, luxury bedsheets, and home linens with the best designs. We bring you comfort, style, and quality for every room.',
  socialLinks: {
    facebook: 'https://www.facebook.com/Kalashreehomzofficial/',
    instagram: 'https://www.instagram.com/kalashreehomz54/',
    youtube: 'https://www.youtube.com/@KalashreeHomz-g1z',
    whatsapp: 'https://wa.me/919818916932',
  },
  quickLinksTitle: 'Quick Links',
  quickLinks: [
    { label: 'About Us', url: '/about' },
    { label: 'Products', url: '/products' },
    { label: 'Categories', url: '/category/all' },
    { label: 'Contact', url: '/contact' },
    { label: 'Privacy Policy', url: '/policy/privacy-policy' },
    { label: 'Terms & Conditions', url: '/policy/terms-and-conditions' },
    { label: 'Return & Refund Policies', url: '/policy/return-refund-policies' },
    { label: 'Shipping & Delivery', url: '/policy/shipping-delivery' },
  ],
  collectionsTitle: 'Our Collections',
  collections: [
    { label: 'Luxury Bed Sheets', url: '/products' },
    { label: 'Premium Towels', url: '/products' },
    { label: 'Bath Mats & Rugs', url: '/products' },
    { label: 'Duvet Covers', url: '/products' },
    { label: 'Pillow Covers', url: '/products' },
    { label: 'Kitchen Towels', url: '/products' },
    { label: 'Kids Bedding', url: '/products' },
    { label: 'Curtains & Drapes', url: '/products' },
  ],
  contactTitle: 'Contact Info',
  address:
    'Lower Ground Floor, E-6/2, Shop No. 4, Ratiya Marg,\nSangam Vihar, South Delhi, Delhi – 110062',
  phone: '+91 9818916932',
  email: 'kalashree.shrikrishnasales@gmail.com',
  hours: 'Wed-Mon: 10:00 AM – 8:00 PM',
  newsletterTitle: 'Subscribe to Newsletter',
  newsletterSubtitle: 'Get the latest updates on new collections and exclusive offers.',
  newsletterPlaceholder: 'Enter your email',
  newsletterButtonText: 'Subscribe',
  copyrightText: 'Kalashree Homz. All rights reserved.',
  bottomLinks: [
    { label: 'Privacy Policy', url: '/policy/privacy-policy' },
    { label: 'Terms & Conditions', url: '/policy/terms-and-conditions' },
    { label: 'Return & Refund Policies', url: '/policy/return-refund-policies' },
    { label: 'Shipping & Delivery', url: '/policy/shipping-delivery' },
  ],
};

const pickSocialUrl = (incoming?: string, fallback?: string): string | undefined => {
  const clean = (incoming || '').trim();
  if (!clean || clean === '#') return fallback;
  return clean;
};

const resolveMediaUrl = (url?: string): string => {
  const raw = (url || '').trim();
  if (!raw) return defaultLogo;
  if (
    raw.startsWith('http://') ||
    raw.startsWith('https://') ||
    raw.startsWith('data:') ||
    raw.startsWith('/assets')
  ) {
    return encodeURI(raw);
  }
  const cleanBase = (BASE_URL || '').replace(/\/$/, '');
  const cleanPath = raw.startsWith('/') ? raw : `/${raw}`;
  return encodeURI(`${cleanBase}${cleanPath}`);
};

const normalizePolicyRoute = (item: FooterLinkItem): FooterLinkItem => {
  const url = (item.url || '').trim();
  if (url === '/privacy' || url === '/privacy-policy') {
    return { ...item, url: '/policy/privacy-policy' };
  }
  if (url === '/terms' || url === '/terms-and-conditions') {
    return { ...item, url: '/policy/terms-and-conditions' };
  }
  if (url === '/return-refund' || url === '/policy/return-refund-policy') {
    return { ...item, url: '/policy/return-refund-policies' };
  }
  if (url === '/shipping' || url === '/shipping-delivery') {
    return { ...item, url: '/policy/shipping-delivery' };
  }
  return item;
};

const normalizeFooterResponse = (raw: any): FooterConfig => {
  const src = raw?.footer || raw?.data?.footer || raw?.data || raw || {};
  const adminLogo = (src.logoUrl ?? src.logo_url ?? src.logo ?? '').toString().trim();
  const incomingSocial = src.socialLinks || src.social_links || {};

  return {
    brandName: src.brandName || src.brand_name || DEFAULT_FOOTER_CONFIG.brandName,
    logoUrl: adminLogo || DEFAULT_FOOTER_CONFIG.logoUrl,
    description: src.description || src.aboutText || DEFAULT_FOOTER_CONFIG.description,
    socialLinks: {
      facebook: pickSocialUrl(incomingSocial.facebook, DEFAULT_FOOTER_CONFIG.socialLinks.facebook),
      instagram: pickSocialUrl(incomingSocial.instagram, DEFAULT_FOOTER_CONFIG.socialLinks.instagram),
      youtube: pickSocialUrl(incomingSocial.youtube, DEFAULT_FOOTER_CONFIG.socialLinks.youtube),
      whatsapp: pickSocialUrl(incomingSocial.whatsapp, DEFAULT_FOOTER_CONFIG.socialLinks.whatsapp),
    },
    quickLinksTitle:
      src.quickLinksTitle || src.quick_links_title || DEFAULT_FOOTER_CONFIG.quickLinksTitle,
    quickLinks:
      Array.isArray(src.quickLinks || src.quick_links) &&
      (src.quickLinks || src.quick_links).length > 0
        ? (src.quickLinks || src.quick_links).map(normalizePolicyRoute)
        : DEFAULT_FOOTER_CONFIG.quickLinks,
    collectionsTitle:
      src.collectionsTitle || src.collections_title || DEFAULT_FOOTER_CONFIG.collectionsTitle,
    collections:
      Array.isArray(src.collections) && src.collections.length > 0
        ? src.collections
        : Array.isArray(src.categories) && src.categories.length > 0
          ? src.categories.map((c: any) => ({
              label: c.name || c.label,
              url: c.slug ? `/category/${c.slug}` : c.url || '/products',
            }))
          : DEFAULT_FOOTER_CONFIG.collections,
    contactTitle: src.contactTitle || src.contact_title || DEFAULT_FOOTER_CONFIG.contactTitle,
    address: src.address || DEFAULT_FOOTER_CONFIG.address,
    phone: src.phone || DEFAULT_FOOTER_CONFIG.phone,
    email: src.email || DEFAULT_FOOTER_CONFIG.email,
    hours: src.hours || src.timing || DEFAULT_FOOTER_CONFIG.hours,
    newsletterTitle:
      src.newsletterTitle || src.newsletter_title || DEFAULT_FOOTER_CONFIG.newsletterTitle,
    newsletterSubtitle:
      src.newsletterSubtitle || src.newsletter_subtitle || DEFAULT_FOOTER_CONFIG.newsletterSubtitle,
    newsletterPlaceholder:
      src.newsletterPlaceholder ||
      src.newsletter_placeholder ||
      DEFAULT_FOOTER_CONFIG.newsletterPlaceholder,
    newsletterButtonText:
      src.newsletterButtonText ||
      src.newsletter_button_text ||
      DEFAULT_FOOTER_CONFIG.newsletterButtonText,
    copyrightText: src.copyrightText || src.copyright_text || DEFAULT_FOOTER_CONFIG.copyrightText,
    bottomLinks:
      Array.isArray(src.bottomLinks || src.bottom_links) &&
      (src.bottomLinks || src.bottom_links).length > 0
        ? (src.bottomLinks || src.bottom_links).map(normalizePolicyRoute)
        : DEFAULT_FOOTER_CONFIG.bottomLinks,
  };
};

const readCachedFooter = (): FooterConfig => {
  try {
    const raw = sessionStorage.getItem(FOOTER_CACHE_KEY);
    if (!raw) return DEFAULT_FOOTER_CONFIG;
    return normalizeFooterResponse(JSON.parse(raw));
  } catch {
    return DEFAULT_FOOTER_CONFIG;
  }
};

const renderFooterLink = (item: FooterLinkItem, className: string, withDot = false) => {
  const dot = withDot ? (
    <span className="w-1.5 h-1.5 bg-orange-500 rounded-full group-hover:scale-150 transition-transform duration-300"></span>
  ) : null;

  if (item.external || item.url.startsWith('http')) {
    return (
      <a href={item.url} target="_blank" rel="noopener noreferrer" className={className}>
        {dot}
        {item.label}
      </a>
    );
  }

  return (
    <Link to={item.url || '#'} className={className}>
      {dot}
      {item.label}
    </Link>
  );
};

const FtProcess: React.FC<FooterProps> = ({ year = new Date().getFullYear() }) => {
  const [config, setConfig] = useState<FooterConfig>(readCachedFooter);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [newsletterMsg, setNewsletterMsg] = useState('');

  useEffect(() => {
    let active = true;

    const fetchFooter = async () => {
      try {
        const res: any = await apiClient.get('/footer');
        if (!active || !res) return;
        const normalized = normalizeFooterResponse(res);
        setConfig(normalized);
        try {
          sessionStorage.setItem(FOOTER_CACHE_KEY, JSON.stringify(normalized));
        } catch {
          // Ignore storage error
        }
      } catch {
        // Keep cached or default config if backend is unreachable
      }
    };

    fetchFooter();

    const onFooterUpdated = () => fetchFooter();
    window.addEventListener('kh_footer_updated', onFooterUpdated);
    window.addEventListener('storage', onFooterUpdated);

    return () => {
      active = false;
      window.removeEventListener('kh_footer_updated', onFooterUpdated);
      window.removeEventListener('storage', onFooterUpdated);
    };
  }, []);

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newsletterEmail.trim();
    if (!trimmed) return;
    setNewsletterStatus('loading');
    setNewsletterMsg('');
    try {
      await apiClient.post('/newsletter/subscribe', { email: trimmed });
      setNewsletterStatus('success');
      setNewsletterMsg('Subscribed successfully.');
      setNewsletterEmail('');
    } catch {
      setNewsletterStatus('error');
      setNewsletterMsg('Could not subscribe right now.');
    }
  };

  const logoSrc = resolveMediaUrl(config.logoUrl);

  return (
    <footer className="relative overflow-hidden bg-white text-gray-700 border-t border-gray-200">
      <div className="absolute inset-0 bg-gradient-to-br from-white via-gray-50 to-gray-100"></div>
      <div className="absolute inset-0 bg-white/40"></div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Column 1: Brand Logo & Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Link to="/" className="flex items-center gap-3 group">
                <img
                  key={logoSrc}
                  src={logoSrc}
                  alt={`${config.brandName} logo`}
                  width={176}
                  height={176}
                  loading="lazy"
                  decoding="async"
                  className="h-32 md:h-44 w-auto object-contain transition-all duration-300 group-hover:scale-110 group-hover:rotate-1 animate-float"
                />
              </Link>
            </div>
            <p className="text-sm leading-relaxed text-gray-600 font-medium whitespace-pre-line">
              {config.description}
            </p>
            <div className="flex space-x-4">
              {config.socialLinks.facebook && (
                <a
                  href={config.socialLinks.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="text-gray-400 hover:text-orange-500 transition-all duration-300 hover:scale-125 hover:rotate-6"
                >
                  <span className="sr-only">Facebook</span>
                  <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.99h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
                  </svg>
                </a>
              )}
              {config.socialLinks.instagram && (
                <a
                  href={config.socialLinks.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="text-gray-400 hover:text-orange-500 transition-all duration-300 hover:scale-125 hover:-rotate-6"
                >
                  <span className="sr-only">Instagram</span>
                  <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                  </svg>
                </a>
              )}
              {config.socialLinks.youtube && (
                <a
                  href={config.socialLinks.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube"
                  className="text-gray-400 hover:text-orange-500 transition-all duration-300 hover:scale-125 hover:-rotate-12"
                >
                  <span className="sr-only">YouTube</span>
                  <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.376.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.376-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                  </svg>
                </a>
              )}
              {config.socialLinks.whatsapp && (
                <a
                  href={config.socialLinks.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp"
                  className="text-gray-400 hover:text-orange-500 transition-all duration-300 hover:scale-125 hover:rotate-12"
                >
                  <span className="sr-only">WhatsApp</span>
                  <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.006c.106.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.86s.274.072.376-.043c.101-.116.433-.506.549-.68.116-.173.231-.145.39-.087s1.011.477 1.184.564.289.13.332.202c.045.072.045.419-.1.824zm-3.423-14.416c-6.627 0-12 5.373-12 12s5.373 12 12 12 12-5.373 12-12-5.373-12-12-12zm.029 18.88c-1.161 0-2.305-.292-3.318-.844l-3.677.964.984-3.595c-.607-1.052-.927-2.246-.926-3.468.001-3.825 3.113-6.937 6.937-6.937 1.856.001 3.598.723 4.907 2.034 1.31 1.311 2.031 3.054 2.03 4.908-.001 3.825-3.113 6.938-6.937 6.938z" />
                  </svg>
                </a>
              )}
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h4 className="text-lg font-extrabold text-gray-800 mb-4 border-l-3 border-orange-500 pl-3">
              {config.quickLinksTitle}
            </h4>
            <ul className="space-y-2">
              {config.quickLinks.map((item, idx) => (
                <li key={`${item.label}-${idx}`}>
                  {renderFooterLink(
                    item,
                    'text-gray-600 hover:text-orange-600 transition-colors flex items-center gap-2 group font-medium',
                    true
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Our Collections */}
          <div>
            <h4 className="text-lg font-extrabold text-gray-800 mb-4 border-l-3 border-orange-500 pl-3">
              {config.collectionsTitle}
            </h4>
            <ul className="space-y-2">
              {config.collections.map((item, idx) => (
                <li key={`${item.label}-${idx}`}>
                  {renderFooterLink(
                    item,
                    'text-gray-600 hover:text-orange-600 transition-colors text-sm font-medium',
                    false
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Contact Info */}
          <div className="min-w-0">
            <h4 className="text-lg font-extrabold text-gray-800 mb-4 border-l-3 border-orange-500 pl-3">
              {config.contactTitle}
            </h4>
            <ul className="space-y-3">
              {config.address && (
                <li className="flex items-start space-x-3">
                  <svg className="h-5 w-5 mt-0.5 flex-shrink-0 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span className="text-sm text-gray-600 font-medium whitespace-pre-line">
                    {config.address}
                  </span>
                </li>
              )}
              {config.phone && (
                <li className="flex items-center space-x-3">
                  <svg className="h-5 w-5 flex-shrink-0 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  <a href={`tel:${config.phone.replace(/[^+\d]/g, '')}`} className="text-gray-600 hover:text-orange-600 font-bold whitespace-nowrap">
                    {config.phone}
                  </a>
                </li>
              )}
              {config.email && (
                <li className="flex items-center space-x-2.5 min-w-0">
                  <svg className="h-5 w-5 flex-shrink-0 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  <a
                    href={`mailto:${config.email}`}
                    className="text-xs sm:text-sm text-gray-600 hover:text-orange-600 font-medium whitespace-nowrap"
                  >
                    {config.email}
                  </a>
                </li>
              )}
              {config.hours && (
                <li className="flex items-center space-x-3">
                  <svg className="h-5 w-5 flex-shrink-0 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="text-gray-600 font-medium">{config.hours}</span>
                </li>
              )}
            </ul>
          </div>
        </div>

        {/* Newsletter Section */}
        <div className="border-t border-gray-200 mt-8 pt-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
            <div>
              <h4 className="text-lg font-extrabold text-gray-800 mb-2">{config.newsletterTitle}</h4>
              <p className="text-sm text-gray-600 font-medium">{config.newsletterSubtitle}</p>
            </div>
            <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-3">
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder={config.newsletterPlaceholder}
                className="flex-1 px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:border-orange-400 text-gray-800 placeholder-gray-400 focus:ring-1 focus:ring-orange-400 font-medium"
              />
              <button
                type="submit"
                disabled={newsletterStatus === 'loading'}
                className="px-6 py-2 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 disabled:opacity-60 text-white font-bold rounded-lg transition-all duration-200 hover:scale-105 shadow-lg shadow-orange-500/20"
              >
                {newsletterStatus === 'loading' ? 'Saving...' : config.newsletterButtonText}
              </button>
            </form>
          </div>
          {newsletterMsg && (
            <p
              className={`text-xs mt-2 font-semibold ${
                newsletterStatus === 'success' ? 'text-emerald-600' : 'text-rose-600'
              }`}
            >
              {newsletterMsg}
            </p>
          )}
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="relative z-10 border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0 gap-4">
            <p className="text-sm text-gray-500 font-semibold">
              &copy; {year} <span className="font-extrabold text-gray-800">{config.copyrightText}</span>
            </p>
            <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm">
              {config.bottomLinks.map((item, idx) => (
                <React.Fragment key={`${item.label}-${idx}`}>
                  {renderFooterLink(
                    item,
                    'text-gray-500 hover:text-orange-600 transition-colors font-medium',
                    false
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .border-l-3 {
          border-left-width: 3px;
        }
        @keyframes float {
          0% { transform: translateY(0px); }
          50% { transform: translateY(-8px); }
          100% { transform: translateY(0px); }
        }
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
      `}</style>
    </footer>
  );
};

export default FtProcess;
