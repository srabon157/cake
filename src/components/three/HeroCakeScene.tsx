import { motion } from 'framer-motion';
import { useStore } from '@/contexts/StoreContext';

export function HeroCakeScene() {
  const { settings } = useStore();
  const heroImage =
    settings.hero_images?.[0] && settings.hero_images[0] !== '/images/editorial-atelier.jpg'
      ? settings.hero_images[0]
      : '/images/hero-cake.jpg';

  return (
    <div
      className="relative h-[420px] sm:h-[500px] lg:h-[560px] w-full flex items-center justify-center"
      style={{ perspective: 1400 }}
    >
      {/* Subtle radial glow backdrop */}
      <div
        className="pointer-events-none absolute inset-0 rounded-full opacity-60 blur-3xl"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(209, 179, 255, 0.35), rgba(246, 200, 224, 0.25) 42%, transparent 72%)',
        }}
      />

      {/* Smooth 3D Y-axis floating & tilting card showcase */}
      <motion.div
        className="relative w-[300px] h-[360px] sm:w-[340px] sm:h-[420px] lg:w-[380px] lg:h-[460px] rounded-[2rem] p-2 bg-gradient-to-tr from-lavender-300/60 via-white to-blush-200/60 shadow-[0_28px_60px_-15px_rgba(48,26,64,0.28)]"
        style={{ transformStyle: 'preserve-3d' }}
        animate={{
          y: [0, -12, 0],
          rotateY: [-14, 14, -14],
          rotateX: [2, -2, 2],
        }}
        transition={{
          duration: 7,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      >
        <div className="relative h-full w-full rounded-[1.6rem] overflow-hidden border border-white/80 bg-cream-50">
          <img
            src={heroImage}
            alt={settings.store_name || 'Crave & Bake signature cake'}
            className="h-full w-full object-cover"
          />
        </div>
      </motion.div>

      <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full border border-lavender-200/80 bg-white/75 px-3.5 py-1 text-[11px] font-medium text-plum-800/80 backdrop-blur-md">
        Freshly Baked Signature Creation
      </div>
    </div>
  );
}
