import React, { useEffect, useState } from 'react';
import { Edit2, Plus, Trash2, Upload, X } from 'lucide-react';
import { formatBDT, slugify } from '@/lib/format';
import {
  deleteProductAdmin,
  fetchCategories,
  fetchProducts,
  uploadImageToStorage,
  upsertProductAdmin,
} from '@/services/api';
import type { Category, Product, ProductSize } from '@/types/database';

const EMPTY_FORM = {
  id: '',
  category_id: '',
  name: '',
  slug: '',
  short_description: '',
  description: '',
  base_price: 1500,
  discount_price: '' as string | number,
  images: [] as string[],
  sizesText: '1 Pound:0, 2 Pounds:1100, 3 Pounds:2200',
  flavorsText: 'Vanilla Bean, Belgian Chocolate',
  is_available: true,
  is_featured: false,
  is_best_seller: false,
  is_published: true,
};

export function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<typeof EMPTY_FORM | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const [p, c] = await Promise.all([
        fetchProducts({ includeUnpublished: true }),
        fetchCategories(true),
      ]);
      setProducts(p);
      setCategories(c);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const openEdit = (p?: Product) => {
    if (!p) {
      setEditing({ ...EMPTY_FORM, category_id: categories[0]?.id || '' });
      return;
    }
    setEditing({
      id: p.id,
      category_id: p.category_id || '',
      name: p.name,
      slug: p.slug,
      short_description: p.short_description || '',
      description: p.description || '',
      base_price: p.base_price,
      discount_price: p.discount_price ?? '',
      images: p.images || [],
      sizesText: (p.sizes || []).map((s) => `${s.label}:${s.price_delta}`).join(', '),
      flavorsText: (p.flavors || []).join(', '),
      is_available: p.is_available,
      is_featured: p.is_featured,
      is_best_seller: p.is_best_seller,
      is_published: p.is_published,
    });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length || !editing) return;
    setUploading(true);
    try {
      const remaining = Math.max(0, 6 - editing.images.length);
      const selected = files.slice(0, remaining);
      if (selected.length === 0) {
        window.alert('Maximum 6 images allowed per cake.');
        return;
      }
      const uploadedUrls: string[] = [];
      for (const file of selected) {
        const url = await uploadImageToStorage('product-images', file);
        uploadedUrls.push(url);
      }
      setEditing((prev) =>
        prev ? { ...prev, images: [...prev.images, ...uploadedUrls] } : prev
      );
    } catch (err) {
      window.alert(err instanceof Error ? err.message : 'Image upload failed. Please try again.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const sizes: ProductSize[] = editing.sizesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .map((entry) => {
          const [label, delta] = entry.split(':');
          return { label: label.trim(), price_delta: Number(delta || 0) };
        });

      const flavors = editing.flavorsText
        .split(',')
        .map((f) => f.trim())
        .filter(Boolean);

      await upsertProductAdmin({
        id: editing.id || undefined,
        category_id: editing.category_id || null,
        name: editing.name.trim(),
        slug: editing.slug.trim() || slugify(editing.name),
        short_description: editing.short_description,
        description: editing.description,
        base_price: Number(editing.base_price),
        discount_price:
          editing.discount_price === '' ? null : Number(editing.discount_price),
        images: editing.images,
        sizes,
        flavors,
        is_available: editing.is_available,
        is_featured: editing.is_featured,
        is_best_seller: editing.is_best_seller,
        is_published: editing.is_published,
      });
      setEditing(null);
      await load();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Delete "${name}"?`)) return;
    await deleteProductAdmin(id);
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-plum-900">
            Product Management
          </h1>
          <p className="text-xs text-plum-800/70 mt-1">
            Add, edit, publish, and price cakes shown on the public storefront.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openEdit()}
          className="inline-flex items-center gap-2 rounded-full bg-plum-800 px-5 py-2.5 text-xs font-semibold text-cream-50"
        >
          <Plus className="h-4 w-4" /> Add New Cake
        </button>
      </div>

      {editing && (
        <form
          onSubmit={handleSave}
          className="editorial-card rounded-3xl p-6 space-y-4 bg-white"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-semibold text-plum-900">
              {editing.id ? 'Edit Cake' : 'Add New Cake'}
            </h2>
            <button type="button" onClick={() => setEditing(null)}>
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-semibold mb-1">Cake Name *</label>
              <input
                type="text"
                required
                value={editing.name}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    name: e.target.value,
                    slug: editing.id ? editing.slug : slugify(e.target.value),
                  })
                }
                className="w-full rounded-xl border border-lavender-200 px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">URL Slug *</label>
              <input
                type="text"
                required
                value={editing.slug}
                onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                className="w-full rounded-xl border border-lavender-200 px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Category</label>
              <select
                value={editing.category_id}
                onChange={(e) => setEditing({ ...editing, category_id: e.target.value })}
                className="w-full rounded-xl border border-lavender-200 px-3 py-2"
              >
                <option value="">Uncategorized</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Base Price (BDT) *</label>
              <input
                type="number"
                required
                min={0}
                value={editing.base_price}
                onChange={(e) => setEditing({ ...editing, base_price: Number(e.target.value) })}
                className="w-full rounded-xl border border-lavender-200 px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Discount Price (Optional)</label>
              <input
                type="number"
                min={0}
                value={editing.discount_price}
                onChange={(e) => setEditing({ ...editing, discount_price: e.target.value })}
                className="w-full rounded-xl border border-lavender-200 px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Sizes (Label:Delta)</label>
              <input
                type="text"
                value={editing.sizesText}
                onChange={(e) => setEditing({ ...editing, sizesText: e.target.value })}
                className="w-full rounded-xl border border-lavender-200 px-3 py-2"
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block font-semibold mb-1">Flavors (comma-separated)</label>
              <input
                type="text"
                value={editing.flavorsText}
                onChange={(e) => setEditing({ ...editing, flavorsText: e.target.value })}
                className="w-full rounded-xl border border-lavender-200 px-3 py-2"
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block font-semibold mb-1">Short Description</label>
              <input
                type="text"
                value={editing.short_description}
                onChange={(e) => setEditing({ ...editing, short_description: e.target.value })}
                className="w-full rounded-xl border border-lavender-200 px-3 py-2"
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block font-semibold mb-1">Full Description</label>
              <textarea
                rows={3}
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className="w-full rounded-xl border border-lavender-200 px-3 py-2"
              />
            </div>
          </div>

          {/* Images */}
          <div className="space-y-2 text-xs">
            <label className="block font-semibold">
              Product Images ({editing.images.length}/6) — Upload up to 6 photos for the cake preview gallery
            </label>
            <div className="flex flex-wrap items-center gap-3">
              {editing.images.map((url, idx) => (
                <div key={idx} className="relative h-20 w-20 rounded-xl overflow-hidden border">
                  <img src={url} alt="" className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() =>
                      setEditing({
                        ...editing,
                        images: editing.images.filter((_, i) => i !== idx),
                      })
                    }
                    className="absolute top-1 right-1 rounded-full bg-rose-600 p-0.5 text-white"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
              {editing.images.length < 6 && (
                <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl border border-dashed border-lavender-300 px-4 py-3 font-semibold text-plum-900 hover:bg-lavender-50">
                  <Upload className="h-4 w-4" />
                  {uploading ? 'Uploading...' : 'Upload Image(s)'}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-5 text-xs font-semibold pt-2">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={editing.is_available}
                onChange={(e) => setEditing({ ...editing, is_available: e.target.checked })}
              />
              Available / In Stock
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={editing.is_featured}
                onChange={(e) => setEditing({ ...editing, is_featured: e.target.checked })}
              />
              Featured
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={editing.is_best_seller}
                onChange={(e) => setEditing({ ...editing, is_best_seller: e.target.checked })}
              />
              Best Seller
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={editing.is_published}
                onChange={(e) => setEditing({ ...editing, is_published: e.target.checked })}
              />
              Published
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-plum-800 px-6 py-2.5 text-xs font-semibold text-cream-50 hover:bg-plum-900 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Cake'}
          </button>
        </form>
      )}

      {/* Products Table */}
      <div className="editorial-card rounded-3xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-lavender-50 text-plum-900 uppercase">
              <tr>
                <th className="px-4 py-3">Cake</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-lavender-100 bg-white">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center">
                    Loading products...
                  </td>
                </tr>
              ) : (
                products.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3 flex items-center gap-3">
                      <img
                        src={p.images?.[0] || '/images/editorial-atelier.jpg'}
                        alt={p.name}
                        className="h-11 w-11 rounded-xl object-cover"
                      />
                      <div>
                        <p className="font-bold text-plum-900">{p.name}</p>
                        <p className="text-[11px] text-plum-800/60">{p.slug}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3">{p.category?.name || '-'}</td>
                    <td className="px-4 py-3 font-semibold">
                      {formatBDT(p.discount_price ?? p.base_price)}
                    </td>
                    <td className="px-4 py-3 space-x-1">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          p.is_published
                            ? 'bg-emerald-50 text-emerald-800'
                            : 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {p.is_published ? 'Published' : 'Draft'}
                      </span>
                      {!p.is_available && (
                        <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[11px] text-rose-700">
                          Sold Out
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        className="inline-flex items-center gap-1 rounded-lg bg-lavender-100 px-2.5 py-1.5 font-semibold text-plum-900"
                      >
                        <Edit2 className="h-3.5 w-3.5" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(p.id, p.name)}
                        className="inline-flex items-center rounded-lg border border-rose-200 px-2 py-1.5 text-rose-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
