import { Link } from 'react-router-dom';
import { ArrowRight, Heart } from 'lucide-react';
import { Seo } from '@/components/common/Seo';
import { useStore } from '@/contexts/StoreContext';

export function AboutPage() {
  const { settings } = useStore();

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-14 space-y-12">
      <Seo title="About Us" description={settings.about_content} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-lavender-100 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-plum-900">
            <Heart className="h-3.5 w-3.5 text-lavender-600" /> Our Story
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-plum-900 leading-tight">
            {settings.about_title}
          </h1>
          <p className="text-base text-plum-800/80 leading-relaxed whitespace-pre-line">
            {settings.about_content}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/cakes"
              className="inline-flex items-center gap-2 rounded-full bg-plum-800 px-6 py-3 text-xs font-semibold text-cream-50"
            >
              Explore Our Cakes <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6 overflow-hidden rounded-[2.25rem] border border-lavender-200 shadow-xl">
          <img
            src="/images/editorial-atelier.jpg"
            alt="Crave & Bake Studio"
            className="h-full w-full object-cover"
          />
        </div>
      </div>
    </div>
  );
}
