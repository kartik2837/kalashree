import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import apiClient from '../api/apiClient';

import towelImg from '../assets/images/towel.jpeg';
import badsheetImg from '../assets/images/badsheet.jpeg';
import curtainImg from '../assets/images/curtain.jpeg';
import cushioncoverImg from '../assets/images/cushioncover.jpeg';
import doormatImg from '../assets/images/doormat.jpeg';
import fittedbedsheetImg from '../assets/images/fittedbedsheet.jpeg';
import flannelImg from '../assets/images/flannel.jpeg';
import sofacoverImg from '../assets/images/sofacover.jpeg';

export interface BannerCardItem {
  id: number;
  title: string;
  imageUrl: string;
  fallbackSlug: string;
  keywords: string[];
  link?: string;
}

interface BackendCategory {
  _id?: string;
  id?: string;
  name?: string;
  title?: string;
  slug?: string;
}

interface EightBannersGridProps {
  banners?: BannerCardItem[];
}

const DEFAULT_EIGHT_BANNERS: BannerCardItem[] = [
  {
    id: 1,
    title: 'Cotton Towel',
    imageUrl: towelImg,
    fallbackSlug: 'towels',
    keywords: ['towel', 'towels', 'bath towel', 'bath towels'],
  },
  {
    id: 2,
    title: 'Cotton Bedsheet',
    imageUrl: badsheetImg,
    fallbackSlug: 'bed-sheets',
    keywords: ['bedsheet', 'bedsheets', 'bed sheet', 'bed sheets', 'luxury bed sheets'],
  },
  {
    id: 3,
    title: 'Curtains',
    imageUrl: curtainImg,
    fallbackSlug: 'curtains',
    keywords: ['curtain', 'curtains', 'drapes', 'curtains drapes'],
  },
  {
    id: 4,
    title: 'Cushion Covers',
    imageUrl: cushioncoverImg,
    fallbackSlug: 'cushion-covers',
    keywords: ['cushion', 'cushions', 'cushion cover', 'cushion covers', 'pillow cover'],
  },
  {
    id: 5,
    title: 'Doormats',
    imageUrl: doormatImg,
    fallbackSlug: 'doormats',
    keywords: ['doormat', 'doormats', 'door mat', 'bath mat', 'bath mats', 'rugs'],
  },
  {
    id: 6,
    title: 'Fitted Bed Sheets',
    imageUrl: fittedbedsheetImg,
    fallbackSlug: 'fitted-bed-sheets',
    keywords: ['fitted', 'fitted bedsheet', 'fitted bed sheets', 'fitted sheet'],
  },
  {
    id: 7,
    title: 'Flannel',
    imageUrl: flannelImg,
    fallbackSlug: 'flannel',
    keywords: ['flannel', 'flannel sheets', 'winter sheet', 'duvet'],
  },
  {
    id: 8,
    title: 'Sofa Covers',
    imageUrl: sofacoverImg,
    fallbackSlug: 'sofa-covers',
    keywords: ['sofa', 'sofa cover', 'sofa covers', 'couch cover'],
  },
];

const normalizeText = (val: string) =>
  val
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const slugifyName = (val: string) =>
  val
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');

const EightBannersGrid: React.FC<EightBannersGridProps> = ({
  banners = DEFAULT_EIGHT_BANNERS,
}) => {
  const [dbCategories, setDbCategories] = useState<BackendCategory[]>([]);

  useEffect(() => {
    let active = true;

    const loadCategoriesAndProducts = async () => {
      try {
        const [catRes, prodRes]: any[] = await Promise.all([
          apiClient.get('/categories').catch(() => null),
          apiClient.get('/products').catch(() => null),
        ]);

        if (!active) return;

        const rawCats = Array.isArray(catRes?.categories)
          ? catRes.categories
          : Array.isArray(catRes?.data)
            ? catRes.data
            : Array.isArray(catRes)
              ? catRes
              : [];

        const rawProds = Array.isArray(prodRes?.products)
          ? prodRes.products
          : Array.isArray(prodRes?.data)
            ? prodRes.data
            : [];

        const productDerivedCats: BackendCategory[] = [];
        for (const p of rawProds) {
          const c = p?.category;
          if (c && typeof c === 'object') {
            productDerivedCats.push({
              name: c.name || c.title,
              slug: c.slug,
            });
          } else if (typeof c === 'string' && c.trim()) {
            productDerivedCats.push({
              name: c.trim(),
              slug: slugifyName(c.trim()),
            });
          }
        }

        const merged = [...rawCats, ...productDerivedCats].filter(
          (item) => item && (item.slug || item.name || item.title)
        );

        setDbCategories(merged);
      } catch {
        // Keep fallback slugs if API call fails
      }
    };

    loadCategoriesAndProducts();
    return () => {
      active = false;
    };
  }, []);

  const resolveCategoryLink = (item: BannerCardItem): string => {
    if (item.link) return item.link;

    const candidateTerms = [item.title, ...(item.keywords || [])].map(normalizeText);

    for (const cat of dbCategories) {
      const catName = normalizeText(cat.name || cat.title || '');
      const catSlug = normalizeText((cat.slug || '').replace(/-/g, ' '));
      const finalSlug = (cat.slug || slugifyName(cat.name || cat.title || '')).trim();

      if (!finalSlug) continue;

      const isMatch = candidateTerms.some(
        (term) =>
          term &&
          (catName === term ||
            catSlug === term ||
            catName.includes(term) ||
            term.includes(catName) ||
            (catSlug && (catSlug.includes(term) || term.includes(catSlug))))
      );

      if (isMatch) {
        return `/category/${finalSlug}`;
      }
    }

    return `/category/${item.fallbackSlug}`;
  };

  const topRow = banners.slice(0, 4);
  const bottomRow = banners.slice(4, 8);

  const renderRow = (items: BannerCardItem[]) => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {items.map((item) => {
        const targetLink = resolveCategoryLink(item);
        return (
          <Link
            key={item.id}
            to={targetLink}
            className="group relative block overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm hover:shadow-xl transition-all duration-300"
          >
            <div className="aspect-[4/3] w-full overflow-hidden bg-[#FFFBF5] flex items-center justify-center p-1">
              <img
                src={item.imageUrl}
                alt={item.title}
                className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
              />
            </div>
            <div className="px-4 py-3.5 flex items-center justify-between bg-white border-t border-stone-100">
              <span className="text-base font-extrabold text-stone-800 group-hover:text-orange-600 truncate">
                {item.title}
              </span>
              <span className="text-base font-bold text-orange-500 group-hover:translate-x-1 transition-transform">
                →
              </span>
            </div>
          </Link>
        );
      })}
    </div>
  );

  return (
    <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      {/* Row 1: 4 Dynamic Category Banners */}
      {renderRow(topRow)}

      {/* Row 2: 4 Dynamic Category Banners */}
      {renderRow(bottomRow)}
    </section>
  );
};

export default EightBannersGrid;
