import React, { useEffect, useState } from 'react';
import { Edit2, Plus, Trash2, Upload } from 'lucide-react';
import { slugify } from '@/lib/format';
import {
  deleteCategoryAdmin,
  fetchCategories,
  uploadImageToStorage,
  upsertCategoryAdmin,
} from '@/services/api';
import { useStore } from '@/contexts/StoreContext';
import type { Category } from '@/types/database';

export function AdminCategoriesPage() {
  const { refreshStore } = useStore();
  const [categories, setCategories] = useState<Category[]>([]);
  const [editing, setEditing] = useState<Partial<Category> | null>(null);

  const load = async () => {
    const data = await fetchCategories(true);
    setCategories(data);
  };

  useEffect(() => {
    void load();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing?.name) return;
    await upsertCategoryAdmin({
      ...editing,
      slug: editing.slug || slugify(editing.name),
    });
    setEditing(null);
    await load();
    await refreshStore();
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    const url = await uploadImageToStorage('product-images', file);
    setEditing({ ...editing, image_url: url });
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Delete category "${name}"?`)) return;
    await deleteCategoryAdmin(id);
    await load();
    await refreshStore();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-plum-900">
          Category Management
        </h1>
        <button
          type="button"
          onClick={() => setEditing({ name: '', slug: '', is_visible: true, sort_order: 0 })}
          className="inline-flex items-center gap-2 rounded-full bg-plum-800 px-5 py-2.5 text-xs font-semibold text-cream-50"
        >
          <Plus className="h-4 w-4" /> Add Category
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="editorial-card rounded-3xl p-6 space-y-4 bg-white text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-semibold mb-1">Category Name *</label>
              <input
                type="text"
                required
                value={editing.name || ''}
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
              <label className="block font-semibold mb-1">Slug *</label>
              <input
                type="text"
                required
                value={editing.slug || ''}
                onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                className="w-full rounded-xl border border-lavender-200 px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Sort Order</label>
              <input
                type="number"
                value={editing.sort_order ?? 0}
                onChange={(e) => setEditing({ ...editing, sort_order: Number(e.target.value) })}
                className="w-full rounded-xl border border-lavender-200 px-3 py-2"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block font-semibold mb-1">Description</label>
              <input
                type="text"
                value={editing.description || ''}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className="w-full rounded-xl border border-lavender-200 px-3 py-2"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl border border-lavender-300 px-3 py-2 font-semibold">
              <Upload className="h-4 w-4" /> Upload Category Image
              <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
            </label>
            <label className="inline-flex items-center gap-2 font-semibold">
              <input
                type="checkbox"
                checked={editing.is_visible ?? true}
                onChange={(e) => setEditing({ ...editing, is_visible: e.target.checked })}
              />
              Visible on Storefront
            </label>
          </div>

          <div className="flex gap-2">
            <button type="submit" className="rounded-full bg-plum-800 px-5 py-2 text-cream-50 font-semibold">
              Save Category
            </button>
            <button type="button" onClick={() => setEditing(null)} className="rounded-full border px-5 py-2">
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((c) => (
          <div key={c.id} className="editorial-card rounded-3xl p-4 flex items-center gap-4 bg-white">
            <img
              src={c.image_url || '/images/editorial-atelier.jpg'}
              alt={c.name}
              className="h-16 w-16 rounded-2xl object-cover shrink-0"
            />
            <div className="flex-1 min-w-0">
              <p className="font-bold text-plum-900 truncate">{c.name}</p>
              <p className="text-[11px] text-plum-800/60">
                {c.is_visible ? 'Visible' : 'Hidden'} · Order {c.sort_order}
              </p>
            </div>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setEditing(c)}
                className="rounded-lg bg-lavender-100 p-2 text-plum-900"
              >
                <Edit2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => void handleDelete(c.id, c.name)}
                className="rounded-lg border border-rose-200 p-2 text-rose-700"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
