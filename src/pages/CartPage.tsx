import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2, X } from 'lucide-react';
import { Seo } from '@/components/common/Seo';
import { useCart } from '@/contexts/CartContext';
import { useStore } from '@/contexts/StoreContext';
import { formatBDT } from '@/lib/format';

export function CartPage() {
  const { settings } = useStore();
  const {
    items,
    subtotal,
    appliedCoupon,
    couponLoading,
    updateQuantity,
    updateItemOptions,
    removeItem,
    applyCoupon,
    removeCoupon,
  } = useCart();

  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState<string | null>(null);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    const res = await applyCoupon(couponInput.trim());
    setCouponMsg(res.message);
  };

  const discount = appliedCoupon?.valid ? Number(appliedCoupon.discount_amount || 0) : 0;
  const estimatedTotal = Math.max(0, subtotal - discount);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
      <Seo title="Shopping Cart" />

      <h1 className="font-display text-4xl sm:text-5xl font-semibold text-plum-900 mb-8">
        Your Cake Cart
      </h1>

      {items.length === 0 ? (
        <div className="editorial-card rounded-3xl p-12 text-center space-y-4">
          <ShoppingBag className="mx-auto h-12 w-12 text-lavender-400" />
          <h2 className="font-display text-3xl text-plum-900">Your cart is empty</h2>
          <p className="text-sm text-plum-800/75">
            Explore our handcrafted cakes or design a bespoke custom cake.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              to="/cakes"
              className="rounded-full bg-plum-800 px-6 py-3 text-xs font-semibold text-cream-50"
            >
              Explore Our Cakes
            </Link>
            <Link
              to="/custom-cake"
              className="rounded-full border border-lavender-300 bg-white px-6 py-3 text-xs font-semibold text-plum-900"
            >
              Customize Your Cake
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Items */}
          <div className="lg:col-span-8 space-y-4">
            {items.map((item) => (
              <div
                key={item.cart_id}
                className="editorial-card rounded-3xl p-5 flex flex-col sm:flex-row gap-5"
              >
                <img
                  src={item.image_url || '/images/editorial-atelier.jpg'}
                  alt={item.cake_name}
                  className="h-28 w-28 rounded-2xl object-cover shrink-0 border border-lavender-100"
                />

                <div className="flex-1 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-display text-2xl font-semibold text-plum-900">
                        {item.cake_name}
                      </h3>
                      {item.cake_message && (
                        <p className="text-xs text-lavender-600 mt-0.5">
                          Message: &ldquo;{item.cake_message}&rdquo;
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.cart_id)}
                      className="text-rose-600 hover:text-rose-800 p-1"
                      aria-label="Remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Size & Flavor editable in Cart */}
                  <div className="flex flex-wrap gap-3 pt-1">
                    {item.available_sizes && item.available_sizes.length > 0 ? (
                      <select
                        value={item.cake_size}
                        onChange={(e) =>
                          updateItemOptions(item.cart_id, { cake_size: e.target.value })
                        }
                        className="rounded-xl border border-lavender-200 bg-white px-2.5 py-1.5 text-xs font-medium"
                      >
                        {item.available_sizes.map((s) => (
                          <option key={s.label} value={s.label}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span className="rounded-full bg-lavender-50 px-3 py-1 text-xs font-medium">
                        {item.cake_size}
                      </span>
                    )}

                    {item.available_flavors && item.available_flavors.length > 0 ? (
                      <select
                        value={item.cake_flavor}
                        onChange={(e) =>
                          updateItemOptions(item.cart_id, { cake_flavor: e.target.value })
                        }
                        className="rounded-xl border border-lavender-200 bg-white px-2.5 py-1.5 text-xs font-medium"
                      >
                        {item.available_flavors.map((f) => (
                          <option key={f} value={f}>
                            {f}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span className="rounded-full bg-blush-50 px-3 py-1 text-xs font-medium">
                        {item.cake_flavor}
                      </span>
                    )}
                  </div>

                  {/* Quantity & Line Total */}
                  <div className="flex items-center justify-between pt-2">
                    <div className="inline-flex items-center rounded-full border border-lavender-200 bg-white px-1.5 py-0.5">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.cart_id, item.quantity - 1)}
                        className="p-1.5 text-plum-900"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-8 text-center text-xs font-bold">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.cart_id, item.quantity + 1)}
                        className="p-1.5 text-plum-900"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="text-base font-bold text-plum-900">
                      {formatBDT(item.unit_price * item.quantity, settings.currency_symbol)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <aside className="lg:col-span-4 editorial-card rounded-3xl p-6 space-y-5 sticky top-28">
            <h2 className="font-display text-2xl font-semibold text-plum-900">Order Summary</h2>

            <form onSubmit={handleApplyCoupon} className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-lavender-600" />
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Coupon code"
                  className="w-full rounded-xl border border-lavender-200 bg-white pl-8 pr-3 py-2 text-xs focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={couponLoading}
                className="rounded-xl bg-lavender-600 px-4 py-2 text-xs font-semibold text-white hover:bg-lavender-500 disabled:opacity-50"
              >
                Apply
              </button>
            </form>

            {appliedCoupon?.valid && (
              <div className="flex items-center justify-between rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-800">
                <span>{appliedCoupon.message}</span>
                <button type="button" onClick={removeCoupon}>
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
            {couponMsg && !appliedCoupon?.valid && (
              <p className="text-xs text-rose-700">{couponMsg}</p>
            )}

            <div className="space-y-2 border-t border-lavender-100 pt-4 text-sm">
              <div className="flex justify-between">
                <span className="text-plum-800/75">Subtotal</span>
                <span className="font-semibold">
                  {formatBDT(subtotal, settings.currency_symbol)}
                </span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount</span>
                  <span>-{formatBDT(discount, settings.currency_symbol)}</span>
                </div>
              )}
              <div className="flex justify-between text-xs text-plum-800/70">
                <span>Dhaka Delivery</span>
                <span>Calculated at checkout</span>
              </div>
              <div className="flex justify-between border-t border-lavender-100 pt-3 text-base font-bold text-plum-900">
                <span>Estimated Total</span>
                <span>{formatBDT(estimatedTotal, settings.currency_symbol)}</span>
              </div>
            </div>

            <Link
              to="/checkout"
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-plum-800 py-3.5 text-sm font-semibold text-cream-50 hover:bg-plum-900 transition"
            >
              Proceed to Checkout <ArrowRight className="h-4 w-4" />
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
