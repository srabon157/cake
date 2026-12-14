import { Link } from 'react-router-dom';
import { Facebook, Mail, MapPin, Phone, MessageCircle } from 'lucide-react';
import { useStore } from '@/contexts/StoreContext';
import { buildWhatsAppUrl } from '@/lib/format';

export function Footer() {
  const { settings, categories } = useStore();
  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsapp,
    'Hello Crave & Bake! I would like to inquire about ordering a cake in Dhaka.'
  );

  return (
    <footer className="border-t border-lavender-200/70 bg-plum-900 text-cream-50 mt-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div>
            <div className="flex items-center gap-3">
              <img
                src={settings.logo_url || '/brand/crave-and-bake-logo.jpg'}
                alt={`${settings.store_name} logo`}
                className="h-12 w-12 rounded-full object-cover border border-lavender-300/60 bg-cream-50"
              />
              <div>
                <h3 className="font-display text-2xl font-semibold text-white">
                  {settings.store_name}
                </h3>
                <p className="text-xs text-blush-200">{settings.tagline}</p>
              </div>
            </div>
            <p className="mt-4 text-sm text-lavender-100/85 leading-relaxed">
              {settings.footer_text}
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-plum-800 border border-lavender-400/30 px-3.5 py-1.5 text-xs text-blush-200">
              <MapPin className="h-3.5 w-3.5 text-blush-300" />
              {settings.delivery_policy}
            </div>
          </div>

          {/* Explore Links */}
          <div>
            <h4 className="font-display text-lg font-semibold text-white mb-4">Explore</h4>
            <ul className="space-y-2.5 text-sm text-lavender-100/80">
              <li>
                <Link to="/cakes" className="hover:text-blush-200 transition">
                  All Cake Collections
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-blush-200 transition">
                  Our Story
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-blush-200 transition">
                  Contact &amp; Bakery Location
                </Link>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className="font-display text-lg font-semibold text-white mb-4">Categories</h4>
            <ul className="space-y-2.5 text-sm text-lavender-100/80">
              {(categories.length > 0
                ? categories.slice(0, 6)
                : [
                    { slug: 'birthday-cakes', name: 'Birthday Cakes' },
                    { slug: 'chocolate-cakes', name: 'Chocolate Cakes' },
                    { slug: 'red-velvet-cakes', name: 'Red Velvet Cakes' },
                    { slug: 'customized-cakes', name: 'Customized Cakes' },
                    { slug: 'anniversary-cakes', name: 'Anniversary Cakes' },
                    { slug: 'wedding-cakes', name: 'Wedding Cakes' },
                  ]
              ).map((cat) => (
                <li key={cat.slug}>
                  <Link to={`/categories/${cat.slug}`} className="hover:text-blush-200 transition">
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Social */}
          <div>
            <h4 className="font-display text-lg font-semibold text-white mb-4">Visit &amp; Connect</h4>
            <div className="space-y-3 text-sm text-lavender-100/85">
              <div className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-blush-300 shrink-0 mt-0.5" />
                <span>{settings.address}</span>
              </div>
              <a
                href={`tel:${settings.phone}`}
                className="flex items-center gap-2.5 hover:text-blush-200 transition"
              >
                <Phone className="h-4 w-4 text-blush-300 shrink-0" />
                <span>{settings.phone}</span>
              </a>
              <a
                href={`mailto:${settings.email}`}
                className="flex items-center gap-2.5 hover:text-blush-200 transition break-all"
              >
                <Mail className="h-4 w-4 text-blush-300 shrink-0" />
                <span>{settings.email}</span>
              </a>
            </div>

            <div className="mt-5 flex flex-wrap gap-2.5">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-4 py-2 text-xs font-semibold text-white hover:opacity-90 transition"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                WhatsApp
              </a>
              <a
                href={settings.facebook_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-plum-800 border border-lavender-400/30 px-4 py-2 text-xs font-semibold text-white hover:bg-plum-700 transition"
              >
                <Facebook className="h-3.5 w-3.5" />
                Facebook
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-lavender-400/20 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-lavender-200/75">
          <p>
            © {new Date().getFullYear()} {settings.store_name}. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <Link to="/privacy-policy" className="hover:text-white transition">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-white transition">
              Terms &amp; Delivery Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
