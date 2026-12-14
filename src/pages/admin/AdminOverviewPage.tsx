import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Cake,
  CheckCircle2,
  Clock,
  DollarSign,
  ShoppingBag,
  Users,
  XCircle,
} from 'lucide-react';
import { formatBDT, ORDER_STATUS_META } from '@/lib/format';
import {
  fetchAllOrdersAdmin,
  fetchCustomersAdmin,
  fetchProducts,
} from '@/services/api';
import type { Customer, Order, Product } from '@/types/database';

const PIE_COLORS = ['#8e63c9', '#3b82f6', '#f59e0b', '#a855f7', '#6366f1', '#10b981', '#f43f5e'];

export function AdminOverviewPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAll = async () => {
    try {
      const [o, c, p] = await Promise.all([
        fetchAllOrdersAdmin(),
        fetchCustomersAdmin(),
        fetchProducts({ includeUnpublished: true }),
      ]);
      setOrders(o);
      setCustomers(c);
      setProducts(p);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAll();
  }, []);

  const stats = useMemo(() => {
    const todayStr = new Date().toISOString().slice(0, 10);
    const nonCancelled = orders.filter((o) => o.status !== 'cancelled');
    const totalRevenue = nonCancelled.reduce((s, o) => s + Number(o.total_amount), 0);
    const todaysRevenue = nonCancelled
      .filter((o) => o.created_at.slice(0, 10) === todayStr)
      .reduce((s, o) => s + Number(o.total_amount), 0);

    return {
      totalOrders: orders.length,
      newOrders: orders.filter((o) => o.status === 'received').length,
      pendingOrders: orders.filter((o) =>
        ['received', 'confirmed', 'preparing', 'ready_for_delivery', 'out_for_delivery'].includes(
          o.status
        )
      ).length,
      confirmedOrders: orders.filter((o) => o.status === 'confirmed').length,
      completedOrders: orders.filter((o) => o.status === 'delivered').length,
      cancelledOrders: orders.filter((o) => o.status === 'cancelled').length,
      totalRevenue,
      todaysRevenue,
      totalCustomers: customers.length,
      totalProducts: products.length,
    };
  }, [orders, customers, products]);

  const weeklySalesData = useMemo(() => {
    const days: { date: string; label: string; revenue: number; orders: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const iso = d.toISOString().slice(0, 10);
      const dayOrders = orders.filter(
        (o) => o.created_at.slice(0, 10) === iso && o.status !== 'cancelled'
      );
      days.push({
        date: iso,
        label: d.toLocaleDateString('en-US', { weekday: 'short' }),
        revenue: dayOrders.reduce((s, o) => s + Number(o.total_amount), 0),
        orders: dayOrders.length,
      });
    }
    return days;
  }, [orders]);

  const monthlyRevenueData = useMemo(() => {
    const map = new Map<string, number>();
    for (const o of orders) {
      if (o.status === 'cancelled') continue;
      const month = o.created_at.slice(0, 7);
      map.set(month, (map.get(month) || 0) + Number(o.total_amount));
    }
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6)
      .map(([month, revenue]) => ({ month, revenue }));
  }, [orders]);

  const orderStatusData = useMemo(() => {
    const counts = new Map<string, number>();
    for (const o of orders) {
      const label = ORDER_STATUS_META[o.status].label;
      counts.set(label, (counts.get(label) || 0) + 1);
    }
    return Array.from(counts.entries()).map(([name, value]) => ({ name, value }));
  }, [orders]);

  const bestSellingCakesData = useMemo(() => {
    const counts = new Map<string, number>();
    for (const o of orders) {
      if (o.status === 'cancelled') continue;
      for (const item of o.order_items || []) {
        counts.set(item.cake_name, (counts.get(item.cake_name) || 0) + item.quantity);
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, qty]) => ({ name: name.slice(0, 18), qty }));
  }, [orders]);

  if (loading) {
    return <div className="text-sm text-plum-800/70">Loading live dashboard analytics...</div>;
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-plum-900">
            Dashboard Overview
          </h1>
          <p className="text-xs text-plum-800/70 mt-1">
            Live Crave &amp; Bake orders, revenue, customers, and inventory metrics.
          </p>
        </div>
        <Link
          to="/admin/orders"
          className="rounded-full bg-plum-800 px-5 py-2.5 text-xs font-semibold text-cream-50 hover:bg-plum-900"
        >
          Manage Orders
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {[
          { label: 'Total Orders', value: stats.totalOrders, icon: ShoppingBag },
          { label: 'New Orders', value: stats.newOrders, icon: Clock },
          { label: 'Pending Orders', value: stats.pendingOrders, icon: Clock },
          { label: 'Confirmed Orders', value: stats.confirmedOrders, icon: CheckCircle2 },
          { label: 'Completed Orders', value: stats.completedOrders, icon: CheckCircle2 },
          { label: 'Cancelled Orders', value: stats.cancelledOrders, icon: XCircle },
          { label: 'Total Revenue', value: formatBDT(stats.totalRevenue), icon: DollarSign },
          { label: "Today's Revenue", value: formatBDT(stats.todaysRevenue), icon: DollarSign },
          { label: 'Total Customers', value: stats.totalCustomers, icon: Users },
          { label: 'Total Products', value: stats.totalProducts, icon: Cake },
        ].map((kpi) => (
          <div key={kpi.label} className="editorial-card rounded-2xl p-4 space-y-2">
            <div className="flex items-center justify-between text-lavender-600">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-plum-800/70">
                {kpi.label}
              </span>
              <kpi.icon className="h-4 w-4" />
            </div>
            <p className="font-display text-2xl font-bold text-plum-900">{kpi.value}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="editorial-card rounded-3xl p-6">
          <h2 className="font-display text-2xl font-semibold text-plum-900 mb-4">
            Weekly Sales (Last 7 Days)
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklySalesData}>
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#8e63c9"
                  fill="#dfd0f4"
                  strokeWidth={2.5}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="editorial-card rounded-3xl p-6">
          <h2 className="font-display text-2xl font-semibold text-plum-900 mb-4">
            Monthly Revenue
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyRevenueData}>
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="revenue" fill="#5c3178" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="editorial-card rounded-3xl p-6">
          <h2 className="font-display text-2xl font-semibold text-plum-900 mb-4">
            Order Statistics
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={orderStatusData}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={90}
                  label
                >
                  {orderStatusData.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="editorial-card rounded-3xl p-6">
          <h2 className="font-display text-2xl font-semibold text-plum-900 mb-4">
            Best Selling Cakes
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={bestSellingCakesData} layout="vertical">
                <XAxis type="number" tick={{ fontSize: 12 }} />
                <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="qty" fill="#f4acc7" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
