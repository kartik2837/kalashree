import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  FiArrowUp,
  FiArrowDown,
  FiUpload,
  FiTrash2,
  FiPlus,
  FiRotateCcw,
  FiSave,
  FiFileText,
  FiChevronDown,
  FiChevronUp,
} from 'react-icons/fi';
import apiClient, { BASE_URL } from '../../api/apiClient';
import Sidebar from './Sidebar';

interface LinkRow {
  label: string;
  url: string;
  external?: boolean;
}

interface PolicyItem {
  _id?: string;
  slug: string;
  title: string;
  content: string;
  isActive: boolean;
}

interface CategoryOption {
  _id?: string;
  name?: string;
  title?: string;
  slug?: string;
}

const FOOTER_CACHE_KEY = 'kh_footer_config_v2';
const POLICIES_CACHE_KEY = 'kh_policies_cache_v1';

const DEFAULT_POLICIES_LIST: PolicyItem[] = [
  {
    slug: 'privacy-policy',
    title: 'Privacy Policy',
    content: '',
    isActive: true,
  },
  {
    slug: 'terms-and-conditions',
    title: 'Terms & Conditions',
    content: '',
    isActive: true,
  },
  {
    slug: 'return-refund-policies',
    title: 'Return & Refund Policies',
    content: '',
    isActive: true,
  },
  {
    slug: 'shipping-delivery',
    title: 'Shipping & Delivery',
    content: '',
    isActive: true,
  },
];

const slugify = (text: string): string =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

const formatPlainTextToHtml = (rawText: string): string => {
  const trimmed = rawText.trim();
  if (!trimmed) return '';
  if (/<[a-z][\s\S]*>/i.test(trimmed)) {
    return trimmed;
  }
  return trimmed
    .split(/\n\s*\n/)
    .map((block) => `<p>${block.trim().replace(/\n/g, '<br />')}</p>`)
    .join('\n');
};

const resolvePreviewUrl = (url?: string): string => {
  if (!url) return '';
  if (
    url.startsWith('http://') ||
    url.startsWith('https://') ||
    url.startsWith('data:') ||
    url.startsWith('/assets')
  ) {
    return url;
  }
  const cleanBase = (BASE_URL || '').replace(/\/$/, '');
  const cleanPath = url.startsWith('/') ? url : `/${url}`;
  return `${cleanBase}${cleanPath}`;
};

const readCachedPolicies = (): PolicyItem[] => {
  try {
    const raw = localStorage.getItem(POLICIES_CACHE_KEY);
    if (!raw) return DEFAULT_POLICIES_LIST;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_POLICIES_LIST;
  } catch {
    return DEFAULT_POLICIES_LIST;
  }
};

const writeCachedPolicies = (list: PolicyItem[]) => {
  try {
    localStorage.setItem(POLICIES_CACHE_KEY, JSON.stringify(list));
  } catch {}
};

const DEFAULT_QUICK_LINKS: LinkRow[] = [
  { label: 'About Us', url: '/about' },
  { label: 'Products', url: '/products' },
  { label: 'Categories', url: '/category/all' },
  { label: 'Contact', url: '/contact' },
  { label: 'Privacy Policy', url: '/policy/privacy-policy' },
  { label: 'Terms & Conditions', url: '/policy/terms-and-conditions' },
  { label: 'Return & Refund Policies', url: '/policy/return-refund-policies' },
  { label: 'Shipping & Delivery', url: '/policy/shipping-delivery' },
];

const DEFAULT_BOTTOM_LINKS: LinkRow[] = [
  { label: 'Privacy Policy', url: '/policy/privacy-policy' },
  { label: 'Terms & Conditions', url: '/policy/terms-and-conditions' },
  { label: 'Return & Refund Policies', url: '/policy/return-refund-policies' },
  { label: 'Shipping & Delivery', url: '/policy/shipping-delivery' },
];

const FooterPolicyManager: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'footer' | 'policies'>('policies');
  const [savingFooter, setSavingFooter] = useState(false);

  // Brand, Logo & Social Links
  const [brandName, setBrandName] = useState('Kalashree Homz');
  const [logoUrl, setLogoUrl] = useState('');
  const [description, setDescription] = useState(
    'Kalashree Homz – your trusted destination for premium towels, luxury bedsheets, and home linens with the best designs. We bring you comfort, style, and quality for every room.'
  );
  const [facebook, setFacebook] = useState('#');
  const [linkedin, setLinkedin] = useState('#');
  const [twitter, setTwitter] = useState('#');
  const [youtube, setYoutube] = useState('#');

  // Section Titles & Reorderable Links
  const [quickLinksTitle, setQuickLinksTitle] = useState('Quick Links');
  const [quickLinks, setQuickLinks] = useState<LinkRow[]>(DEFAULT_QUICK_LINKS);

  const [collectionsTitle, setCollectionsTitle] = useState('Our Collections');
  const [collections, setCollections] = useState<LinkRow[]>([
    { label: 'Luxury Bed Sheets', url: '/products' },
    { label: 'Premium Towels', url: '/products' },
    { label: 'Bath Mats & Rugs', url: '/products' },
    { label: 'Duvet Covers', url: '/products' },
    { label: 'Pillow Covers', url: '/products' },
    { label: 'Kitchen Towels', url: '/products' },
    { label: 'Kids Bedding', url: '/products' },
    { label: 'Curtains & Drapes', url: '/products' },
  ]);

  // Contact Info
  const [contactTitle, setContactTitle] = useState('Contact Info');
  const [address, setAddress] = useState(
    'Lower Ground Floor, E-6/2, Shop No. 4, Ratiya Marg,\nSangam Vihar, South Delhi, Delhi – 110062'
  );
  const [phone, setPhone] = useState('+91 9818916932');
  const [email, setEmail] = useState('kalashree.shrikrishnasales@gmail.com');
  const [hours, setHours] = useState('Wed-Mon: 10:00 AM – 8:00 PM');

  // Newsletter & Bottom Bar
  const [newsletterTitle, setNewsletterTitle] = useState('Subscribe to Newsletter');
  const [newsletterSubtitle, setNewsletterSubtitle] = useState(
    'Get the latest updates on new collections and exclusive offers.'
  );
  const [newsletterPlaceholder, setNewsletterPlaceholder] = useState('Enter your email');
  const [newsletterButtonText, setNewsletterButtonText] = useState('Subscribe');
  const [copyrightText, setCopyrightText] = useState('Kalashree Homz. All rights reserved.');
  const [bottomLinks, setBottomLinks] = useState<LinkRow[]>(DEFAULT_BOTTOM_LINKS);

  // Policies & Categories State
  const [policies, setPolicies] = useState<PolicyItem[]>(() => readCachedPolicies());
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [openPolicySlug, setOpenPolicySlug] = useState<string | null>('privacy-policy');
  const [draftContents, setDraftContents] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    for (const p of readCachedPolicies()) {
      map[p.slug] = p.content || '';
    }
    return map;
  });
  const [savingSlug, setSavingSlug] = useState<string | null>(null);

  // Add new policy inline form
  const [showNewForm, setShowNewForm] = useState<boolean>(false);
  const [newTitle, setNewTitle] = useState<string>('');
  const [newSlug, setNewSlug] = useState<string>('');
  const [newContent, setNewContent] = useState<string>('');
  const [creatingPolicy, setCreatingPolicy] = useState<boolean>(false);

  const persistPolicyToBackend = async (payload: {
    slug: string;
    title: string;
    content: string;
    isActive: boolean;
  }) => {
    try {
      await apiClient.put(`/policies/${encodeURIComponent(payload.slug)}`, payload);
    } catch {
      await apiClient.post('/policies', payload);
    }
  };

  const loadAll = async (focusSlug?: string) => {
    try {
      const [fRes, pRes, cRes]: any[] = await Promise.all([
        apiClient.get(`/footer?t=${Date.now()}`).catch(() => null),
        apiClient.get(`/policies?t=${Date.now()}`).catch(() => null),
        apiClient.get(`/categories?t=${Date.now()}`).catch(() => null),
      ]);

      const f = fRes?.footer || fRes?.data || null;
      if (f) {
        setBrandName(f.brandName || 'Kalashree Homz');
        setLogoUrl(f.logoUrl || '');
        setDescription(f.description || '');
        if (f.socialLinks) {
          setFacebook(f.socialLinks.facebook ?? '#');
          setLinkedin(f.socialLinks.linkedin ?? '#');
          setTwitter(f.socialLinks.twitter ?? '#');
          setYoutube(f.socialLinks.youtube ?? '#');
        }
        setQuickLinksTitle(f.quickLinksTitle || 'Quick Links');
        if (Array.isArray(f.quickLinks) && f.quickLinks.length > 0) setQuickLinks(f.quickLinks);

        setCollectionsTitle(f.collectionsTitle || 'Our Collections');
        if (Array.isArray(f.collections) && f.collections.length > 0) setCollections(f.collections);

        setContactTitle(f.contactTitle || 'Contact Info');
        setAddress(f.address || '');
        setPhone(f.phone || '');
        setEmail(f.email || '');
        setHours(f.hours || '');

        setNewsletterTitle(f.newsletterTitle || 'Subscribe to Newsletter');
        setNewsletterSubtitle(
          f.newsletterSubtitle || 'Get the latest updates on new collections and exclusive offers.'
        );
        setNewsletterPlaceholder(f.newsletterPlaceholder || 'Enter your email');
        setNewsletterButtonText(f.newsletterButtonText || 'Subscribe');
        setCopyrightText(f.copyrightText || 'Kalashree Homz. All rights reserved.');
        if (Array.isArray(f.bottomLinks) && f.bottomLinks.length > 0) {
          setBottomLinks(f.bottomLinks);
        }
      }

      const rawPolicies: any[] = Array.isArray(pRes?.policies)
        ? pRes.policies
        : Array.isArray(pRes?.data?.policies)
          ? pRes.data.policies
          : Array.isArray(pRes?.data)
            ? pRes.data
            : [];

      const cached = readCachedPolicies();
      let finalList: PolicyItem[] = cached;

      if (rawPolicies.length > 0) {
        finalList = rawPolicies.map((item) => {
          const s = slugify(item.slug || item.title || '');
          const cachedMatch = cached.find((c) => c.slug === s);
          const apiContent = typeof item.content === 'string' ? item.content : '';
          return {
            _id: item._id,
            slug: s,
            title: item.title || s,
            content: apiContent || cachedMatch?.content || '',
            isActive: item.isActive !== false,
          };
        });
        writeCachedPolicies(finalList);
      }

      setPolicies(finalList);

      setDraftContents((prev) => {
        const next: Record<string, string> = { ...prev };
        for (const pol of finalList) {
          if (pol.content || next[pol.slug] === undefined) {
            next[pol.slug] = pol.content || next[pol.slug] || '';
          }
        }
        return next;
      });

      if (focusSlug) {
        setOpenPolicySlug(focusSlug);
      }

      const catList: CategoryOption[] = Array.isArray(cRes?.categories)
        ? cRes.categories
        : Array.isArray(cRes?.data)
          ? cRes.data
          : Array.isArray(cRes)
            ? cRes
            : [];
      setCategories(catList);
    } catch {
      toast.error('Failed to load footer/policy settings');
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleTogglePolicyCard = (slug: string) => {
    setOpenPolicySlug((prev) => (prev === slug ? null : slug));
  };

  const handleDraftChange = (slug: string, value: string) => {
    setDraftContents((prev) => ({ ...prev, [slug]: value }));
  };

  const handleSaveInlinePolicyContent = async (item: PolicyItem) => {
    const rawDraft = draftContents[item.slug] ?? item.content ?? '';
    const formatted = formatPlainTextToHtml(rawDraft);
    if (!formatted) {
      toast.error('Content khali nahi hona chahiye');
      return;
    }

    setSavingSlug(item.slug);
    const updatedItem: PolicyItem = {
      ...item,
      content: formatted,
      isActive: item.isActive !== false,
    };

    try {
      await persistPolicyToBackend({
        slug: updatedItem.slug,
        title: updatedItem.title,
        content: updatedItem.content,
        isActive: updatedItem.isActive,
      });

      setPolicies((prev) => {
        const next = prev.map((p) => (p.slug === item.slug ? updatedItem : p));
        writeCachedPolicies(next);
        return next;
      });
      setDraftContents((prev) => ({ ...prev, [item.slug]: formatted }));
      setOpenPolicySlug(item.slug);
      toast.success(`"${item.title}" ka content add/save ho gaya!`);
    } catch {
      // Still keep locally & notify
      setPolicies((prev) => {
        const next = prev.map((p) => (p.slug === item.slug ? updatedItem : p));
        writeCachedPolicies(next);
        return next;
      });
      setDraftContents((prev) => ({ ...prev, [item.slug]: formatted }));
      toast.error('Server save mein dikkat aayi, local preview update kar diya gaya hai');
    } finally {
      setSavingSlug(null);
    }
  };

  const handleCreateNewPolicy = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = newTitle.trim();
    const cleanSlug = slugify(newSlug || newTitle);
    const formatted = formatPlainTextToHtml(newContent);

    if (!cleanTitle || !cleanSlug || !formatted) {
      toast.error('Policy name, slug, aur content daalein');
      return;
    }

    setCreatingPolicy(true);
    const createdItem: PolicyItem = {
      slug: cleanSlug,
      title: cleanTitle,
      content: formatted,
      isActive: true,
    };

    try {
      await persistPolicyToBackend(createdItem);
      setPolicies((prev) => {
        const filtered = prev.filter((p) => p.slug !== cleanSlug);
        const next = [...filtered, createdItem];
        writeCachedPolicies(next);
        return next;
      });
      setDraftContents((prev) => ({ ...prev, [cleanSlug]: formatted }));
      setNewTitle('');
      setNewSlug('');
      setNewContent('');
      setShowNewForm(false);
      setOpenPolicySlug(cleanSlug);
      toast.success(`"${cleanTitle}" policy aur uska content add ho gaya!`);
      await loadAll(cleanSlug);
    } catch {
      toast.error('New policy save nahi ho payi');
    } finally {
      setCreatingPolicy(false);
    }
  };

  const handleDeletePolicy = async (slugToDelete: string) => {
    if (!window.confirm(`Delete policy "${slugToDelete}"?`)) return;
    try {
      await apiClient.delete(`/policies/${encodeURIComponent(slugToDelete)}`).catch(() => null);
      setPolicies((prev) => {
        const next = prev.filter((p) => p.slug !== slugToDelete);
        writeCachedPolicies(next);
        return next;
      });
      if (openPolicySlug === slugToDelete) {
        setOpenPolicySlug(null);
      }
      toast.success('Policy deleted');
    } catch {
      toast.error('Failed to delete policy');
    }
  };

  const handleLogoFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Logo size 2MB se kam rakhein');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setLogoUrl(reader.result);
        toast.success('Logo uploaded! Save Footer button click karein.');
      }
    };
    reader.readAsDataURL(file);
  };

  const buildFooterPayload = (customQuickLinks?: LinkRow[], customBottomLinks?: LinkRow[]) => ({
    brandName,
    logoUrl,
    description,
    socialLinks: {
      facebook: facebook.trim(),
      linkedin: linkedin.trim(),
      twitter: twitter.trim(),
      youtube: youtube.trim(),
    },
    quickLinksTitle,
    quickLinks: (customQuickLinks || quickLinks).filter((l) => l.label.trim() && l.url.trim()),
    collectionsTitle,
    collections: collections.filter((l) => l.label.trim() && l.url.trim()),
    contactTitle,
    address,
    phone,
    email,
    hours,
    newsletterTitle,
    newsletterSubtitle,
    newsletterPlaceholder,
    newsletterButtonText,
    copyrightText,
    bottomLinks: (customBottomLinks || bottomLinks).filter((l) => l.label.trim() && l.url.trim()),
  });

  const handleLinkChange = (
    setter: React.Dispatch<React.SetStateAction<LinkRow[]>>,
    index: number,
    field: keyof LinkRow,
    value: string | boolean
  ) => {
    setter((prev) => prev.map((row, i) => (i === index ? { ...row, [field]: value } : row)));
  };

  const moveLinkRow = (
    setter: React.Dispatch<React.SetStateAction<LinkRow[]>>,
    index: number,
    direction: 'up' | 'down'
  ) => {
    setter((prev) => {
      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= prev.length) return prev;
      const copy = [...prev];
      const temp = copy[index];
      copy[index] = copy[targetIndex];
      copy[targetIndex] = temp;
      return copy;
    });
  };

  const addLinkRow = (
    setter: React.Dispatch<React.SetStateAction<LinkRow[]>>,
    preset?: LinkRow
  ) => {
    setter((prev) => [...prev, preset || { label: '', url: '', external: false }]);
  };

  const removeLinkRow = (setter: React.Dispatch<React.SetStateAction<LinkRow[]>>, index: number) => {
    setter((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSaveFooter = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingFooter(true);
    try {
      const payload = buildFooterPayload();
      const res: any = await apiClient.put('/footer', payload);
      const saved = res?.footer || payload;
      try {
        localStorage.setItem(FOOTER_CACHE_KEY, JSON.stringify(saved));
        window.dispatchEvent(new Event('kh_footer_updated'));
      } catch {}
      toast.success('Footer settings & all links saved!');
    } catch {
      toast.error('Error saving footer settings');
    } finally {
      setSavingFooter(false);
    }
  };

  const handleAddPolicyToSection = async (
    item: PolicyItem,
    targetSection: 'quick' | 'bottom'
  ) => {
    const targetUrl = `/policy/${item.slug}`;
    if (targetSection === 'quick') {
      const nextQuick = [...quickLinks, { label: item.title, url: targetUrl, external: false }];
      setQuickLinks(nextQuick);
      const payload = buildFooterPayload(nextQuick, bottomLinks);
      const res: any = await apiClient.put('/footer', payload).catch(() => null);
      localStorage.setItem(FOOTER_CACHE_KEY, JSON.stringify(res?.footer || payload));
      window.dispatchEvent(new Event('kh_footer_updated'));
      toast.success(`"${item.title}" Quick Links mein add ho gaya`);
    } else {
      const nextBottom = [...bottomLinks, { label: item.title, url: targetUrl, external: false }];
      setBottomLinks(nextBottom);
      const payload = buildFooterPayload(quickLinks, nextBottom);
      const res: any = await apiClient.put('/footer', payload).catch(() => null);
      localStorage.setItem(FOOTER_CACHE_KEY, JSON.stringify(res?.footer || payload));
      window.dispatchEvent(new Event('kh_footer_updated'));
      toast.success(`"${item.title}" Bottom Links mein add ho gaya`);
    }
  };

  const renderQuickLinksEditor = () => (
    <div className="bg-stone-50 rounded-2xl p-4 border border-stone-200 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 flex-1">
          <h3 className="text-sm font-extrabold text-stone-800">Column 2:</h3>
          <input
            type="text"
            value={quickLinksTitle}
            onChange={(e) => setQuickLinksTitle(e.target.value)}
            placeholder="Column Heading"
            className="px-2.5 py-1 rounded-lg border border-stone-300 bg-white text-xs font-bold text-stone-700"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <select
            defaultValue=""
            onChange={(e) => {
              const selectedSlug = e.target.value;
              if (!selectedSlug) return;
              const pol = policies.find((p) => p.slug === selectedSlug);
              if (pol) {
                addLinkRow(setQuickLinks, {
                  label: pol.title,
                  url: `/policy/${pol.slug}`,
                  external: false,
                });
              }
              e.target.value = '';
            }}
            className="px-2.5 py-1 rounded-lg border border-stone-300 bg-white text-[11px] font-bold text-stone-700"
          >
            <option value="">+ Insert Policy Link</option>
            {policies.map((pol) => (
              <option key={pol.slug} value={pol.slug}>
                {pol.title}
              </option>
            ))}
          </select>

          <select
            defaultValue=""
            onChange={(e) => {
              const catSlug = e.target.value;
              if (!catSlug) return;
              const cat = categories.find(
                (c) => (c.slug || slugify(c.name || c.title || '')) === catSlug
              );
              const label = cat?.name || cat?.title || catSlug;
              addLinkRow(setQuickLinks, {
                label,
                url: `/category/${catSlug}`,
                external: false,
              });
              e.target.value = '';
            }}
            className="px-2.5 py-1 rounded-lg border border-stone-300 bg-white text-[11px] font-bold text-stone-700"
          >
            <option value="">+ Insert Category Link</option>
            {categories.map((cat, i) => {
              const s = cat.slug || slugify(cat.name || cat.title || `cat-${i}`);
              return (
                <option key={`${s}-${i}`} value={s}>
                  {cat.name || cat.title || s}
                </option>
              );
            })}
          </select>

          <button
            type="button"
            onClick={() => {
              setQuickLinks(DEFAULT_QUICK_LINKS);
              toast.success('Default Quick Links restored (Save to apply)');
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-stone-300 bg-white hover:bg-stone-100 text-stone-700 text-[11px] font-bold"
            title="Reset Quick Links"
          >
            <FiRotateCcw className="w-3 h-3" />
            Reset
          </button>

          <button
            type="button"
            onClick={() => addLinkRow(setQuickLinks)}
            className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold"
          >
            <FiPlus className="w-3.5 h-3.5" />
            Add Custom Link
          </button>
        </div>
      </div>

      {quickLinks.map((row, idx) => (
        <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
          <div className="sm:col-span-1 flex items-center gap-1">
            <button
              type="button"
              disabled={idx === 0}
              onClick={() => moveLinkRow(setQuickLinks, idx, 'up')}
              className="p-1.5 rounded-lg border border-stone-300 bg-white text-stone-700 hover:bg-stone-100 disabled:opacity-30"
              title="Move Up"
            >
              <FiArrowUp className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              disabled={idx === quickLinks.length - 1}
              onClick={() => moveLinkRow(setQuickLinks, idx, 'down')}
              className="p-1.5 rounded-lg border border-stone-300 bg-white text-stone-700 hover:bg-stone-100 disabled:opacity-30"
              title="Move Down"
            >
              <FiArrowDown className="w-3.5 h-3.5" />
            </button>
          </div>
          <input
            type="text"
            placeholder="Link Label (edit freely)"
            value={row.label}
            onChange={(e) => handleLinkChange(setQuickLinks, idx, 'label', e.target.value)}
            className="sm:col-span-4 px-3 py-1.5 rounded-lg border border-stone-300 bg-white text-xs"
          />
          <input
            type="text"
            placeholder="URL (/about, /policy/..., /category/..., https://...)"
            value={row.url}
            onChange={(e) => handleLinkChange(setQuickLinks, idx, 'url', e.target.value)}
            className="sm:col-span-5 px-3 py-1.5 rounded-lg border border-stone-300 bg-white text-xs font-mono"
          />
          <button
            type="button"
            onClick={() => removeLinkRow(setQuickLinks, idx)}
            className="sm:col-span-2 inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg bg-rose-50 text-rose-600 text-xs font-bold hover:bg-rose-100"
          >
            <FiTrash2 className="w-3.5 h-3.5" />
            Remove
          </button>
        </div>
      ))}
    </div>
  );

  const renderGenericLinkEditor = (
    sectionHeading: string,
    titleValue: string,
    onTitleChange: ((v: string) => void) | null,
    rows: LinkRow[],
    setter: React.Dispatch<React.SetStateAction<LinkRow[]>>
  ) => (
    <div className="bg-stone-50 rounded-2xl p-4 border border-stone-200 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 flex-1">
          <h3 className="text-sm font-extrabold text-stone-800">{sectionHeading}</h3>
          {onTitleChange && (
            <input
              type="text"
              value={titleValue}
              onChange={(e) => onTitleChange(e.target.value)}
              placeholder="Column Heading"
              className="px-2.5 py-1 rounded-lg border border-stone-300 bg-white text-xs font-bold text-stone-700"
            />
          )}
        </div>
        <button
          type="button"
          onClick={() => addLinkRow(setter)}
          className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold"
        >
          <FiPlus className="w-3.5 h-3.5" />
          Add Link
        </button>
      </div>

      {rows.map((row, idx) => (
        <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
          <div className="sm:col-span-1 flex items-center gap-1">
            <button
              type="button"
              disabled={idx === 0}
              onClick={() => moveLinkRow(setter, idx, 'up')}
              className="p-1.5 rounded-lg border border-stone-300 bg-white text-stone-700 hover:bg-stone-100 disabled:opacity-30"
              title="Move Up"
            >
              <FiArrowUp className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              disabled={idx === rows.length - 1}
              onClick={() => moveLinkRow(setter, idx, 'down')}
              className="p-1.5 rounded-lg border border-stone-300 bg-white text-stone-700 hover:bg-stone-100 disabled:opacity-30"
              title="Move Down"
            >
              <FiArrowDown className="w-3.5 h-3.5" />
            </button>
          </div>
          <input
            type="text"
            placeholder="Link Text"
            value={row.label}
            onChange={(e) => handleLinkChange(setter, idx, 'label', e.target.value)}
            className="sm:col-span-4 px-3 py-1.5 rounded-lg border border-stone-300 bg-white text-xs"
          />
          <input
            type="text"
            placeholder="URL"
            value={row.url}
            onChange={(e) => handleLinkChange(setter, idx, 'url', e.target.value)}
            className="sm:col-span-5 px-3 py-1.5 rounded-lg border border-stone-300 bg-white text-xs font-mono"
          />
          <button
            type="button"
            onClick={() => removeLinkRow(setter, idx)}
            className="sm:col-span-2 inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg bg-rose-50 text-rose-600 text-xs font-bold hover:bg-rose-100"
          >
            <FiTrash2 className="w-3.5 h-3.5" />
            Remove
          </button>
        </div>
      ))}
    </div>
  );

  const previewLogo = resolvePreviewUrl(logoUrl);

  return (
    <div className="min-h-screen bg-stone-100">
      <Sidebar />
      <div className="md:ml-64 p-4 sm:p-6">
        <div className="max-w-5xl mx-auto space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-extrabold text-stone-900">Footer & Policy Manager</h1>
              <p className="text-xs text-stone-500 mt-0.5">
                Footer settings aur policies dono yahan se manage karein
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setActiveTab('footer')}
                className={`px-4 py-2 rounded-xl text-xs font-extrabold ${
                  activeTab === 'footer'
                    ? 'bg-orange-500 text-white'
                    : 'bg-white border border-stone-200 text-stone-700'
                }`}
              >
                Footer Settings & Links
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('policies')}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold ${
                  activeTab === 'policies'
                    ? 'bg-orange-500 text-white'
                    : 'bg-white border border-stone-200 text-stone-700'
                }`}
              >
                <FiFileText className="w-3.5 h-3.5" />
                Policies ({policies.length})
              </button>
            </div>
          </div>

          {activeTab === 'footer' ? (
            <form onSubmit={handleSaveFooter} className="bg-white rounded-3xl p-6 shadow-sm space-y-5">
              {/* Brand & Logo Upload */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">Brand Name</label>
                    <input
                      type="text"
                      value={brandName}
                      onChange={(e) => setBrandName(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Upload Footer Logo
                    </label>
                    <label className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-stone-300 bg-stone-50 hover:bg-stone-100 cursor-pointer text-xs font-bold text-stone-700">
                      <FiUpload className="w-4 h-4 text-orange-500" />
                      <span>Choose Logo Image (PNG / JPG / SVG)</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleLogoFileUpload}
                        className="hidden"
                      />
                    </label>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Or Logo URL / Base64
                    </label>
                    <input
                      type="text"
                      value={logoUrl}
                      onChange={(e) => setLogoUrl(e.target.value)}
                      placeholder="https://... or /uploads/logo.png"
                      className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-xs font-mono"
                    />
                  </div>
                </div>

                <div className="bg-stone-50 rounded-2xl p-4 border border-stone-200 flex flex-col items-center justify-center min-h-[160px]">
                  <span className="text-[11px] font-bold text-stone-500 mb-2">Live Logo Preview</span>
                  {previewLogo ? (
                    <img
                      src={previewLogo}
                      alt="Footer logo preview"
                      className="h-24 w-auto object-contain"
                    />
                  ) : (
                    <span className="text-xs text-stone-400">Default brand logo active</span>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Brand Description</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm"
                />
              </div>

              {/* Social Links */}
              <div className="bg-stone-50 rounded-2xl p-4 border border-stone-200 space-y-3">
                <h3 className="text-sm font-extrabold text-stone-800">Social Media Links</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-stone-600 mb-1">Facebook URL</label>
                    <input
                      type="text"
                      value={facebook}
                      onChange={(e) => setFacebook(e.target.value)}
                      placeholder="https://facebook.com/..."
                      className="w-full px-3 py-1.5 rounded-lg border border-stone-300 bg-white text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-stone-600 mb-1">LinkedIn URL</label>
                    <input
                      type="text"
                      value={linkedin}
                      onChange={(e) => setLinkedin(e.target.value)}
                      placeholder="https://linkedin.com/..."
                      className="w-full px-3 py-1.5 rounded-lg border border-stone-300 bg-white text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-stone-600 mb-1">Twitter / X URL</label>
                    <input
                      type="text"
                      value={twitter}
                      onChange={(e) => setTwitter(e.target.value)}
                      placeholder="https://twitter.com/..."
                      className="w-full px-3 py-1.5 rounded-lg border border-stone-300 bg-white text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-stone-600 mb-1">YouTube URL</label>
                    <input
                      type="text"
                      value={youtube}
                      onChange={(e) => setYoutube(e.target.value)}
                      placeholder="https://youtube.com/..."
                      className="w-full px-3 py-1.5 rounded-lg border border-stone-300 bg-white text-xs font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* Editable & Reorderable Quick Links */}
              {renderQuickLinksEditor()}

              {/* Editable & Reorderable Our Collections */}
              {renderGenericLinkEditor(
                'Column 3:',
                collectionsTitle,
                setCollectionsTitle,
                collections,
                setCollections
              )}

              {/* Contact Info */}
              <div className="bg-stone-50 rounded-2xl p-4 border border-stone-200 space-y-3">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-extrabold text-stone-800">Column 4:</h3>
                  <input
                    type="text"
                    value={contactTitle}
                    onChange={(e) => setContactTitle(e.target.value)}
                    className="px-2.5 py-1 rounded-lg border border-stone-300 bg-white text-xs font-bold text-stone-700"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">Phone</label>
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-stone-300 bg-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">Email</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-stone-300 bg-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">Timing / Hours</label>
                    <input
                      type="text"
                      value={hours}
                      onChange={(e) => setHours(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-stone-300 bg-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">Copyright Text</label>
                    <input
                      type="text"
                      value={copyrightText}
                      onChange={(e) => setCopyrightText(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-stone-300 bg-white text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">Store Address</label>
                  <textarea
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg border border-stone-300 bg-white text-sm"
                  />
                </div>
              </div>

              {/* Newsletter Section */}
              <div className="bg-stone-50 rounded-2xl p-4 border border-stone-200 space-y-3">
                <h3 className="text-sm font-extrabold text-stone-800">Newsletter Section</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-stone-600 mb-1">Newsletter Heading</label>
                    <input
                      type="text"
                      value={newsletterTitle}
                      onChange={(e) => setNewsletterTitle(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-stone-300 bg-white text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-stone-600 mb-1">Button Text</label>
                    <input
                      type="text"
                      value={newsletterButtonText}
                      onChange={(e) => setNewsletterButtonText(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-stone-300 bg-white text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-stone-600 mb-1">Subtitle</label>
                    <input
                      type="text"
                      value={newsletterSubtitle}
                      onChange={(e) => setNewsletterSubtitle(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-stone-300 bg-white text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-stone-600 mb-1">Input Placeholder</label>
                    <input
                      type="text"
                      value={newsletterPlaceholder}
                      onChange={(e) => setNewsletterPlaceholder(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-stone-300 bg-white text-xs"
                    />
                  </div>
                </div>
              </div>

              {/* Bottom Policy Links */}
              {renderGenericLinkEditor('Bottom Policy Links', '', null, bottomLinks, setBottomLinks)}

              <button
                type="submit"
                disabled={savingFooter}
                className="px-6 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-extrabold"
              >
                {savingFooter ? 'Saving...' : 'Save All Footer Links & Settings'}
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              {/* Top Bar: Add New Policy Toggle */}
              <div className="flex items-center justify-between bg-white rounded-2xl px-5 py-3.5 shadow-sm border border-stone-200">
                
                <button
                  type="button"
                  onClick={() => setShowNewForm((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-extrabold"
                >
                  <FiPlus className="w-3.5 h-3.5" />
                  {showNewForm ? 'Close Form' : 'New Policy'}
                </button>
              </div>

              {showNewForm && (
                <form
                  onSubmit={handleCreateNewPolicy}
                  className="bg-white rounded-3xl p-5 shadow-sm border border-orange-200 space-y-4"
                >
                  <h2 className="text-sm font-extrabold text-stone-900">Create New Policy</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">
                        Policy Title *
                      </label>
                      <input
                        type="text"
                        required
                        value={newTitle}
                        onChange={(e) => {
                          setNewTitle(e.target.value);
                          setNewSlug(slugify(e.target.value));
                        }}
                        placeholder="e.g. Exchange Policy"
                        className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">
                        Slug *
                      </label>
                      <input
                        type="text"
                        required
                        value={newSlug}
                        onChange={(e) => setNewSlug(slugify(e.target.value))}
                        placeholder="exchange-policy"
                        className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm font-mono"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Policy Content *
                    </label>
                    <textarea
                      rows={5}
                      required
                      value={newContent}
                      onChange={(e) => setNewContent(e.target.value)}
                      placeholder="Write policy details here..."
                      className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={creatingPolicy}
                    className="px-5 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-extrabold"
                  >
                    {creatingPolicy ? 'Adding...' : 'Add Policy'}
                  </button>
                </form>
              )}

              {/* Policy Accordion List: Content & Editor Right Below Each Policy */}
              <div className="space-y-3">
                {policies.map((item) => {
                  const isOpen = openPolicySlug === item.slug;
                  const currentEditorValue = draftContents[item.slug] ?? item.content ?? '';

                  return (
                    <div
                      key={item.slug}
                      className="bg-white rounded-3xl shadow-sm border border-stone-200 overflow-hidden"
                    >
                      {/* Policy Header Row — Click to Open/Close Content Below */}
                      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                        <button
                          type="button"
                          onClick={() => handleTogglePolicyCard(item.slug)}
                          className="flex items-center gap-3 text-left flex-1 min-w-[220px]"
                        >
                          <span className="w-8 h-8 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center flex-shrink-0">
                            {isOpen ? (
                              <FiChevronUp className="w-4 h-4" />
                            ) : (
                              <FiChevronDown className="w-4 h-4" />
                            )}
                          </span>
                          <div>
                            <p className="text-sm sm:text-base font-extrabold text-stone-900">
                              {item.title}
                            </p>
                            <p className="text-[11px] font-mono text-stone-400">
                              /policy/{item.slug}
                            </p>
                          </div>
                        </button>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleAddPolicyToSection(item, 'quick')}
                            className="px-2.5 py-1.5 rounded-lg bg-orange-50 hover:bg-orange-100 text-orange-700 text-[11px] font-bold"
                          >
                            + Quick Link
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAddPolicyToSection(item, 'bottom')}
                            className="px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[11px] font-bold"
                          >
                            + Bottom Link
                          </button>
                          <a
                            href={`/policy/${item.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-2.5 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 text-[11px] font-bold"
                          >
                            View Page
                          </a>
                          <button
                            type="button"
                            onClick={() => handleDeletePolicy(item.slug)}
                            className="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-[11px] font-bold"
                          >
                            Delete
                          </button>
                        </div>
                      </div>

                      {/* Content Directly Below the Clicked Policy */}
                      {isOpen && (
                        <div className="px-5 pb-5 pt-2 border-t border-stone-100 bg-stone-50/50 space-y-4">
                          {/* Live Rendered Content Box */}
                          <div className="bg-white rounded-2xl p-4 border border-stone-200">
                            <p className="text-[11px] font-extrabold uppercase tracking-wider text-stone-400 mb-2">
                              Saved Content Preview
                            </p>
                            <div
                              className="prose prose-stone max-w-none text-sm text-stone-700 leading-relaxed space-y-2"
                              dangerouslySetInnerHTML={{
                                __html:
                                  item.content || '<p class="text-stone-400">No content added yet.</p>',
                              }}
                            />
                          </div>

                          {/* Add / Edit Content Box Below Policy */}
                          <div className="space-y-2">
                            <label className="block text-xs font-bold text-stone-700">
                              Add / Edit Content for {item.title}
                            </label>
                            <textarea
                              rows={6}
                              value={currentEditorValue}
                              onChange={(e) => handleDraftChange(item.slug, e.target.value)}
                              placeholder={`Write ${item.title} content here...`}
                              className="w-full px-3.5 py-2.5 rounded-2xl border border-stone-300 bg-white text-sm leading-relaxed"
                            />
                            <div className="flex justify-end pt-1">
                              <button
                                type="button"
                                disabled={savingSlug === item.slug}
                                onClick={() => handleSaveInlinePolicyContent(item)}
                                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white text-xs font-extrabold"
                              >
                                <FiSave className="w-3.5 h-3.5" />
                                {savingSlug === item.slug ? 'Saving...' : 'Save Content'}
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FooterPolicyManager;