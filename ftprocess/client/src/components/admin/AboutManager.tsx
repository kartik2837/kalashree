import React, { useEffect, useState } from 'react';
import Sidebar from '../../components/admin/Sidebar';
import Header from '../../components/admin/Header';
import apiClient, { BASE_URL } from '../../api/apiClient';
import toast from 'react-hot-toast';
import { FiSave, FiUpload, FiPlus, FiTrash2 } from 'react-icons/fi';

interface StatItem {
  id: string;
  value: string;
  label: string;
}

interface PillarItem {
  id: string;
  title: string;
  description: string;
  iconKey: 'award' | 'users' | 'clock';
}

interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  comment: string;
  rating: number;
}

const resolvePreviewUrl = (raw?: string): string => {
  const url = (raw || '').trim();
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  const cleanBase = (BASE_URL || '').replace(/\/$/, '');
  return url.startsWith('/') ? `${cleanBase}${url}` : `${cleanBase}/${url}`;
};

const AboutManager: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [form, setForm] = useState({
    badgeText: 'About Kalashree Homz',
    brandTitle: 'Kalashree Homz',
    brandHighlight: 'Comfort',
    brandTagline: 'Crafted for Every Home',
    heroImage: '',
    heroBadgeNumber: '10+',
    heroBadgeLabel: 'Home Textile Collections',
    descriptionPrimary: '',
    descriptionSecondary: '',
    missionTitle: 'Our Mission',
    missionText: '',
    visionTitle: 'Our Vision',
    visionText: '',
    ctaTitle: 'Ready to Refresh Your Home?',
    ctaSubtitle: '',
    stats: [] as StatItem[],
    pillars: [] as PillarItem[],
    testimonials: [] as TestimonialItem[],
  });

  useEffect(() => {
    const loadAbout = async () => {
      try {
        const res: any = await apiClient.get(`/about?t=${Date.now()}`);
        const data = res?.data?.about ?? res?.about ?? res?.data ?? res;
        if (data && typeof data === 'object') {
          setForm((prev) => ({
            ...prev,
            ...data,
            stats: Array.isArray(data.stats) ? data.stats : prev.stats,
            pillars: Array.isArray(data.pillars) ? data.pillars : prev.pillars,
            testimonials: Array.isArray(data.testimonials) ? data.testimonials : prev.testimonials,
          }));
        }
      } catch {
        toast.error('Failed to load About content');
      } finally {
        setLoading(false);
      }
    };
    loadAbout();
  }, []);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);

    setUploading(true);
    try {
      const res: any = await apiClient.post('/about/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const uploadedUrl = res?.data?.imageUrl ?? res?.imageUrl;
      if (uploadedUrl) {
        setForm((prev) => ({ ...prev, heroImage: uploadedUrl }));
        toast.success('Image uploaded!');
      }
    } catch {
      toast.error('Image upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiClient.put('/about', form);
      toast.success('About page updated successfully!');
    } catch {
      toast.error('Failed to save About page');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1 md:ml-64">
        <Header />
        <div className="p-6 bg-gray-50 min-h-screen">
          <div className="max-w-5xl mx-auto">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div>
                <h1 className="text-2xl font-bold text-gray-800">About Page Manager</h1>
                <p className="text-sm text-gray-500">
                  Update side image, Kalashree Homz story, stats, and mission/vision
                </p>
              </div>
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-bold px-5 py-2.5 rounded-xl shadow transition disabled:opacity-60"
              >
                <FiSave />
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>

            {loading ? (
              <div className="bg-white rounded-2xl p-10 text-center text-gray-500">Loading...</div>
            ) : (
              <form onSubmit={handleSave} className="space-y-6">
                {/* Side Image & Hero Text */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
                  <h2 className="text-lg font-bold text-gray-800">1. Side Image &amp; Main Heading</h2>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                    <div className="space-y-3">
                      <label className="block text-xs font-bold text-gray-700">
                        Upload Side Image
                      </label>
                      <label className="flex items-center justify-center gap-2 border-2 border-dashed border-orange-300 bg-orange-50/50 hover:bg-orange-50 rounded-xl p-4 cursor-pointer text-sm font-bold text-orange-700 transition">
                        <FiUpload />
                        <span>{uploading ? 'Uploading...' : 'Choose Image File'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          className="hidden"
                        />
                      </label>

                      <input
                        type="text"
                        value={form.heroImage}
                        onChange={(e) => setForm({ ...form, heroImage: e.target.value })}
                        placeholder="/uploads/about-image.png or https://..."
                        className="w-full border border-gray-300 rounded-xl p-2.5 text-xs font-mono"
                      />

                      {form.heroImage && (
                        <img
                          src={resolvePreviewUrl(form.heroImage)}
                          alt="Preview"
                          className="w-full h-48 object-cover rounded-xl border border-gray-200"
                        />
                      )}
                    </div>

                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">Badge Text</label>
                        <input
                          type="text"
                          value={form.badgeText}
                          onChange={(e) => setForm({ ...form, badgeText: e.target.value })}
                          className="w-full border border-gray-300 rounded-xl p-2.5 text-sm"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-bold text-gray-700 mb-1">Brand Title</label>
                          <input
                            type="text"
                            value={form.brandTitle}
                            onChange={(e) => setForm({ ...form, brandTitle: e.target.value })}
                            className="w-full border border-gray-300 rounded-xl p-2.5 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-gray-700 mb-1">Highlight Word</label>
                          <input
                            type="text"
                            value={form.brandHighlight}
                            onChange={(e) => setForm({ ...form, brandHighlight: e.target.value })}
                            className="w-full border border-gray-300 rounded-xl p-2.5 text-sm"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">Tagline</label>
                        <input
                          type="text"
                          value={form.brandTagline}
                          onChange={(e) => setForm({ ...form, brandTagline: e.target.value })}
                          className="w-full border border-gray-300 rounded-xl p-2.5 text-sm"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-bold text-gray-700 mb-1">Image Badge Number</label>
                          <input
                            type="text"
                            value={form.heroBadgeNumber}
                            onChange={(e) => setForm({ ...form, heroBadgeNumber: e.target.value })}
                            className="w-full border border-gray-300 rounded-xl p-2.5 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-gray-700 mb-1">Image Badge Label</label>
                          <input
                            type="text"
                            value={form.heroBadgeLabel}
                            onChange={(e) => setForm({ ...form, heroBadgeLabel: e.target.value })}
                            className="w-full border border-gray-300 rounded-xl p-2.5 text-sm"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Primary Description
                    </label>
                    <textarea
                      rows={3}
                      value={form.descriptionPrimary}
                      onChange={(e) => setForm({ ...form, descriptionPrimary: e.target.value })}
                      className="w-full border border-gray-300 rounded-xl p-3 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Secondary Description
                    </label>
                    <textarea
                      rows={2}
                      value={form.descriptionSecondary}
                      onChange={(e) => setForm({ ...form, descriptionSecondary: e.target.value })}
                      className="w-full border border-gray-300 rounded-xl p-3 text-sm"
                    />
                  </div>
                </div>

                {/* Mission & Vision */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-gray-700">Mission Title</label>
                    <input
                      type="text"
                      value={form.missionTitle}
                      onChange={(e) => setForm({ ...form, missionTitle: e.target.value })}
                      className="w-full border border-gray-300 rounded-xl p-2.5 text-sm"
                    />
                    <label className="block text-xs font-bold text-gray-700">Mission Content</label>
                    <textarea
                      rows={3}
                      value={form.missionText}
                      onChange={(e) => setForm({ ...form, missionText: e.target.value })}
                      className="w-full border border-gray-300 rounded-xl p-2.5 text-sm"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-gray-700">Vision Title</label>
                    <input
                      type="text"
                      value={form.visionTitle}
                      onChange={(e) => setForm({ ...form, visionTitle: e.target.value })}
                      className="w-full border border-gray-300 rounded-xl p-2.5 text-sm"
                    />
                    <label className="block text-xs font-bold text-gray-700">Vision Content</label>
                    <textarea
                      rows={3}
                      value={form.visionText}
                      onChange={(e) => setForm({ ...form, visionText: e.target.value })}
                      className="w-full border border-gray-300 rounded-xl p-2.5 text-sm"
                    />
                  </div>
                </div>

                {/* Stats Editor */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
                  <div className="flex justify-between items-center">
                    <h2 className="text-lg font-bold text-gray-800">2. Highlight Stats</h2>
                    <button
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          stats: [
                            ...form.stats,
                            { id: `s-${Date.now()}`, value: '100+', label: 'New Stat' },
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1 text-xs font-bold bg-orange-100 text-orange-700 px-3 py-1.5 rounded-lg"
                    >
                      <FiPlus /> Add Stat
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {form.stats.map((st, idx) => (
                      <div key={st.id} className="flex items-center gap-2 bg-gray-50 p-2.5 rounded-xl">
                        <input
                          type="text"
                          value={st.value}
                          onChange={(e) => {
                            const updated = [...form.stats];
                            updated[idx] = { ...st, value: e.target.value };
                            setForm({ ...form, stats: updated });
                          }}
                          className="w-28 border border-gray-300 rounded-lg p-2 text-sm font-bold"
                          placeholder="5,000+"
                        />
                        <input
                          type="text"
                          value={st.label}
                          onChange={(e) => {
                            const updated = [...form.stats];
                            updated[idx] = { ...st, label: e.target.value };
                            setForm({ ...form, stats: updated });
                          }}
                          className="flex-1 border border-gray-300 rounded-lg p-2 text-sm"
                          placeholder="Happy Homes"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setForm({
                              ...form,
                              stats: form.stats.filter((_, i) => i !== idx),
                            })
                          }
                          className="text-red-500 p-1.5"
                        >
                          <FiTrash2 />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-bold px-6 py-3 rounded-xl shadow transition disabled:opacity-60"
                  >
                    <FiSave />
                    {saving ? 'Saving...' : 'Save About Page'}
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

export default AboutManager;