import React, { useEffect, useState } from 'react';
import { Save, Upload } from 'lucide-react';
import { useStore } from '@/contexts/StoreContext';
import { updateWebsiteSettingsAdmin, uploadImageToStorage } from '@/services/api';

export function AdminWebsiteContentPage() {
  const { settings, refreshStore } = useStore();
  const [form, setForm] = useState(settings);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await uploadImageToStorage('brand-assets', file);
    setForm((prev) => ({ ...prev, logo_url: url }));
  };

  const handleHeroImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await uploadImageToStorage('hero-assets', file);
    setForm((prev) => ({ ...prev, hero_images: [url] }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      await updateWebsiteSettingsAdmin({
        logo_url: form.logo_url,
        hero_images: form.hero_images,
        hero_title: form.hero_title,
        hero_subtitle: form.hero_subtitle,
        hero_cta_primary: form.hero_cta_primary,
        hero_cta_secondary: form.hero_cta_secondary,
        promo_banner_title: form.promo_banner_title,
        promo_banner_subtitle: form.promo_banner_subtitle,
        promo_banner_active: form.promo_banner_active,
        about_title: form.about_title,
        about_content: form.about_content,
        phone: form.phone,
        whatsapp: form.whatsapp,
        email: form.email,
        facebook_url: form.facebook_url,
        delivery_policy: form.delivery_policy,
        footer_text: form.footer_text,
      });
      await refreshStore();
      setMessage('Website content updated and published live.');
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Unable to save content.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-plum-900">
          Website Content Manager
        </h1>
        <p className="text-xs text-plum-800/70 mt-1">
          Edit hero headlines, logo, promotional banners, About Us, and footer copy without touching code.
        </p>
      </div>

      <div className="editorial-card rounded-3xl p-6 bg-white space-y-4 text-xs">
        <h2 className="font-display text-2xl font-semibold text-plum-900">Brand &amp; Hero</h2>
        <div className="flex flex-wrap items-center gap-6">
          <div className="flex items-center gap-4">
            <img
              src={form.logo_url}
              alt="Logo"
              className="h-16 w-16 rounded-full object-cover border border-lavender-200"
            />
            <label className="cursor-pointer inline-flex items-center gap-2 rounded-full border border-lavender-300 px-4 py-2 font-semibold">
              <Upload className="h-4 w-4" /> Upload New Logo
              <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
            </label>
          </div>

          <div className="flex items-center gap-4">
            <img
              src={form.hero_images?.[0] || '/images/hero-cake.jpg'}
              alt="Hero Rotating Image"
              className="h-16 w-16 rounded-full object-cover border border-lavender-200"
            />
            <label className="cursor-pointer inline-flex items-center gap-2 rounded-full border border-lavender-300 px-4 py-2 font-semibold">
              <Upload className="h-4 w-4" /> Upload Hero Rotating Image
              <input type="file" accept="image/*" onChange={handleHeroImageUpload} className="hidden" />
            </label>
          </div>
        </div>

        <div>
          <label className="block font-semibold mb-1">Homepage Hero Title</label>
          <input
            type="text"
            value={form.hero_title}
            onChange={(e) => setForm({ ...form, hero_title: e.target.value })}
            className="w-full rounded-xl border border-lavender-200 px-3 py-2"
          />
        </div>

        <div>
          <label className="block font-semibold mb-1">Homepage Subtitle</label>
          <textarea
            rows={2}
            value={form.hero_subtitle}
            onChange={(e) => setForm({ ...form, hero_subtitle: e.target.value })}
            className="w-full rounded-xl border border-lavender-200 px-3 py-2"
          />
        </div>
      </div>

      <div className="editorial-card rounded-3xl p-6 bg-white space-y-4 text-xs">
        <h2 className="font-display text-2xl font-semibold text-plum-900">
          Promotional Banner &amp; About Us
        </h2>
        <label className="inline-flex items-center gap-2 font-semibold">
          <input
            type="checkbox"
            checked={form.promo_banner_active}
            onChange={(e) => setForm({ ...form, promo_banner_active: e.target.checked })}
          />
          Show Special Offer Banner on Homepage
        </label>
        <div>
          <label className="block font-semibold mb-1">Promo Banner Title</label>
          <input
            type="text"
            value={form.promo_banner_title}
            onChange={(e) => setForm({ ...form, promo_banner_title: e.target.value })}
            className="w-full rounded-xl border border-lavender-200 px-3 py-2"
          />
        </div>
        <div>
          <label className="block font-semibold mb-1">About Us Title</label>
          <input
            type="text"
            value={form.about_title}
            onChange={(e) => setForm({ ...form, about_title: e.target.value })}
            className="w-full rounded-xl border border-lavender-200 px-3 py-2"
          />
        </div>
        <div>
          <label className="block font-semibold mb-1">About Us Content</label>
          <textarea
            rows={4}
            value={form.about_content}
            onChange={(e) => setForm({ ...form, about_content: e.target.value })}
            className="w-full rounded-xl border border-lavender-200 px-3 py-2"
          />
        </div>
        <div>
          <label className="block font-semibold mb-1">Delivery Policy</label>
          <input
            type="text"
            value={form.delivery_policy}
            onChange={(e) => setForm({ ...form, delivery_policy: e.target.value })}
            className="w-full rounded-xl border border-lavender-200 px-3 py-2"
          />
        </div>
        <div>
          <label className="block font-semibold mb-1">Footer Text</label>
          <input
            type="text"
            value={form.footer_text}
            onChange={(e) => setForm({ ...form, footer_text: e.target.value })}
            className="w-full rounded-xl border border-lavender-200 px-3 py-2"
          />
        </div>
      </div>

      {message && (
        <p className="rounded-xl bg-lavender-50 border border-lavender-200 px-4 py-2.5 text-xs text-plum-900">
          {message}
        </p>
      )}

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 rounded-full bg-plum-800 px-7 py-3 text-xs font-semibold text-cream-50 hover:bg-plum-900 disabled:opacity-50"
      >
        <Save className="h-4 w-4" />
        {saving ? 'Publishing...' : 'Save & Publish Content'}
      </button>
    </form>
  );
}
