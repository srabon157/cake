import React, { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { formatBDT } from '@/lib/format';
import {
  deleteCouponAdmin,
  fetchCouponsAdmin,
  upsertCouponAdmin,
} from '@/services/api';
import type { Coupon } from '@/types/database';

export function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [code, setCode] = useState('');
  const [type, setType] = useState<'percentage' | 'fixed'>('percentage');
  const [value, setValue] = useState(10);
  const [minOrder, setMinOrder] = useState(500);
  const [usageLimit, setUsageLimit] = useState<string>('');
  const [expiresAt, setExpiresAt] = useState('');

  const load = async () => {
    const data = await fetchCouponsAdmin();
    setCoupons(data);
  };

  useEffect(() => {
    void load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await upsertCouponAdmin({
      code: code.trim().toUpperCase(),
      discount_type: type,
      discount_value: Number(value),
      min_order_amount: Number(minOrder),
      usage_limit: usageLimit ? Number(usageLimit) : null,
      expires_at: expiresAt ? new Date(expiresAt).toISOString() : null,
      is_active: true,
    });
    setCode('');
    await load();
  };

  const toggleActive = async (c: Coupon) => {
    await upsertCouponAdmin({ ...c, is_active: !c.is_active });
    await load();
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this coupon?')) return;
    await deleteCouponAdmin(id);
    setCoupons((prev) => prev.filter((c) => c.id !== id));
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl sm:text-4xl font-semibold text-plum-900">
        Coupon Management
      </h1>

      <form
        onSubmit={handleCreate}
        className="editorial-card rounded-3xl p-6 bg-white grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-3 items-end text-xs"
      >
        <div>
          <label className="block font-semibold mb-1">Code *</label>
          <input
            type="text"
            required
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="SWEET10"
            className="w-full rounded-xl border border-lavender-200 px-3 py-2 uppercase"
          />
        </div>
        <div>
          <label className="block font-semibold mb-1">Type</label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as 'percentage' | 'fixed')}
            className="w-full rounded-xl border border-lavender-200 px-3 py-2"
          >
            <option value="percentage">Percentage (%)</option>
            <option value="fixed">Fixed (BDT)</option>
          </select>
        </div>
        <div>
          <label className="block font-semibold mb-1">Value *</label>
          <input
            type="number"
            required
            min={1}
            value={value}
            onChange={(e) => setValue(Number(e.target.value))}
            className="w-full rounded-xl border border-lavender-200 px-3 py-2"
          />
        </div>
        <div>
          <label className="block font-semibold mb-1">Min Order (BDT)</label>
          <input
            type="number"
            min={0}
            value={minOrder}
            onChange={(e) => setMinOrder(Number(e.target.value))}
            className="w-full rounded-xl border border-lavender-200 px-3 py-2"
          />
        </div>
        <div>
          <label className="block font-semibold mb-1">Usage Limit</label>
          <input
            type="number"
            min={1}
            value={usageLimit}
            onChange={(e) => setUsageLimit(e.target.value)}
            placeholder="Unlimited"
            className="w-full rounded-xl border border-lavender-200 px-3 py-2"
          />
        </div>
        <div>
          <label className="block font-semibold mb-1">Expires</label>
          <input
            type="date"
            value={expiresAt}
            onChange={(e) => setExpiresAt(e.target.value)}
            className="w-full rounded-xl border border-lavender-200 px-3 py-2"
          />
        </div>
        <button
          type="submit"
          className="sm:col-span-3 lg:col-span-6 inline-flex items-center justify-center gap-1.5 rounded-full bg-plum-800 py-2.5 text-xs font-semibold text-cream-50"
        >
          <Plus className="h-4 w-4" /> Create Coupon
        </button>
      </form>

      <div className="editorial-card rounded-3xl overflow-hidden bg-white">
        <table className="w-full text-left text-xs">
          <thead className="bg-lavender-50 uppercase text-plum-900">
            <tr>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Discount</th>
              <th className="px-4 py-3">Min Order</th>
              <th className="px-4 py-3">Usage</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-lavender-100">
            {coupons.map((c) => (
              <tr key={c.id}>
                <td className="px-4 py-3 font-mono font-bold text-plum-900">{c.code}</td>
                <td className="px-4 py-3">
                  {c.discount_type === 'percentage'
                    ? `${c.discount_value}%`
                    : formatBDT(c.discount_value)}
                </td>
                <td className="px-4 py-3">{formatBDT(c.min_order_amount)}</td>
                <td className="px-4 py-3">
                  {c.used_count} / {c.usage_limit ?? '∞'}
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => void toggleActive(c)}
                    className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                      c.is_active
                        ? 'bg-emerald-50 text-emerald-800'
                        : 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    {c.is_active ? 'Active' : 'Inactive'}
                  </button>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => void handleDelete(c.id)}
                    className="rounded-lg border border-rose-200 p-1.5 text-rose-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
