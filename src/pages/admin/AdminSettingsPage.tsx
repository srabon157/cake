import React, { useEffect, useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import { useStore } from '@/contexts/StoreContext';
import {
  deleteDeliveryAreaAdmin,
  fetchDeliveryAreas,
  updateWebsiteSettingsAdmin,
  upsertDeliveryAreaAdmin,
} from '@/services/api';
import { formatBDT } from '@/lib/format';
import type { DeliveryArea } from '@/types/database';

export function AdminSettingsPage() {
  const { settings, refreshStore } = useStore();
  const [form, setForm] = useState(settings);
  const [areas, setAreas] = useState<DeliveryArea[]>([]);
  const [newAreaName, setNewAreaName] = useState('');
  const [newAreaCharge, setNewAreaCharge] = useState(150);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const loadAreas = async () => {
    const data = await fetchDeliveryAreas(true);
    setAreas(data);
  };

  useEffect(() => {
    setForm(settings);
    void loadAreas();
  }, [settings]);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      await updateWebsiteSettingsAdmin({
        store_name: form.store_name,
        phone: form.phone,
        whatsapp: form.whatsapp,
        email: form.email,
        facebook_url: form.facebook_url,
        address: form.address,
        minimum_order_amount: Number(form.minimum_order_amount),
        is_store_open: form.is_store_open,
        payment_instructions: form.payment_instructions,
      });
      await refreshStore();
      setMessage('Store settings saved.');
    } finally {
      setSaving(false);
    }
  };

  const handleAddArea = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAreaName.trim()) return;
    await upsertDeliveryAreaAdmin({
      name: newAreaName.trim(),
      delivery_charge: Number(newAreaCharge),
      is_active: true,
    });
    setNewAreaName('');
    await loadAreas();
    await refreshStore();
  };

  const handleDeleteArea = async (id: string) => {
    await deleteDeliveryAreaAdmin(id);
    await loadAreas();
    await refreshStore();
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-plum-900">
          Store &amp; Delivery Settings
        </h1>
        <p className="text-xs text-plum-800/70 mt-1">
          Configure contact info, store status, payment instructions, and Dhaka delivery areas.
        </p>
      </div>

      <form onSubmit={handleSaveSettings} className="editorial-card rounded-3xl p-6 bg-white space-y-4 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-semibold mb-1">Store Name</label>
            <input
              type="text"
              value={form.store_name}
              onChange={(e) => setForm({ ...form, store_name: e.target.value })}
              className="w-full rounded-xl border border-lavender-200 px-3 py-2"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Minimum Order Amount (BDT)</label>
            <input
              type="number"
              value={form.minimum_order_amount}
              onChange={(e) =>
                setForm({ ...form, minimum_order_amount: Number(e.target.value) })
              }
              className="w-full rounded-xl border border-lavender-200 px-3 py-2"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Phone</label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full rounded-xl border border-lavender-200 px-3 py-2"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">WhatsApp</label>
            <input
              type="text"
              value={form.whatsapp}
              onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
              className="w-full rounded-xl border border-lavender-200 px-3 py-2"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-xl border border-lavender-200 px-3 py-2"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Address</label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full rounded-xl border border-lavender-200 px-3 py-2"
            />
          </div>
        </div>

        <label className="inline-flex items-center gap-2 font-semibold pt-2">
          <input
            type="checkbox"
            checked={form.is_store_open}
            onChange={(e) => setForm({ ...form, is_store_open: e.target.checked })}
          />
          Store Open for Online Orders
        </label>

        <div className="border-t border-lavender-100 pt-4 space-y-3">
          <h3 className="font-display text-xl font-semibold text-plum-900">
            Payment Instructions
          </h3>
          <div>
            <label className="block font-semibold mb-1">Cash on Delivery</label>
            <input
              type="text"
              value={form.payment_instructions.cod}
              onChange={(e) =>
                setForm({
                  ...form,
                  payment_instructions: { ...form.payment_instructions, cod: e.target.value },
                })
              }
              className="w-full rounded-xl border border-lavender-200 px-3 py-2"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">bKash Instructions</label>
            <input
              type="text"
              value={form.payment_instructions.bkash}
              onChange={(e) =>
                setForm({
                  ...form,
                  payment_instructions: { ...form.payment_instructions, bkash: e.target.value },
                })
              }
              className="w-full rounded-xl border border-lavender-200 px-3 py-2"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Nagad Instructions</label>
            <input
              type="text"
              value={form.payment_instructions.nagad}
              onChange={(e) =>
                setForm({
                  ...form,
                  payment_instructions: { ...form.payment_instructions, nagad: e.target.value },
                })
              }
              className="w-full rounded-xl border border-lavender-200 px-3 py-2"
            />
          </div>
        </div>

        {message && (
          <p className="rounded-xl bg-lavender-50 border border-lavender-200 px-3 py-2 text-plum-900">
            {message}
          </p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full bg-plum-800 px-6 py-2.5 text-xs font-semibold text-cream-50"
        >
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </form>

      {/* Dhaka Delivery Areas */}
      <div className="editorial-card rounded-3xl p-6 bg-white space-y-4 text-xs">
        <h2 className="font-display text-2xl font-semibold text-plum-900">
          Dhaka Delivery Areas &amp; Charges
        </h2>
        <form onSubmit={handleAddArea} className="flex flex-wrap gap-2">
          <input
            type="text"
            required
            value={newAreaName}
            onChange={(e) => setNewAreaName(e.target.value)}
            placeholder="Dhaka area name (e.g., Banani)"
            className="flex-1 rounded-xl border border-lavender-200 px-3 py-2"
          />
          <input
            type="number"
            required
            min={0}
            value={newAreaCharge}
            onChange={(e) => setNewAreaCharge(Number(e.target.value))}
            className="w-28 rounded-xl border border-lavender-200 px-3 py-2"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-full bg-plum-800 px-4 py-2 font-semibold text-cream-50"
          >
            <Plus className="h-4 w-4" /> Add Area
          </button>
        </form>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {areas.map((a) => (
            <div
              key={a.id}
              className="flex items-center justify-between rounded-xl border border-lavender-100 px-3 py-2"
            >
              <span>
                <strong>{a.name}</strong> — {formatBDT(a.delivery_charge)}
              </span>
              <button
                type="button"
                onClick={() => void handleDeleteArea(a.id)}
                className="text-rose-600 p-1"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
