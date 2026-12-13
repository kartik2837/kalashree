import React, { useEffect, useState } from 'react';
import Sidebar from '../../components/admin/Sidebar';
import Header from '../../components/admin/Header';
import apiClient from '../../api/apiClient';
import toast from 'react-hot-toast';
import { FiSave, FiPlus, FiTrash2, FiMail, FiPhone, FiMessageSquare } from 'react-icons/fi';

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

interface InquiryItem {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
  createdAt?: string;
}

const ContactManager: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'settings' | 'inquiries'>('settings');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);

  const [form, setForm] = useState({
    brandName: 'Kalashree Homz',
    heroTitle: 'Contact Us',
    heroSubtitle: '',
    address: '',
    phone: '',
    phoneHours: '',
    emailPrimary: '',
    emailSupport: '',
    businessHours: [''] as string[],
    mapEmbedUrl: '',
    socialLinks: {
      facebook: '',
      twitter: '',
      linkedin: '',
      instagram: '',
    },
    faqs: [] as FaqItem[],
    ctaTitle: 'Need Quick Assistance?',
    ctaSubtitle: '',
  });

  useEffect(() => {
    const loadAll = async () => {
      try {
        const [cfgRes, inqRes]: [any, any] = await Promise.all([
          apiClient.get(`/contact-config/config?t=${Date.now()}`).catch(() => null),
          apiClient.get(`/contact/inquiries?t=${Date.now()}`).catch(() => null),
        ]);

        const cfg = cfgRes?.data?.config ?? cfgRes?.config ?? cfgRes?.data;
        if (cfg && typeof cfg === 'object') {
          setForm((prev) => ({
            ...prev,
            ...cfg,
            businessHours:
              Array.isArray(cfg.businessHours) && cfg.businessHours.length > 0
                ? cfg.businessHours
                : prev.businessHours,
            socialLinks: {
              ...prev.socialLinks,
              ...(cfg.socialLinks || {}),
            },
            faqs: Array.isArray(cfg.faqs) ? cfg.faqs : prev.faqs,
          }));
        }

        const inqList = inqRes?.data?.inquiries ?? inqRes?.inquiries ?? [];
        if (Array.isArray(inqList)) {
          setInquiries(inqList);
        }
      } catch {
        toast.error('Failed to load contact details');
      } finally {
        setLoading(false);
      }
    };
    loadAll();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const cleanPayload = {
        ...form,
        businessHours: form.businessHours.filter((line) => line.trim() !== ''),
      };
      await apiClient.put('/contact-config/config', cleanPayload);
      toast.success('Contact page updated successfully!');
    } catch {
      toast.error('Failed to save contact settings');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    try {
      await apiClient.delete(`/contact/inquiries/${id}`);
      setInquiries((prev) => prev.filter((item) => item._id !== id));
      toast.success('Inquiry deleted');
    } catch {
      toast.error('Failed to delete inquiry');
    }
  };

  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1 md:ml-64">
        <Header />
        <div className="p-6 bg-gray-50 min-h-screen">
          <div className="max-w-5xl mx-auto">
            {/* Header + Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div>
                <h1 className="text-2xl font-bold text-gray-800">Contact Page Manager</h1>
                <p className="text-sm text-gray-500">
                  Manage address, phone, email, Google Map, FAQs, and customer inquiries
                </p>
              </div>

              <div className="flex items-center gap-2 bg-white p-1.5 rounded-xl border border-gray-200">
                <button
                  type="button"
                  onClick={() => setActiveTab('settings')}
                  className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
                    activeTab === 'settings'
                      ? 'bg-orange-500 text-white'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  Page Settings
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('inquiries')}
                  className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition ${
                    activeTab === 'inquiries'
                      ? 'bg-orange-500 text-white'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <FiMessageSquare />
                  <span>Inquiries ({inquiries.length})</span>
                </button>
              </div>
            </div>

            {loading ? (
              <div className="bg-white rounded-2xl p-10 text-center text-gray-500">Loading...</div>
            ) : activeTab === 'inquiries' ? (
              <div className="space-y-4">
                {inquiries.length === 0 ? (
                  <div className="bg-white rounded-2xl p-12 text-center border border-gray-100">
                    <p className="text-gray-600 font-semibold">No customer messages yet</p>
                  </div>
                ) : (
                  inquiries.map((item) => (
                    <div
                      key={item._id}
                      className="bg-white rounded-2xl border border-gray-100 p-5 shadow-xs flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                    >
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-bold text-gray-900">{item.name}</h3>
                          <span className="text-xs font-bold bg-orange-100 text-orange-700 px-2.5 py-0.5 rounded-full">
                            {item.subject || 'General Inquiry'}
                          </span>
                          {item.createdAt && (
                            <span className="text-xs text-gray-400">
                              {new Date(item.createdAt).toLocaleDateString('en-IN')}
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-4 text-xs text-gray-600">
                          <span className="inline-flex items-center gap-1">
                            <FiMail className="text-orange-500" /> {item.email}
                          </span>
                          {item.phone && (
                            <span className="inline-flex items-center gap-1">
                              <FiPhone className="text-orange-500" /> {item.phone}
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-700 pt-1 whitespace-pre-line">
                          {item.message}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDeleteInquiry(item._id)}
                        className="self-start text-red-500 hover:bg-red-50 p-2 rounded-lg transition"
                        title="Delete inquiry"
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                  ))
                )}
              </div>
            ) : (
              <form onSubmit={handleSave} className="space-y-6">
                {/* 1. Basic & Contact Details */}
                <div className="bg-white rounded-2xl shadow-xs border border-gray-100 p-6 space-y-4">
                  <h2 className="text-lg font-bold text-gray-800">1. Store Contact Details</h2>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">Brand Name</label>
                      <input
                        type="text"
                        value={form.brandName}
                        onChange={(e) => setForm({ ...form, brandName: e.target.value })}
                        className="w-full border border-gray-300 rounded-xl p-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">Page Heading</label>
                      <input
                        type="text"
                        value={form.heroTitle}
                        onChange={(e) => setForm({ ...form, heroTitle: e.target.value })}
                        className="w-full border border-gray-300 rounded-xl p-2.5 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Subtitle</label>
                    <textarea
                      rows={2}
                      value={form.heroSubtitle}
                      onChange={(e) => setForm({ ...form, heroSubtitle: e.target.value })}
                      className="w-full border border-gray-300 rounded-xl p-2.5 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Store / Office Address</label>
                    <textarea
                      rows={2}
                      value={form.address}
                      onChange={(e) => setForm({ ...form, address: e.target.value })}
                      className="w-full border border-gray-300 rounded-xl p-2.5 text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">Phone Number</label>
                      <input
                        type="text"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        className="w-full border border-gray-300 rounded-xl p-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">Phone Timings</label>
                      <input
                        type="text"
                        value={form.phoneHours}
                        onChange={(e) => setForm({ ...form, phoneHours: e.target.value })}
                        className="w-full border border-gray-300 rounded-xl p-2.5 text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">Primary Email</label>
                      <input
                        type="email"
                        value={form.emailPrimary}
                        onChange={(e) => setForm({ ...form, emailPrimary: e.target.value })}
                        className="w-full border border-gray-300 rounded-xl p-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">Support Email</label>
                      <input
                        type="email"
                        value={form.emailSupport}
                        onChange={(e) => setForm({ ...form, emailSupport: e.target.value })}
                        className="w-full border border-gray-300 rounded-xl p-2.5 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Google Map Embed URL (`iframe src`)
                    </label>
                    <input
                      type="text"
                      value={form.mapEmbedUrl}
                      onChange={(e) => setForm({ ...form, mapEmbedUrl: e.target.value })}
                      className="w-full border border-gray-300 rounded-xl p-2.5 text-xs font-mono"
                    />
                  </div>
                </div>

                {/* 2. Business Hours */}
                <div className="bg-white rounded-2xl shadow-xs border border-gray-100 p-6 space-y-3">
                  <div className="flex justify-between items-center">
                    <h2 className="text-lg font-bold text-gray-800">2. Business Hours</h2>
                    <button
                      type="button"
                      onClick={() =>
                        setForm({ ...form, businessHours: [...form.businessHours, ''] })
                      }
                      className="inline-flex items-center gap-1 text-xs font-bold bg-orange-100 text-orange-700 px-3 py-1.5 rounded-lg"
                    >
                      <FiPlus /> Add Line
                    </button>
                  </div>
                  {form.businessHours.map((line, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={line}
                        onChange={(e) => {
                          const updated = [...form.businessHours];
                          updated[idx] = e.target.value;
                          setForm({ ...form, businessHours: updated });
                        }}
                        className="flex-1 border border-gray-300 rounded-xl p-2.5 text-sm"
                        placeholder="Monday - Saturday: 9:00 AM - 7:00 PM"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            businessHours: form.businessHours.filter((_, i) => i !== idx),
                          })
                        }
                        className="text-red-500 p-2"
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                  ))}
                </div>

                {/* 3. Social Media Links */}
                <div className="bg-white rounded-2xl shadow-xs border border-gray-100 p-6 space-y-4">
                  <h2 className="text-lg font-bold text-gray-800">3. Social Media Links</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">Instagram URL</label>
                      <input
                        type="text"
                        value={form.socialLinks.instagram}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            socialLinks: { ...form.socialLinks, instagram: e.target.value },
                          })
                        }
                        className="w-full border border-gray-300 rounded-xl p-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">Facebook URL</label>
                      <input
                        type="text"
                        value={form.socialLinks.facebook}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            socialLinks: { ...form.socialLinks, facebook: e.target.value },
                          })
                        }
                        className="w-full border border-gray-300 rounded-xl p-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">LinkedIn URL</label>
                      <input
                        type="text"
                        value={form.socialLinks.linkedin}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            socialLinks: { ...form.socialLinks, linkedin: e.target.value },
                          })
                        }
                        className="w-full border border-gray-300 rounded-xl p-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">Twitter / X URL</label>
                      <input
                        type="text"
                        value={form.socialLinks.twitter}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            socialLinks: { ...form.socialLinks, twitter: e.target.value },
                          })
                        }
                        className="w-full border border-gray-300 rounded-xl p-2.5 text-sm"
                      />
                    </div>
                  </div>
                </div>

                {/* 4. FAQs Editor */}
                <div className="bg-white rounded-2xl shadow-xs border border-gray-100 p-6 space-y-4">
                  <div className="flex justify-between items-center">
                    <h2 className="text-lg font-bold text-gray-800">4. Frequently Asked Questions</h2>
                    <button
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          faqs: [
                            ...form.faqs,
                            { id: `faq-${Date.now()}`, question: '', answer: '' },
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1 text-xs font-bold bg-orange-100 text-orange-700 px-3 py-1.5 rounded-lg"
                    >
                      <FiPlus /> Add FAQ
                    </button>
                  </div>

                  {form.faqs.map((faq, idx) => (
                    <div key={faq.id} className="bg-gray-50 p-4 rounded-xl space-y-2 relative">
                      <button
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            faqs: form.faqs.filter((_, i) => i !== idx),
                          })
                        }
                        className="absolute top-3 right-3 text-red-500 p-1"
                      >
                        <FiTrash2 />
                      </button>
                      <input
                        type="text"
                        value={faq.question}
                        onChange={(e) => {
                          const updated = [...form.faqs];
                          updated[idx] = { ...faq, question: e.target.value };
                          setForm({ ...form, faqs: updated });
                        }}
                        className="w-full border border-gray-300 rounded-lg p-2 text-sm font-bold pr-8"
                        placeholder="Question"
                      />
                      <textarea
                        rows={2}
                        value={faq.answer}
                        onChange={(e) => {
                          const updated = [...form.faqs];
                          updated[idx] = { ...faq, answer: e.target.value };
                          setForm({ ...form, faqs: updated });
                        }}
                        className="w-full border border-gray-300 rounded-lg p-2 text-sm"
                        placeholder="Answer"
                      />
                    </div>
                  ))}
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-bold px-6 py-3 rounded-xl shadow transition disabled:opacity-60"
                  >
                    <FiSave />
                    {saving ? 'Saving...' : 'Save Contact Page'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactManager;