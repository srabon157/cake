import { useStore } from '@/contexts/StoreContext';
import { buildWhatsAppUrl } from '@/lib/format';

export function FloatingWhatsApp() {
  const { settings } = useStore();
  const url = buildWhatsAppUrl(
    settings.whatsapp || '01977649456',
    'Hello Crave & Bake! I would love to order a cake in Dhaka.'
  );

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Crave & Bake on WhatsApp"
      className="no-print fixed bottom-5 right-5 z-50 group flex items-center gap-2.5 rounded-full bg-[#25D366] px-4 py-3 text-white shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-300"
    >
      {/* Official WhatsApp Glyph */}
      <svg
        viewBox="0 0 32 32"
        className="h-6 w-6 fill-current shrink-0"
        aria-hidden="true"
      >
        <path d="M16.004 2.667C8.64 2.667 2.667 8.64 2.667 16.004c0 2.352.616 4.652 1.787 6.678L2.55 29.62l7.105-1.863a13.28 13.28 0 0 0 6.349 1.615h.006c7.363 0 13.337-5.973 13.337-13.337S23.367 2.667 16.004 2.667Zm7.771 18.953c-.328.923-1.918 1.766-2.661 1.874-.675.102-1.531.145-2.469-.154-.569-.181-1.3-.422-2.238-.828-3.941-1.701-6.516-5.676-6.713-5.939-.197-.263-1.602-2.132-1.602-4.067 0-1.936 1.015-2.886 1.375-3.28.361-.393.788-.492 1.05-.492.263 0 .525.002.755.014.242.012.567-.092.887.676.328.788 1.116 2.724 1.215 2.921.098.197.164.426.033.689-.131.262-.197.426-.393.656-.197.23-.414.513-.591.689-.197.196-.402.409-.172.803.23.394 1.021 1.685 2.192 2.729 1.505 1.342 2.774 1.758 3.168 1.955.394.197.624.164.853-.098.23-.263.984-1.148 1.247-1.542.262-.393.525-.328.886-.197.361.131 2.297 1.083 2.691 1.28.394.197.656.295.755.459.098.164.098.952-.23 1.874Z" />
      </svg>
      <span className="hidden sm:inline text-sm font-semibold pr-1">WhatsApp Order</span>
    </a>
  );
}
