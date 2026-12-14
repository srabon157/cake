import { Facebook, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { Seo } from '@/components/common/Seo';
import { useStore } from '@/contexts/StoreContext';
import { buildWhatsAppUrl } from '@/lib/format';

export function ContactPage() {
  const { settings } = useStore();
  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsapp,
    'Hello Crave & Bake! I have a question about a cake order in Dhaka.'
  );

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-14 space-y-10">
      <Seo title="Contact & Location" description={`Visit ${settings.store_name} at ${settings.address}`} />

      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-lavender-600">
          Get in Touch
        </p>
        <h1 className="mt-2 font-display text-4xl sm:text-5xl font-semibold text-plum-900">
          Contact Crave &amp; Bake
        </h1>
        <p className="mt-2 text-sm text-plum-800/80">{settings.delivery_policy}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <a
          href={`tel:${settings.phone}`}
          className="editorial-card rounded-3xl p-6 space-y-2 hover:-translate-y-1 transition"
        >
          <Phone className="h-6 w-6 text-plum-800" />
          <h3 className="font-display text-xl font-semibold text-plum-900">Call Us</h3>
          <p className="text-sm text-plum-800/80">{settings.phone}</p>
        </a>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="editorial-card rounded-3xl p-6 space-y-2 hover:-translate-y-1 transition"
        >
          <MessageCircle className="h-6 w-6 text-emerald-600" />
          <h3 className="font-display text-xl font-semibold text-plum-900">WhatsApp</h3>
          <p className="text-sm text-plum-800/80">{settings.whatsapp}</p>
        </a>

        <a
          href={`mailto:${settings.email}`}
          className="editorial-card rounded-3xl p-6 space-y-2 hover:-translate-y-1 transition"
        >
          <Mail className="h-6 w-6 text-lavender-600" />
          <h3 className="font-display text-xl font-semibold text-plum-900">Email</h3>
          <p className="text-sm text-plum-800/80 break-all">{settings.email}</p>
        </a>

        <a
          href={settings.facebook_url}
          target="_blank"
          rel="noopener noreferrer"
          className="editorial-card rounded-3xl p-6 space-y-2 hover:-translate-y-1 transition"
        >
          <Facebook className="h-6 w-6 text-blue-600" />
          <h3 className="font-display text-xl font-semibold text-plum-900">Facebook</h3>
          <p className="text-sm text-plum-800/80">Visit Official Page</p>
        </a>
      </div>

      <div className="editorial-card rounded-[2rem] p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2 text-plum-900 font-semibold">
          <MapPin className="h-5 w-5 text-lavender-600" />
          <span>{settings.address}</span>
        </div>
        <div className="overflow-hidden rounded-2xl border border-lavender-200 h-80">
          <iframe
            title="Crave & Bake Location Map"
            src="https://www.google.com/maps?q=Dhanmondi%20Jhigatola%20Dhaka%20Bangladesh&output=embed"
            className="h-full w-full border-0"
            loading="lazy"
          />
        </div>
      </div>
    </div>
  );
}
