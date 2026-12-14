import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { formatBDT } from '@/lib/format';
import { fetchCustomerOrdersAdmin, fetchCustomersAdmin } from '@/services/api';
import type { Customer, Order } from '@/types/database';

export function AdminCustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Customer | null>(null);
  const [history, setHistory] = useState<Order[]>([]);

  useEffect(() => {
    void fetchCustomersAdmin().then(setCustomers);
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.full_name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        (c.default_area || '').toLowerCase().includes(q)
    );
  }, [customers, search]);

  const handleSelect = async (c: Customer) => {
    setSelected(c);
    const orders = await fetchCustomerOrdersAdmin(c.id);
    setHistory(orders);
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl sm:text-4xl font-semibold text-plum-900">
        Customer Management
      </h1>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-plum-800/50" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search customer name, phone, Dhaka area..."
          className="w-full rounded-xl border border-lavender-200 bg-white pl-9 pr-3 py-2.5 text-xs focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 editorial-card rounded-3xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-lavender-50 text-plum-900 uppercase">
                <tr>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-4 py-3">Orders</th>
                  <th className="px-4 py-3">Total Spent</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-lavender-100 bg-white">
                {filtered.map((c) => (
                  <tr
                    key={c.id}
                    onClick={() => void handleSelect(c)}
                    className={`cursor-pointer hover:bg-lavender-50/50 ${
                      selected?.id === c.id ? 'bg-lavender-50' : ''
                    }`}
                  >
                    <td className="px-4 py-3">
                      <p className="font-bold text-plum-900">{c.full_name}</p>
                      <p className="text-[11px] text-plum-800/60">{c.default_area || 'Dhaka'}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p>{c.phone}</p>
                      <p className="text-[11px] text-plum-800/60">WA: {c.whatsapp || c.phone}</p>
                    </td>
                    <td className="px-4 py-3 font-semibold">{c.total_orders}</td>
                    <td className="px-4 py-3 font-bold text-plum-900">
                      {formatBDT(c.total_spent)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 editorial-card rounded-3xl p-6 bg-white space-y-4">
          {selected ? (
            <>
              <h2 className="font-display text-2xl font-semibold text-plum-900">
                {selected.full_name}
              </h2>
              <div className="text-xs space-y-1 text-plum-800/80">
                <p>Phone: {selected.phone}</p>
                <p>WhatsApp: {selected.whatsapp || selected.phone}</p>
                <p>Address: {selected.default_address || '-'}</p>
                <p>
                  Last Order:{' '}
                  {selected.last_order_at
                    ? new Date(selected.last_order_at).toLocaleString()
                    : '-'}
                </p>
              </div>
              <div className="border-t border-lavender-100 pt-3 space-y-2">
                <p className="text-xs font-bold text-plum-900">Order History ({history.length})</p>
                {history.map((o) => (
                  <Link
                    key={o.id}
                    to={`/admin/orders/${o.id}`}
                    className="flex justify-between rounded-xl border border-lavender-100 p-2.5 text-xs hover:bg-lavender-50"
                  >
                    <span className="font-mono font-bold">{o.order_number}</span>
                    <span>{formatBDT(o.total_amount)}</span>
                  </Link>
                ))}
              </div>
            </>
          ) : (
            <p className="text-xs text-plum-800/65">
              Select a customer to view their address and complete order history.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
