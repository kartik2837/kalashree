import React, { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import apiClient from '../api/apiClient';
import { applyPageSEO } from '../utils/seo';

interface PolicyDoc {
  slug?: string;
  title?: string;
  content?: string;
  updatedAt?: string;
}

const resolveSlugFromRoute = (paramSlug?: string, pathname?: string): string => {
  if (paramSlug && paramSlug.trim()) {
    const clean = paramSlug.toLowerCase().trim();
    if (clean === 'privacy') return 'privacy-policy';
    return clean;
  }

  const path = (pathname || '').toLowerCase().replace(/\/+$/, '');
  if (path === '/privacy' || path === '/privacy-policy') return 'privacy-policy';
  if (path === '/terms' || path === '/terms-and-conditions') return 'terms-and-conditions';
  if (path === '/return-refund' || path === '/return-refund-policy') return 'return-refund-policies';
  if (path === '/shipping' || path === '/shipping-delivery') return 'shipping-delivery';

  const lastSegment = path.split('/').filter(Boolean).pop() || 'privacy-policy';
  return lastSegment === 'privacy' ? 'privacy-policy' : lastSegment;
};

const PolicyPage: React.FC = () => {
  const params = useParams<Record<string, string | undefined>>();
  const location = useLocation();

  const rawParam = params.slug || params.policySlug || Object.values(params)[0];
  const activeSlug = resolveSlugFromRoute(rawParam, location.pathname);

  const [policy, setPolicy] = useState<PolicyDoc | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [message, setMessage] = useState<string>('');

  useEffect(() => {
    const heading =
      policy?.title ||
      activeSlug
        .replace(/-/g, ' ')
        .replace(/\b\w/g, (ch) => ch.toUpperCase());

    applyPageSEO({
      title: `${heading} | Kalashree Homz`,
      description: `Read ${heading} for Kalashree Homz — transparent store policies, shipping, returns, and customer terms.`,
      canonicalPath: location.pathname || `/policy/${activeSlug}`,
    });
  }, [policy?.title, activeSlug, location.pathname]);

  useEffect(() => {
    let active = true;

    const fetchPolicyData = async () => {
      setLoading(true);
      setMessage('');

      try {
        const directRes: any = await apiClient
          .get(`/policies/${encodeURIComponent(activeSlug)}?t=${Date.now()}`)
          .catch(() => null);

        if (!active) return;

        const directDoc =
          directRes?.policy || directRes?.data?.policy || directRes?.data || null;

        if (directDoc && (directDoc.content || directDoc.title)) {
          setPolicy({
            slug: directDoc.slug || activeSlug,
            title: directDoc.title || 'Privacy Policy',
            content: directDoc.content || '',
            updatedAt: directDoc.updatedAt,
          });
          setLoading(false);
          return;
        }

        const allRes: any = await apiClient
          .get(`/policies?t=${Date.now()}`)
          .catch(() => null);

        if (!active) return;

        const list: any[] = Array.isArray(allRes?.policies)
          ? allRes.policies
          : Array.isArray(allRes?.data?.policies)
            ? allRes.data.policies
            : Array.isArray(allRes?.data)
              ? allRes.data
              : Array.isArray(allRes)
                ? allRes
                : [];

        const matched = list.find((item) => {
          const itemSlug = String(item?.slug || '').toLowerCase().trim();
          const itemTitle = String(item?.title || '').toLowerCase().trim();
          if (activeSlug === 'privacy-policy') {
            return (   
              itemSlug === 'privacy-policy' ||
              itemSlug === 'privacy' ||
              itemTitle.includes('privacy')
            );
          }
          return (
            itemSlug === activeSlug ||
            itemTitle.toLowerCase().includes(activeSlug.replace(/-/g, ' '))
          );
        });

        if (matched) {
          setPolicy({
            slug: matched.slug || activeSlug,
            title: matched.title || 'Privacy Policy',
            content: matched.content || '',
            updatedAt: matched.updatedAt,
          });
        } else {
          setMessage('Admin panel se is policy ka content abhi save nahi hua hai.');
        }
      } catch {
        if (active) {
          setMessage('Policy data load karte waqt error aaya.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchPolicyData();

    return () => {
      active = false;
    };
  }, [activeSlug]);

  return (
    <div className="min-h-screen bg-[#FFFBF5] pt-28 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto bg-white rounded-3xl shadow-sm border border-stone-100 p-6 sm:p-10">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-4 border-orange-500 border-t-transparent" />
          </div>
        ) : policy && policy.content ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-4 mb-6">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900">
                  {policy.title || 'Privacy Policy'}
                </h1>
                {policy.updatedAt && (
                  <p className="text-xs text-stone-400 mt-1">
                    Last updated: {new Date(policy.updatedAt).toLocaleDateString('en-IN')}
                  </p>
                )}
              </div>
              <Link
                to="/"
                className="text-xs font-bold text-orange-600 hover:text-orange-700"
              >
                ← Back to Home
              </Link>
            </div>

            <div
              className="prose prose-stone max-w-none text-sm sm:text-base text-stone-700 leading-relaxed space-y-3"
              dangerouslySetInnerHTML={{ __html: policy.content }}
            />
          </>
        ) : (
          <div className="text-center py-10">
            <h1 className="text-xl font-extrabold text-stone-800 mb-2">Privacy Policy</h1>
            <p className="text-sm text-stone-500 mb-4">
              {message || 'No privacy policy data found.'}
            </p>
            <Link to="/" className="text-xs font-bold text-orange-600 hover:underline">
              ← Back to Home
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default PolicyPage;