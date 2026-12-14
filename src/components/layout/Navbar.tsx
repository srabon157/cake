import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, ShoppingBag, Sparkles, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from '@/contexts/StoreContext';
import { useCart } from '@/contexts/CartContext';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/cakes', label: 'Cake Collection' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export function Navbar() {
  const { settings } = useStore();
  const { itemCount } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-lavender-200/60 luxury-glass">
      <div className="bg-plum-800 text-cream-50 text-xs py-1.5 px-4 text-center tracking-wide">
        <span>{settings.delivery_policy}</span>
        <span className="mx-2 text-blush-300">•</span>
        <span>{settings.tagline}</span>
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8 h-20">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-3 group" onClick={() => setMobileOpen(false)}>
          <img
            src={settings.logo_url || '/brand/crave-and-bake-logo.jpg'}
            alt={`${settings.store_name} logo`}
            className="h-12 w-12 rounded-full object-cover border border-lavender-300/70 shadow-sm transition-transform duration-300 group-hover:scale-105 bg-cream-50"
          />
          <div>
            <span className="block font-display text-2xl font-semibold tracking-tight text-plum-900 leading-none">
              {settings.store_name}
            </span>
            <span className="block text-[11px] uppercase tracking-[0.18em] text-lavender-600 mt-1">
              Dhanmondi · Dhaka
            </span>
          </div>
        </Link>

        {/* Desktop Links */}
        <nav className="hidden lg:flex items-center gap-7" aria-label="Primary Navigation">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `text-sm font-medium transition-colors relative py-1 ${
                  isActive
                    ? 'text-plum-900 font-semibold'
                    : 'text-plum-800/75 hover:text-plum-900'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {item.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-underline"
                      className="absolute left-0 right-0 -bottom-0.5 h-0.5 rounded-full bg-lavender-500"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          <Link
            to="/cakes"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-lavender-300 bg-lavender-50 px-4 py-2 text-xs font-semibold text-plum-800 hover:bg-lavender-100 transition"
          >
            <Sparkles className="h-3.5 w-3.5 text-lavender-600" />
            Order Cakes
          </Link>

          <Link
            to="/cart"
            aria-label="Shopping cart"
            className="relative inline-flex items-center gap-2 rounded-full bg-plum-800 px-4 py-2 text-sm font-medium text-cream-50 hover:bg-plum-900 transition shadow-sm"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Cart</span>
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-blush-200 px-1.5 text-xs font-bold text-plum-900">
              {itemCount}
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center rounded-xl border border-lavender-200 p-2 text-plum-900 hover:bg-lavender-50"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden overflow-hidden border-t border-lavender-200/70 bg-cream-50"
            aria-label="Mobile Navigation"
          >
            <div className="flex flex-col space-y-1 px-4 py-4">
              {NAV_LINKS.map((item) => {
                const active = location.pathname === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={`rounded-xl px-4 py-3 text-sm font-medium transition ${
                      active
                        ? 'bg-lavender-100 text-plum-900 font-semibold'
                        : 'text-plum-800 hover:bg-lavender-50'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
