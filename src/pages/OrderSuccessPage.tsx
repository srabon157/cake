import { Link, useLocation } from 'react-router-dom';
import { CheckCircle2, MessageCircle } from 'lucide-react';
import { Seo } from '@/components/common/Seo';
import { useStore } from '@/contexts/StoreContext';
import { buildOrderWhatsAppMessage, buildWhatsAppUrl, formatBDT } from '@/lib/format';
import type { PlacedOrderReceipt } from '@/types/database';

export function OrderSuccessPage() {
  const { settings } = useStore();
  const location = useLocation();
  const receipt = (location.state as { receipt?: PlacedOrderReceipt } | null)?.receipt;

  if (!receipt) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center space-y-4">
        <Seo title="Order Confirmation" />
        <h1 className="font-display text-4xl text-plum-900">Order Confirmation</h1>
        <p className="text-sm text-plum-800/75">
          Looking for your recent cake order? Use your Order ID and phone number to track it anytime.
        </p>
        <Link
          to="/cakes"
          className="inline-flex items-center gap-2 rounded-full bg-plum-800 px-6 py-3 text-xs font-semibold text-cream-50"
        >
          Browse Our Cakes
        </Link>
      </div>
    );
  }

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsapp,
    buildOrderWhatsAppMessage(receipt)
  );

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-14">
      <Seo title={`Order Confirmed — ${receipt.order_number}`} />

      <div className="editorial-card rounded-[2.25rem] p-8 sm:p-10 space-y-6">
        <div className="text-center space-y-3">
          <div className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-lavender-600">
            Thank You, {receipt.customer_name}
          </p>
          <h1 className="font-display text-4xl font-semibold text-plum-900">
            Your Cake Order is Received!
          </h1>
          <p className="text-sm text-plum-800/80">
            Save your Order ID below to track preparation and Dhaka delivery updates.
          </p>
          <div className="inline-block rounded-2xl bg-lavender-100 border border-lavender-300 px-5 py-2.5 font-mono text-lg font-bold text-plum-900">
            {receipt.order_number}
          </div>
        </div>

        <div className="border-y border-lavender-100 py-5 space-y-3 text-sm">
          {receipt.items.map((item, idx) => (
            <div key={idx} className="flex justify-between">
              <div>
                <p className="font-semibold text-plum-900">
                  {item.cake_name} × {item.quantity}
                </p>
                <p className="text-xs text-plum-800/70">
                  {item.cake_size} · {item.cake_flavor}
                </p>
              </div>
              <span className="font-semibold">
                {formatBDT(item.total_price, settings.currency_symbol)}
              </span>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-plum-800/80">
          <div>
            <p className="font-semibold text-plum-900">Delivery Address</p>
            <p>{receipt.delivery_address}</p>
            <p>{receipt.delivery_area}, Dhaka</p>
          </div>
          <div>
            <p className="font-semibold text-plum-900">Scheduled Slot &amp; Payment</p>
            <p>
              {receipt.delivery_date} ({receipt.delivery_time})
            </p>
            <p className="uppercase font-semibold mt-0.5">
              {receipt.payment_method} · Total {formatBDT(receipt.total_amount, settings.currency_symbol)}
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] py-3.5 text-sm font-semibold text-white hover:opacity-90 transition"
          >
            <MessageCircle className="h-4 w-4" />
            Send Order on WhatsApp
          </a>
          <Link
            to="/cakes"
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-full border border-plum-800/20 bg-lavender-50 py-3.5 text-sm font-semibold text-plum-900 hover:bg-lavender-100 transition"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
