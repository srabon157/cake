import { motion } from 'framer-motion';
import { useStore } from '@/contexts/StoreContext';

export function HeroCakeScene() {
  const { settings } = useStore();
  const heroImage =
    settings.hero_images?.[0] && settings.hero_images[0] !== '/images/editorial-atelier.jpg'
      ? settings.hero_images[0]
      : '/images/hero-cake.jpg';

  return (
    <div className="relative h-[420px] sm:h-[500px] lg:h-[560px] w-full flex items-center justify-center">
      {/* Subtle radial glow backdrop */}
      <div
        className="pointer-events-none absolute inset-0 rounded-full opacity-60 blur-3xl"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(209, 179, 255, 0.35), rgba(246, 200, 224, 0.25) 42%, transparent 72%)',
        }}
      />

      {/* Rotating hero cake showcase */}
      <motion.div
        className="relative w-72 h-72 sm:w-88 sm:h-88 lg:w-[400px] lg:h-[400px] rounded-full p-2.5 bg-gradient-to-tr from-lavender-300/70 via-blush-200/70 to-cream-50 shadow-2xl"
        style={{ perspective: 1200 }}
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
      >
        <div className="relative h-full w-full rounded-full overflow-hidden border-4 border-white/80 shadow-inner bg-cream-50">
          <motion.img
            src={heroImage}
            alt={settings.store_name || 'Crave & Bake signature cake'}
            className="h-full w-full object-cover"
            animate={{ rotate: 360 }}
            transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
          />
        </div>
      </motion.div>

      <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full border border-lavender-200/80 bg-white/75 px-3.5 py-1 text-[11px] font-medium text-plum-800/80 backdrop-blur-md">
        Freshly Baked Signature Creation
      </div>
    </div>
  );
}
