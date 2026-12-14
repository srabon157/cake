import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, MapPin, ShieldCheck } from 'lucide-react';
import { Seo } from '@/components/common/Seo';
import { useCart } from '@/contexts/CartContext';
import { useStore } from '@/contexts/StoreContext';
import { formatBDT } from '@/lib/format';
import { placeCakeOrder } from '@/services/api';
import type { PaymentMethod } from '@/types/database';

const TIME_SLOTS = [
  '11:00 AM – 1:00 PM',
  '2:00 PM – 4:00 PM',
  '5:00 PM – 7:00 PM',
  '7:30 PM – 9:30 PM',
];

export function CheckoutPage() {
  const { settings, deliveryAreas } = useStore();
  const { items, subtotal, appliedCoupon, clearCart } = useCart();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [address, setAddress] = useState('');
  const [areaName, setAreaName] = useState('');
  const [deliveryDate, setDeliveryDate] = useState(
    items.find((i) => i.delivery_date)?.delivery_date || ''
  );
  const [deliveryTime, setDeliveryTime] = useState(
    items.find((i) => i.delivery_time)?.delivery_time || TIME_SLOTS[1]
  );
  const [orderNotes, setOrderNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [paymentRef, setPaymentRef] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedArea = useMemo(
    () => deliveryAreas.find((a) => a.name === areaName) || null,
    [deliveryAreas, areaName]
  );

  const isOutsideDhaka = areaName === '__outside_dhaka__';
  const deliveryCharge = selectedArea ? Number(selectedArea.delivery_charge) : 0;
  const discount = appliedCoupon?.valid ? Number(appliedCoupon.discount_amount || 0) : 0;
  const finalTotal = Math.max(0, subtotal - discount) + deliveryCharge;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (items.length === 0) {
      setError('Your cart is empty.');
      return;
    }
    if (isOutsideDhaka || !selectedArea) {
      setError('We currently deliver cakes only within Dhaka. Please select a supported Dhaka area.');
      return;
    }

    setSubmitting(true);
    try {
      const receipt = await placeCakeOrder({
        customer_name: fullName.trim(),
        customer_phone: mobile.trim(),
        customer_whatsapp: whatsapp.trim(),
        delivery_address: address.trim(),
        delivery_area: selectedArea.name,
        delivery_date: deliveryDate,
        delivery_time: deliveryTime,
        order_notes: orderNotes.trim() || undefined,
        payment_method: paymentMethod,
        payment_reference: paymentRef.trim() || undefined,
        coupon_code: appliedCoupon?.valid ? appliedCoupon.code : undefined,
        items: items.map((item) => ({
          item_type: 'standard' as const,
          product_id: item.product_id,
          cake_name: item.cake_name,
          cake_size: item.cake_size,
          cake_flavor: item.cake_flavor,
          quantity: item.quantity,
          cake_message: item.cake_message,
          custom_instructions: item.custom_instructions,
          delivery_date: item.delivery_date || deliveryDate,
        })),
      });

      clearCart();
      navigate('/order-success', { state: { receipt } });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to place order. Please check your details.');
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-4xl text-plum-900">Your Cart is Empty</h1>
        <p className="text-sm text-plum-800/75">
          Add a cake before proceeding to checkout.
        </p>
        <Link
          to="/cakes"
          className="inline-block rounded-full bg-plum-800 px-6 py-3 text-xs font-semibold text-cream-50"
        >
          Browse Cakes
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
      <Seo title="Checkout" />

      <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-plum-900">
            Dhaka Checkout
          </h1>
          <p className="mt-1 text-sm text-plum-800/75">
            Freshly baked and hand-delivered across Dhaka city.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full bg-lavender-100 border border-lavender-300 px-4 py-2 text-xs font-semibold text-plum-900">
          <MapPin className="h-4 w-4 text-lavender-600" />
          {settings.delivery_policy}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 editorial-card rounded-3xl p-6 sm:p-8 space-y-5">
          <h2 className="font-display text-2xl font-semibold text-plum-900">
            Customer &amp; Delivery Details
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-plum-900 mb-1">
                Customer Full Name *
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g., Nusrat Jahan"
                className="w-full rounded-xl border border-lavender-200 bg-white px-3.5 py-2.5 text-sm focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-plum-900 mb-1">
                Mobile Number *
              </label>
              <input
                type="tel"
                required
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="01XXXXXXXXX"
                className="w-full rounded-xl border border-lavender-200 bg-white px-3.5 py-2.5 text-sm focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-plum-900 mb-1">
                WhatsApp Number *
              </label>
              <input
                type="tel"
                required
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="01XXXXXXXXX"
                className="w-full rounded-xl border border-lavender-200 bg-white px-3.5 py-2.5 text-sm focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-plum-900 mb-1">
                Dhaka Delivery Area *
              </label>
              <select
                required
                value={areaName}
                onChange={(e) => setAreaName(e.target.value)}
                className="w-full rounded-xl border border-lavender-200 bg-white px-3.5 py-2.5 text-sm focus:outline-none"
              >
                <option value="">Select your Dhaka area...</option>
                {deliveryAreas.map((area) => (
                  <option key={area.id} value={area.name}>
                    {area.name} — Delivery {formatBDT(area.delivery_charge, settings.currency_symbol)}
                  </option>
                ))}
                <option value="__outside_dhaka__">Outside Dhaka (Not Supported)</option>
              </select>
              {isOutsideDhaka && (
                <div className="mt-2 flex items-center gap-2 rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-800">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>
                    We currently deliver cakes only within Dhaka. Normal delivery orders outside Dhaka cannot be completed.
                  </span>
                </div>
              )}
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-plum-900 mb-1">
                Complete Delivery Address *
              </label>
              <textarea
                required
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House, Road, Block/Sector, Flat number, Landmark..."
                className="w-full rounded-xl border border-lavender-200 bg-white px-3.5 py-2.5 text-sm focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-plum-900 mb-1">
                Delivery Date *
              </label>
              <input
                type="date"
                required
                min={new Date().toISOString().split('T')[0]}
                value={deliveryDate}
                onChange={(e) => setDeliveryDate(e.target.value)}
                className="w-full rounded-xl border border-lavender-200 bg-white px-3.5 py-2.5 text-sm focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-plum-900 mb-1">
                Delivery Time Slot *
              </label>
              <select
                required
                value={deliveryTime}
                onChange={(e) => setDeliveryTime(e.target.value)}
                className="w-full rounded-xl border border-lavender-200 bg-white px-3.5 py-2.5 text-sm focus:outline-none"
              >
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-plum-900 mb-1">
                Order Notes (Optional)
              </label>
              <textarea
                rows={2}
                value={orderNotes}
                onChange={(e) => setOrderNotes(e.target.value)}
                placeholder="Gate instructions, surprise delivery note..."
                className="w-full rounded-xl border border-lavender-200 bg-white px-3.5 py-2.5 text-sm focus:outline-none"
              />
            </div>
          </div>

          {/* Payment Method */}
          <div className="border-t border-lavender-100 pt-5 space-y-3">
            <h3 className="font-display text-2xl font-semibold text-plum-900">Payment Method</h3>
            <div className="grid grid-cols-3 gap-2.5">
              {(['cod', 'bkash', 'nagad'] as PaymentMethod[]).map((method) => (
                <button
                  key={method}
                  type="button"
                  onClick={() => setPaymentMethod(method)}
                  className={`rounded-2xl border py-3 text-xs font-semibold uppercase transition ${
                    paymentMethod === method
                      ? 'border-plum-800 bg-plum-800 text-cream-50'
                      : 'border-lavender-200 bg-white text-plum-900 hover:bg-lavender-50'
                  }`}
                >
                  {method === 'cod' ? 'Cash on Delivery' : method}
                </button>
              ))}
            </div>

            <div className="rounded-2xl bg-lavender-50 border border-lavender-200 p-4 text-xs text-plum-900">
              {settings.payment_instructions[paymentMethod]}
            </div>

            {(paymentMethod === 'bkash' || paymentMethod === 'nagad') && (
              <div>
                <label className="block text-xs font-semibold text-plum-900 mb-1">
                  Transaction ID / Sender Number (Optional)
                </label>
                <input
                  type="text"
                  value={paymentRef}
                  onChange={(e) => setPaymentRef(e.target.value)}
                  placeholder="Enter TrxID or sender digits if paid"
                  className="w-full rounded-xl border border-lavender-200 bg-white px-3.5 py-2 text-sm focus:outline-none"
                />
              </div>
            )}
          </div>
        </div>

        {/* Summary */}
        <aside className="lg:col-span-5 editorial-card rounded-3xl p-6 sm:p-7 space-y-5 sticky top-28">
          <h2 className="font-display text-2xl font-semibold text-plum-900">Order Summary</h2>

          <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
            {items.map((item) => (
              <div key={item.cart_id} className="flex justify-between text-sm">
                <div>
                  <p className="font-semibold text-plum-900">
                    {item.cake_name} × {item.quantity}
                  </p>
                  <p className="text-xs text-plum-800/70">
                    {item.cake_size} · {item.cake_flavor}
                  </p>
                </div>
                <span className="font-semibold text-plum-900">
                  {formatBDT(item.unit_price * item.quantity, settings.currency_symbol)}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-2 border-t border-lavender-100 pt-4 text-sm">
            <div className="flex justify-between">
              <span className="text-plum-800/75">Subtotal</span>
              <span>{formatBDT(subtotal, settings.currency_symbol)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-plum-800/75">Dhaka Delivery Charge</span>
              <span>
                {selectedArea
                  ? formatBDT(deliveryCharge, settings.currency_symbol)
                  : 'Select area'}
              </span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount ({appliedCoupon?.code})</span>
                <span>-{formatBDT(discount, settings.currency_symbol)}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-lavender-100 pt-3 text-lg font-bold text-plum-900">
              <span>Final Total</span>
              <span>{formatBDT(finalTotal, settings.currency_symbol)}</span>
            </div>
          </div>

          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs text-rose-800">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || isOutsideDhaka}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-plum-800 py-3.5 text-sm font-semibold text-cream-50 hover:bg-plum-900 disabled:opacity-50 transition shadow-lg"
          >
            <CheckCircle2 className="h-4 w-4" />
            {submitting ? 'Confirming Order...' : 'Place Cake Order'}
          </button>

          <p className="flex items-center justify-center gap-1.5 text-[11px] text-plum-800/65">
            <ShieldCheck className="h-3.5 w-3.5 text-lavender-600" />
            Encrypted &amp; verified Dhaka order placement
          </p>
        </aside>
      </form>
    </div>
  );
}
