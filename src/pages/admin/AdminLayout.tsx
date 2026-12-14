import { useEffect, useState } from 'react';
import { Link, NavLink, Navigate, Outlet } from 'react-router-dom';
import {
  Bell,
  Cake,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareHeart,
  Palette,
  Settings,
  ShoppingBag,
  TicketPercent,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useStore } from '@/contexts/StoreContext';
import { fetchNotificationsAdmin, getAdminToken, markNotificationsReadAdmin } from '@/services/api';
import type { AdminNotification } from '@/types/database';

const ADMIN_NAV = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingBag },
  { to: '/admin/products', label: 'Products', icon: Cake },
  { to: '/admin/categories', label: 'Categories', icon: FolderTree },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/reviews', label: 'Reviews', icon: MessageSquareHeart },
  { to: '/admin/coupons', label: 'Coupons', icon: TicketPercent },
  { to: '/admin/website-content', label: 'Website Content', icon: Palette },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export function AdminLayout() {
  const { isAdmin, loading, profile, signOut } = useAuth();
  const { settings } = useStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const playChime = () => {
    try {
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    } catch {
      // Ignore audio autoplay restrictions
    }
  };

  useEffect(() => {
    if (!isAdmin) return;
    void fetchNotificationsAdmin().then(setNotifications).catch(() => {});

    const token = getAdminToken();
    if (!token) return;
    const evtSource = new EventSource(`/api/admin/notifications/stream?token=${encodeURIComponent(token)}`);
    evtSource.addEventListener('new_order', (event) => {
      try {
        const parsed = JSON.parse((event as MessageEvent).data) as {
          notification?: AdminNotification;
        };
        if (parsed.notification) {
          setNotifications((prev) => [parsed.notification!, ...prev]);
          if (soundEnabled) playChime();
        }
      } catch {
        // Ignore malformed event
      }
    });

    return () => {
      evtSource.close();
    };
  }, [isAdmin]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream-50 text-plum-900">
        Verifying administrator session...
      </div>
    );
  }

  if (!isAdmin) {
    return <Navigate to="/admin/login" replace />;
  }

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const handleMarkAllRead = async () => {
    await markNotificationsReadAdmin();
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
  };

  return (
    <div className="min-h-screen flex bg-cream-50 text-plum-900">
      {/* Sidebar */}
      <aside
        className={`no-print fixed inset-y-0 left-0 z-40 w-64 bg-plum-900 text-cream-50 flex flex-col transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-5 h-20 border-b border-lavender-400/20">
          <Link to="/admin" className="flex items-center gap-2.5">
            <img
              src={settings.logo_url || '/brand/crave-and-bake-logo.jpg'}
              alt={settings.store_name}
              className="h-10 w-10 rounded-full object-cover bg-cream-50"
            />
            <div>
              <span className="block font-display text-lg font-semibold leading-none">
                {settings.store_name}
              </span>
              <span className="text-[10px] uppercase tracking-widest text-blush-200">
                Admin Studio
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-cream-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {ADMIN_NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-lavender-500 text-white shadow-sm'
                    : 'text-lavender-100/80 hover:bg-plum-800 hover:text-white'
                }`
              }
            >
              <item.icon className="h-4 w-4 shrink-0" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-lavender-400/20 p-4 space-y-2">
          <p className="text-xs text-lavender-200/80 truncate">{profile?.email}</p>
          <div className="flex items-center justify-between gap-2">
            <Link
              to="/"
              className="text-xs text-blush-200 hover:underline"
            >
              View Storefront
            </Link>
            <button
              type="button"
              onClick={() => void signOut()}
              className="inline-flex items-center gap-1 text-xs font-semibold text-rose-200 hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="no-print h-16 border-b border-lavender-200 bg-white/80 backdrop-blur px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden rounded-lg border border-lavender-200 p-2"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="hidden lg:block text-xs font-semibold uppercase tracking-widest text-lavender-600">
            Crave &amp; Bake Management Console
          </div>

          <div className="flex items-center gap-2 relative">
            <button
              type="button"
              onClick={() => setSoundEnabled((s) => !s)}
              className="rounded-full border border-lavender-200 bg-white p-2 text-plum-900 hover:bg-lavender-50"
              title={soundEnabled ? 'Mute order sound' : 'Enable order sound'}
              aria-label="Toggle notification sound"
            >
              {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4 text-rose-600" />}
            </button>
            <button
              type="button"
              onClick={() => setNotifOpen((p) => !p)}
              className="relative rounded-full border border-lavender-200 bg-white p-2 text-plum-900 hover:bg-lavender-50"
              aria-label="Order Notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 h-4 min-w-4 rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-lavender-200 bg-white shadow-xl p-4 z-50 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-plum-900">Notifications</span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={() => void handleMarkAllRead()}
                      className="text-[11px] font-semibold text-lavender-600 hover:underline"
                    >
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-64 overflow-y-auto space-y-2">
                  {notifications.length === 0 ? (
                    <p className="text-xs text-plum-800/60">No notifications yet.</p>
                  ) : (
                    notifications.slice(0, 10).map((n) => (
                      <div
                        key={n.id}
                        className={`rounded-xl p-2.5 text-xs ${
                          n.is_read ? 'bg-cream-50' : 'bg-lavender-50 border border-lavender-200'
                        }`}
                      >
                        <p className="font-semibold text-plum-900">{n.title}</p>
                        <p className="text-plum-800/75 mt-0.5">{n.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
