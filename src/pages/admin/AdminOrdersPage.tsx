import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Download, Eye, FileSpreadsheet, MessageCircle, Phone, Search, Trash2 } from 'lucide-react';
import {
  buildWhatsAppUrl,
  downloadOrderInvoicePdf,
  exportToCsv,
  formatBDT,
  ORDER_STATUS_META,
} from '@/lib/format';
import { deleteOrderAdmin, fetchAllOrdersAdmin, updateOrderAdmin } from '@/services/api';
import type { Order, OrderStatus } from '@/types/database';

export function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState('');

  const loadOrders = async () => {
    try {
      const data = await fetchAllOrdersAdmin();
      setOrders(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadOrders();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      if (dateFilter && o.delivery_date !== dateFilter && o.created_at.slice(0, 10) !== dateFilter) {
        return false;
      }
      if (!q) return true;
      return (
        o.order_number.toLowerCase().includes(q) ||
        o.customer_name.toLowerCase().includes(q) ||
        o.customer_phone.toLowerCase().includes(q) ||
        o.delivery_area.toLowerCase().includes(q)
      );
    });
  }, [orders, search, statusFilter, dateFilter]);

  const handleStatusChange = async (orderId: string, nextStatus: OrderStatus) => {
    const updated = await updateOrderAdmin(orderId, { status: nextStatus });
    setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
  };

  const handleDelete = async (orderId: string, orderNumber: string) => {
    if (!window.confirm(`Delete order ${orderNumber}? This action cannot be undone.`)) return;
    await deleteOrderAdmin(orderId);
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
  };

  const handleExportCsv = () => {
    exportToCsv(
      `crave-and-bake-orders-${new Date().toISOString().slice(0, 10)}.csv`,
      filtered.map((o) => ({
        OrderID: o.order_number,
        Customer: o.customer_name,
        Phone: o.customer_phone,
        WhatsApp: o.customer_whatsapp,
        Area: o.delivery_area,
        Address: o.delivery_address,
        DeliveryDate: o.delivery_date,
        DeliveryTime: o.delivery_time,
        PaymentMethod: o.payment_method,
        PaymentStatus: o.payment_status,
        Subtotal: o.subtotal,
        DeliveryCharge: o.delivery_charge,
        Discount: o.discount_amount,
        Total: o.total_amount,
        Status: o.status,
        CreatedAt: o.created_at,
      }))
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-plum-900">
            Order Management
          </h1>
          <p className="text-xs text-plum-800/70 mt-1">
            Real-time customer orders, status updates, and PDF/CSV exports.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 rounded-full border border-lavender-300 bg-white px-5 py-2.5 text-xs font-semibold text-plum-900 hover:bg-lavender-50"
        >
          <FileSpreadsheet className="h-4 w-4 text-emerald-700" />
          Export Orders to CSV
        </button>
      </div>

      {/* Filters */}
      <div className="editorial-card rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-plum-800/50" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Order ID, customer, phone..."
            className="w-full rounded-xl border border-lavender-200 bg-white pl-9 pr-3 py-2 text-xs focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-lavender-200 bg-white px-3 py-2 text-xs font-semibold focus:outline-none"
        >
          <option value="all">All Statuses</option>
          {Object.entries(ORDER_STATUS_META).map(([key, meta]) => (
            <option key={key} value={key}>
              {meta.label}
            </option>
          ))}
        </select>
        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="rounded-xl border border-lavender-200 bg-white px-3 py-2 text-xs focus:outline-none"
        />
      </div>

      {/* Table */}
      <div className="editorial-card rounded-3xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-lavender-50 text-plum-900 uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3.5">Order ID</th>
                <th className="px-4 py-3.5">Customer</th>
                <th className="px-4 py-3.5">Cake(s)</th>
                <th className="px-4 py-3.5">Dhaka Area &amp; Slot</th>
                <th className="px-4 py-3.5">Total</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-lavender-100 bg-white">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-plum-800/60">
                    Loading orders...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-plum-800/60">
                    No orders found.
                  </td>
                </tr>
              ) : (
                filtered.map((order) => (
                  <tr key={order.id} className="hover:bg-lavender-50/40">
                    <td className="px-4 py-3.5 font-mono font-bold text-plum-900">
                      {order.order_number}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-plum-900">{order.customer_name}</p>
                      <p className="text-plum-800/70">{order.customer_phone}</p>
                      <div className="mt-1.5 flex items-center gap-1.5">
                        <a
                          href={`tel:${order.customer_phone.replace(/[^\d+]/g, '')}`}
                          className="inline-flex items-center gap-1 rounded-full bg-blue-50 border border-blue-200 px-2 py-0.5 text-[10px] font-semibold text-blue-700 hover:bg-blue-100"
                          title={`Call ${order.customer_phone}`}
                        >
                          <Phone className="h-2.5 w-2.5" /> Call
                        </a>
                        <a
                          href={buildWhatsAppUrl(
                            order.customer_whatsapp || order.customer_phone,
                            `Hello ${order.customer_name}, regarding your Crave & Bake order ${order.order_number}.`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 hover:bg-emerald-100"
                          title={`WhatsApp ${order.customer_whatsapp || order.customer_phone}`}
                        >
                          <MessageCircle className="h-2.5 w-2.5" /> WhatsApp
                        </a>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      {(order.order_items || []).map((i) => (
                        <p key={i.id} className="truncate max-w-[200px]">
                          {i.cake_name} × {i.quantity}
                        </p>
                      ))}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium">{order.delivery_area}</p>
                      <p className="text-plum-800/70">
                        {order.delivery_date} ({order.delivery_time})
                      </p>
                    </td>
                    <td className="px-4 py-3.5 font-bold text-plum-900">
                      {formatBDT(order.total_amount)}
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        value={order.status}
                        onChange={(e) =>
                          void handleStatusChange(order.id, e.target.value as OrderStatus)
                        }
                        className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${ORDER_STATUS_META[order.status].badgeClass}`}
                      >
                        {Object.entries(ORDER_STATUS_META).map(([k, m]) => (
                          <option key={k} value={k}>
                            {m.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3.5 text-right space-x-2 whitespace-nowrap">
                      {order.status !== 'confirmed' && order.status !== 'delivered' && order.status !== 'cancelled' && (
                        <button
                          type="button"
                          onClick={() => void handleStatusChange(order.id, 'confirmed')}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 font-semibold text-white hover:bg-emerald-700"
                          title="Confirm Order"
                        >
                          <Check className="h-3.5 w-3.5" /> Confirm
                        </button>
                      )}
                      <Link
                        to={`/admin/orders/${order.id}`}
                        className="inline-flex items-center gap-1 rounded-lg bg-lavender-100 px-2.5 py-1.5 font-semibold text-plum-900 hover:bg-lavender-200"
                      >
                        <Eye className="h-3.5 w-3.5" /> View
                      </Link>
                      <button
                        type="button"
                        onClick={() => downloadOrderInvoicePdf(order)}
                        className="inline-flex items-center gap-1 rounded-lg border border-lavender-200 px-2.5 py-1.5 font-semibold text-plum-900 hover:bg-lavender-50"
                        title="Download Invoice PDF"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(order.id, order.order_number)}
                        className="inline-flex items-center rounded-lg border border-rose-200 px-2 py-1.5 text-rose-700 hover:bg-rose-50"
                        title="Delete Order"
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
