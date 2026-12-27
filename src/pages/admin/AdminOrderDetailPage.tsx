import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Download, MessageCircle, Phone, Printer, Save, Trash2, X } from 'lucide-react';
import { buildWhatsAppUrl, downloadOrderInvoicePdf, formatBDT, ORDER_STATUS_META } from '@/lib/format';
import { deleteOrderAdmin, fetchOrderByIdAdmin, updateOrderAdmin } from '@/services/api';
import type { Order, OrderStatus, PaymentStatus } from '@/types/database';

export function AdminOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [status, setStatus] = useState<OrderStatus>('received');
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('pending');
  const [deliveryDate, setDeliveryDate] = useState('');
  const [deliveryTime, setDeliveryTime] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [adminNotes, setAdminNotes] = useState('');

  useEffect(() => {
    if (!id) return;
    fetchOrderByIdAdmin(id)
      .then((o) => {
        setOrder(o);
        if (o) {
          setStatus(o.status);
          setPaymentStatus(o.payment_status);
          setDeliveryDate(o.delivery_date);
          setDeliveryTime(o.delivery_time);
          setDeliveryAddress(o.delivery_address);
          setAdminNotes(o.admin_notes || '');
        }
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleSave = async () => {
    if (!order) return;
    setSaving(true);
    try {
      const updated = await updateOrderAdmin(order.id, {
        status,
        payment_status: paymentStatus,
        delivery_date: deliveryDate,
        delivery_time: deliveryTime,
        delivery_address: deliveryAddress,
        admin_notes: adminNotes,
      });
      setOrder(updated);
    } finally {
      setSaving(false);
    }
  };

  const handleQuickStatus = async (next: OrderStatus) => {
    if (!order) return;
    setStatus(next);
    const updated = await updateOrderAdmin(order.id, { status: next });
    setOrder(updated);
  };

  const handleDelete = async () => {
    if (!order) return;
    if (!window.confirm(`Delete order ${order.order_number}?`)) return;
    await deleteOrderAdmin(order.id);
    navigate('/admin/orders');
  };

  if (loading) return <p className="text-sm text-plum-800/70">Loading order details...</p>;
  if (!order) return <p className="text-sm text-rose-700">Order not found.</p>;

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/admin/orders"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-plum-900 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Orders
        </Link>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void handleQuickStatus('confirmed')}
            className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-4 py-2 text-xs font-semibold text-white"
          >
            <Check className="h-3.5 w-3.5" /> Confirm Order
          </button>
          <button
            type="button"
            onClick={() => void handleQuickStatus('cancelled')}
            className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-4 py-2 text-xs font-semibold text-white"
          >
            <X className="h-3.5 w-3.5" /> Reject / Cancel
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1 rounded-full border border-lavender-300 bg-white px-4 py-2 text-xs font-semibold text-plum-900"
          >
            <Printer className="h-3.5 w-3.5" /> Print Invoice
          </button>
          <button
            type="button"
            onClick={() => downloadOrderInvoicePdf(order)}
            className="inline-flex items-center gap-1 rounded-full border border-lavender-300 bg-white px-4 py-2 text-xs font-semibold text-plum-900"
          >
            <Download className="h-3.5 w-3.5" /> Download PDF
          </button>
          <button
            type="button"
            onClick={() => void handleDelete()}
            className="inline-flex items-center gap-1 rounded-full border border-rose-200 px-4 py-2 text-xs font-semibold text-rose-700"
          >
            <Trash2 className="h-3.5 w-3.5" /> Delete
          </button>
        </div>
      </div>

      {/* Invoice / Details Card */}
      <div className="editorial-card rounded-3xl p-6 sm:p-8 space-y-6 bg-white">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-lavender-100 pb-4">
          <div>
            <p className="text-xs font-mono font-bold text-lavender-600">{order.order_number}</p>
            <h1 className="font-display text-3xl font-semibold text-plum-900">
              {order.customer_name}
            </h1>
            <p className="text-xs text-plum-800/70">
              Placed: {new Date(order.created_at).toLocaleString()}
            </p>
          </div>
          <span
            className={`rounded-full border px-3.5 py-1 text-xs font-semibold ${ORDER_STATUS_META[order.status].badgeClass}`}
          >
            {ORDER_STATUS_META[order.status].label}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-lavender-600">
              Customer Contact
            </p>
            <p>Phone: {order.customer_phone}</p>
            <p>WhatsApp: {order.customer_whatsapp || order.customer_phone}</p>
            <div className="flex flex-wrap gap-2 py-1.5 no-print">
              <a
                href={`tel:${order.customer_phone.replace(/[^\d+]/g, '')}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
              >
                <Phone className="h-3.5 w-3.5" /> Direct Call
              </a>
              <a
                href={buildWhatsAppUrl(
                  order.customer_whatsapp || order.customer_phone,
                  `Hello ${order.customer_name}, regarding your Crave & Bake order ${order.order_number}.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-3.5 py-1.5 text-xs font-semibold text-white hover:brightness-95"
              >
                <MessageCircle className="h-3.5 w-3.5" /> WhatsApp Message
              </a>
            </div>
            <p>Area: {order.delivery_area}, {order.delivery_city}</p>
            <p>Address: {order.delivery_address}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-lavender-600">
              Delivery &amp; Payment
            </p>
            <p>
              Slot: {order.delivery_date} ({order.delivery_time})
            </p>
            <p className="uppercase">
              Payment: {order.payment_method} ({order.payment_status})
            </p>
            {order.payment_reference && <p>Ref / TrxID: {order.payment_reference}</p>}
            {order.order_notes && <p>Customer Notes: {order.order_notes}</p>}
          </div>
        </div>

        {/* Ordered Items */}
        <div className="space-y-3 border-t border-lavender-100 pt-4">
          <h2 className="font-display text-2xl font-semibold text-plum-900">Ordered Cakes</h2>
          {(order.order_items || []).map((item) => (
            <div
              key={item.id}
              className="flex flex-col sm:flex-row gap-4 rounded-2xl border border-lavender-100 p-4"
            >
              <img
                src={item.product_image || '/images/editorial-atelier.jpg'}
                alt={item.cake_name}
                className="h-20 w-20 rounded-xl object-cover shrink-0"
              />
              <div className="flex-1 text-xs space-y-1">
                <p className="text-sm font-bold text-plum-900">
                  {item.cake_name} × {item.quantity}
                </p>
                <p>
                  Size: {item.cake_size || '-'} · Flavor: {item.cake_flavor || '-'}
                  {item.frosting ? ` · Frosting: ${item.frosting}` : ''}
                </p>
                {item.cake_message && <p>Cake Message: &ldquo;{item.cake_message}&rdquo;</p>}
                {item.custom_instructions && <p>Instructions: {item.custom_instructions}</p>}
                {item.reference_image_url && (
                  <a
                    href={item.reference_image_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block text-lavender-600 underline"
                  >
                    View Reference Image
                  </a>
                )}
              </div>
              <div className="text-right font-bold text-plum-900">
                {formatBDT(item.total_price)}
              </div>
            </div>
          ))}
        </div>

        {/* Totals */}
        <div className="border-t border-lavender-100 pt-4 text-sm space-y-1 max-w-xs ml-auto">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>{formatBDT(order.subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span>Delivery Charge</span>
            <span>{formatBDT(order.delivery_charge)}</span>
          </div>
          {Number(order.discount_amount) > 0 && (
            <div className="flex justify-between text-emerald-700">
              <span>Discount ({order.coupon_code})</span>
              <span>-{formatBDT(order.discount_amount)}</span>
            </div>
          )}
          <div className="flex justify-between font-bold text-base text-plum-900 pt-2 border-t border-lavender-100">
            <span>Final Total</span>
            <span>{formatBDT(order.total_amount)}</span>
          </div>
        </div>
      </div>

      {/* Edit Order Controls */}
      <div className="no-print editorial-card rounded-3xl p-6 space-y-4">
        <h2 className="font-display text-2xl font-semibold text-plum-900">Update Order</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block font-semibold mb-1">Order Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as OrderStatus)}
              className="w-full rounded-xl border border-lavender-200 bg-white px-3 py-2"
            >
              {Object.entries(ORDER_STATUS_META).map(([k, m]) => (
                <option key={k} value={k}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-semibold mb-1">Payment Status</label>
            <select
              value={paymentStatus}
              onChange={(e) => setPaymentStatus(e.target.value as PaymentStatus)}
              className="w-full rounded-xl border border-lavender-200 bg-white px-3 py-2"
            >
              <option value="pending">Pending</option>
              <option value="paid">Paid</option>
              <option value="failed">Failed</option>
              <option value="refunded">Refunded</option>
            </select>
          </div>
          <div>
            <label className="block font-semibold mb-1">Delivery Date</label>
            <input
              type="date"
              value={deliveryDate}
              onChange={(e) => setDeliveryDate(e.target.value)}
              className="w-full rounded-xl border border-lavender-200 bg-white px-3 py-2"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Delivery Time</label>
            <input
              type="text"
              value={deliveryTime}
              onChange={(e) => setDeliveryTime(e.target.value)}
              className="w-full rounded-xl border border-lavender-200 bg-white px-3 py-2"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block font-semibold mb-1">Delivery Address</label>
            <input
              type="text"
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              className="w-full rounded-xl border border-lavender-200 bg-white px-3 py-2"
            />
          </div>
          <div className="sm:col-span-3">
            <label className="block font-semibold mb-1">Internal Admin Notes</label>
            <textarea
              rows={2}
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              className="w-full rounded-xl border border-lavender-200 bg-white px-3 py-2"
            />
          </div>
        </div>
        <button
          type="button"
          disabled={saving}
          onClick={() => void handleSave()}
          className="inline-flex items-center gap-2 rounded-full bg-plum-800 px-6 py-2.5 text-xs font-semibold text-cream-50 hover:bg-plum-900 disabled:opacity-50"
        >
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save Order Changes'}
        </button>
      </div>
    </div>
  );
}
