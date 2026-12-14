import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronDown,
  Clock,
  Facebook,
  Heart,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Sparkles,
  Star,
  Truck,
} from 'lucide-react';
import { HeroCakeScene } from '@/components/three/HeroCakeScene';
import { ProductCard } from '@/components/products/ProductCard';
import { Seo } from '@/components/common/Seo';
import { useStore } from '@/contexts/StoreContext';
import {
  fetchApprovedReviews,
  fetchProducts,
  submitCustomerReview,
} from '@/services/api';
import { buildWhatsAppUrl } from '@/lib/format';
import type { Product, Review } from '@/types/database';

const FAQS = [
  {
    q: 'Where does Crave & Bake deliver?',
    a: 'We currently deliver cakes only within Dhaka city (including Dhanmondi, Jhigatola, Gulshan, Banani, Uttara, Mirpur, Mohammadpur, Bashundhara, and surrounding Dhaka areas).',
  },
  {
    q: 'How far in advance should I order a custom cake?',
    a: 'Signature cakes can often be prepared with 12–24 hours notice, while multi-tier or bespoke custom-themed cakes are best booked 2–3 days in advance.',
  },
  {
    q: 'What payment methods do you accept?',
    a: 'We accept Cash on Delivery (COD), bKash, and Nagad. Payment instructions configured by our bakery are shown clearly at checkout.',
  },
  {
    q: 'Can I write a custom message or upload a reference design?',
    a: 'Yes! Every product page lets you add a custom cake message, and our Custom Cake Studio lets you upload a reference photo and choose your exact tier, flavor, and frosting.',
  },
];

export function HomePage() {
  const { settings, categories } = useStore();
  const [showcaseCakes, setShowcaseCakes] = useState<Product[]>([]);
  const [bestSellers, setBestSellers] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Review form state
  const [reviewName, setReviewName] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewMessage, setReviewMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [allProducts, approvedReviews] = await Promise.all([
          fetchProducts(),
          fetchApprovedReviews(),
        ]);
        if (!active) return;
        setShowcaseCakes(allProducts.slice(0, 16));
        setBestSellers(allProducts.filter((p) => p.is_best_seller).slice(0, 6));
        setReviews(approvedReviews);
      } catch {
        // Handled by StoreContext banner
      } finally {
        if (active) setLoadingProducts(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewSubmitting(true);
    setReviewMessage(null);
    try {
      await submitCustomerReview({
        customer_name: reviewName,
        rating: reviewRating,
        review_text: reviewText,
      });
      setReviewName('');
      setReviewRating(5);
      setReviewText('');
      setReviewMessage('Thank you! Your review has been submitted and will appear once approved.');
    } catch (err) {
      setReviewMessage(
        err instanceof Error ? err.message : 'Unable to submit review right now.'
      );
    } finally {
      setReviewSubmitting(false);
    }
  };

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsapp,
    'Hello Crave & Bake! I would like to order a luxury cake in Dhaka.'
  );

  return (
    <>
      <Seo
        title={`${settings.store_name} — ${settings.tagline}`}
        description={settings.hero_subtitle}
        image="/images/og-banner.jpg"
      />

      {/* 1. PREMIUM 3D HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-br from-cream-50 via-lavender-50/70 to-blush-50/80 pt-10 pb-16 lg:pt-14 lg:pb-24">
        <div className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-lavender-200/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-0 h-96 w-96 rounded-full bg-blush-200/40 blur-3xl" />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            {/* Hero Editorial Copy */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65 }}
              className="lg:col-span-6 space-y-6"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-lavender-300/70 bg-white/80 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-plum-800 shadow-sm">
                <Sparkles className="h-3.5 w-3.5 text-lavender-600" />
                {settings.tagline}
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold text-plum-900 leading-[1.06]">
                {settings.hero_title}
              </h1>

              <p className="max-w-xl text-base sm:text-lg text-plum-800/80 leading-relaxed">
                {settings.hero_subtitle}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/cakes"
                  className="inline-flex items-center gap-2 rounded-full bg-plum-800 px-7 py-3.5 text-sm font-semibold text-cream-50 shadow-lg hover:bg-plum-900 transition"
                >
                  {settings.hero_cta_primary || 'Order Your Cake'}
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <Link
                  to="/cakes"
                  className="inline-flex items-center gap-2 rounded-full border border-plum-800/25 bg-white/85 px-6 py-3.5 text-sm font-semibold text-plum-900 hover:bg-lavender-100 transition"
                >
                  Explore Our Cakes
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-plum-800/80">
                <Link
                  to="/cakes"
                  className="underline decoration-lavender-400 underline-offset-4 hover:text-plum-900 font-medium"
                >
                  Explore Our Cakes
                </Link>
                <span>•</span>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 hover:text-emerald-800"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  Contact on WhatsApp
                </a>
                <span>•</span>
                <span className="inline-flex items-center gap-1 font-medium">
                  <MapPin className="h-3.5 w-3.5 text-lavender-600" />
                  Dhaka Delivery Only
                </span>
              </div>
            </motion.div>

            {/* Interactive 3D Cake */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.75, delay: 0.1 }}
              className="lg:col-span-6"
            >
              <HeroCakeScene />
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. SIGNATURE CAKE SHOWCASE (12-16 LARGE PRODUCT CARDS) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-lavender-600">
              Curated Atelier Selection
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-plum-900">
              Signature Cakes
            </h2>
          </div>
          <Link
            to="/cakes"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-plum-800 hover:text-lavender-600 transition"
          >
            Explore Full Collection <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loadingProducts ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-[420px] rounded-3xl bg-lavender-100/60 animate-pulse" />
            ))}
          </div>
        ) : showcaseCakes.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {showcaseCakes.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-lavender-200 bg-white/80 p-8 text-center">
            <p className="font-display text-2xl text-plum-900">
              No cakes published yet
            </p>
            <p className="mt-2 text-sm text-plum-800/75">
              Connect MongoDB Atlas in <code className="rounded bg-lavender-50 px-1.5 py-0.5">.env</code> and run{' '}
              <code className="rounded bg-lavender-50 px-1.5 py-0.5">npm run seed</code> to load your 16 signature cakes.
            </p>
          </div>
        )}
      </section>

      {/* 3. OUR BEST SELLERS */}
      {bestSellers.length > 0 && (
        <section className="bg-lavender-50/70 border-y border-lavender-200/60 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-lavender-600">
                  Dhaka Favorites
                </p>
                <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-plum-900">
                  Our Best Sellers
                </h2>
              </div>
              <Link
                to="/cakes"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-plum-800 hover:text-lavender-600"
              >
                View Full Menu <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {bestSellers.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. EXPLORE CAKE CATEGORIES */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-lavender-600">
            Every Celebration Covered
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-plum-900">
            Explore Cake Categories
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {(categories.length > 0
            ? categories
            : [
                { id: '1', name: 'Birthday Cakes', slug: 'birthday-cakes', image_url: '/images/gallery-floral-cake.jpg' },
                { id: '2', name: 'Chocolate Cakes', slug: 'chocolate-cakes', image_url: '/images/gallery-chocolate-velvet.jpg' },
                { id: '3', name: 'Vanilla Cakes', slug: 'vanilla-cakes', image_url: '/images/editorial-atelier.jpg' },
                { id: '4', name: 'Red Velvet Cakes', slug: 'red-velvet-cakes', image_url: '/images/gallery-chocolate-velvet.jpg' },
                { id: '5', name: 'Customized Cakes', slug: 'customized-cakes', image_url: '/images/editorial-atelier.jpg' },
                { id: '6', name: 'Anniversary Cakes', slug: 'anniversary-cakes', image_url: '/images/gallery-floral-cake.jpg' },
                { id: '7', name: 'Wedding Cakes', slug: 'wedding-cakes', image_url: '/images/og-banner.jpg' },
                { id: '8', name: 'Cupcakes', slug: 'cupcakes', image_url: '/images/editorial-atelier.jpg' },
              ]
          ).map((cat) => (
            <Link
              key={cat.slug}
              to={`/categories/${cat.slug}`}
              className="group relative overflow-hidden rounded-3xl aspect-[4/3] border border-lavender-200/70 shadow-sm"
            >
              <img
                src={cat.image_url || '/images/editorial-atelier.jpg'}
                alt={cat.name}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-plum-900/80 via-plum-900/20 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4">
                <h3 className="font-display text-xl sm:text-2xl font-semibold text-white">
                  {cat.name}
                </h3>
                <span className="mt-0.5 inline-flex items-center gap-1 text-xs text-blush-200 group-hover:translate-x-1 transition-transform">
                  Explore <ArrowRight className="h-3 w-3" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 5. CUSTOM CAKE COLLECTION */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <div className="overflow-hidden rounded-[2.5rem] bg-plum-900 text-cream-50 shadow-2xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
            <div className="lg:col-span-6 p-8 sm:p-12 lg:p-16 space-y-5">
              <span className="inline-flex items-center gap-2 rounded-full bg-plum-800 border border-lavender-400/30 px-3.5 py-1 text-xs uppercase tracking-[0.18em] text-blush-200">
                <Sparkles className="h-3.5 w-3.5" /> Bespoke Studio
              </span>
              <h2 className="font-display text-3xl sm:text-5xl font-semibold text-white leading-tight">
                Custom Cake Collection
              </h2>
              <p className="text-lavender-100/85 leading-relaxed">
                Design your dream cake layer by layer—choose your tier architecture, weight, sponge flavor, Swiss buttercream or ganache frosting, custom inscription, and upload a reference photo.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to="/cakes"
                  className="inline-flex items-center gap-2 rounded-full bg-blush-200 px-7 py-3.5 text-sm font-semibold text-plum-900 hover:bg-white transition"
                >
                  Order Your Cake
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-lavender-300/40 px-6 py-3.5 text-sm font-semibold text-white hover:bg-plum-800 transition"
                >
                  Discuss on WhatsApp
                </a>
              </div>
            </div>
            <div className="lg:col-span-6 h-80 lg:h-[460px]">
              <img
                src="/images/editorial-atelier.jpg"
                alt="Custom Couture Cake Atelier"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 6. WHY CHOOSE CRAVE & BAKE */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-lavender-600">
            The Crave &amp; Bake Promise
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-plum-900">
            Why Choose Crave &amp; Bake
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: Award,
              title: 'Finest Ingredients',
              desc: 'Cultured butter, Belgian couverture chocolate, and fresh seasonal berries.',
            },
            {
              icon: Heart,
              title: 'Baked to Order',
              desc: 'Zero frozen sponges—every cake is baked fresh for your exact celebration date.',
            },
            {
              icon: Truck,
              title: 'Dhaka-Only Care',
              desc: 'Dedicated chilled courier delivery across Dhaka from our Dhanmondi studio.',
            },
            {
              icon: Clock,
              title: 'On-Time Slots',
              desc: 'Reliable scheduled delivery windows with live online order tracking.',
            },
          ].map((item) => (
            <div key={item.title} className="editorial-card rounded-3xl p-6 space-y-3">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-lavender-100 text-plum-800">
                <item.icon className="h-6 w-6" />
              </div>
              <h3 className="font-display text-2xl font-semibold text-plum-900">{item.title}</h3>
              <p className="text-sm text-plum-800/75 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 7. HOW TO ORDER */}
      <section className="bg-blush-50/70 border-y border-blush-200/60 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-lavender-600">
              Effortless Process
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-plum-900">
              How to Order
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { step: '01', title: 'Select or Customize', desc: 'Pick a signature cake or craft your own in our Custom Cake Studio.' },
              { step: '02', title: 'Personalize Details', desc: 'Choose pound size, flavor, cake message, and preferred delivery date.' },
              { step: '03', title: 'Dhaka Checkout', desc: 'Enter your Dhaka delivery area and choose COD, bKash, or Nagad.' },
              { step: '04', title: 'Track & Celebrate', desc: 'Follow live preparation updates until it arrives at your door.' },
            ].map((s) => (
              <div key={s.step} className="rounded-3xl bg-white/90 border border-lavender-200/70 p-6">
                <span className="font-display text-4xl font-bold text-lavender-400">{s.step}</span>
                <h3 className="mt-3 font-display text-2xl font-semibold text-plum-900">{s.title}</h3>
                <p className="mt-2 text-sm text-plum-800/75">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. CUSTOMER REVIEWS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 space-y-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-lavender-600">
                Sweet Words
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-plum-900">
                Customer Reviews
              </h2>
            </div>

            {reviews.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {reviews.slice(0, 4).map((rev) => (
                  <div key={rev.id} className="editorial-card rounded-3xl p-5 space-y-3">
                    <div className="flex items-center gap-1 text-amber-500">
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star key={idx} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    <p className="text-sm text-plum-800/85 italic leading-relaxed">
                      &ldquo;{rev.review_text}&rdquo;
                    </p>
                    <p className="text-xs font-semibold text-plum-900">— {rev.customer_name}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="editorial-card rounded-3xl p-6 text-sm text-plum-800/75">
                Approved customer reviews will appear here once published from the Admin Dashboard.
              </div>
            )}
          </div>

          {/* Submit Review Form */}
          <div className="lg:col-span-5 editorial-card rounded-3xl p-6 sm:p-8">
            <h3 className="font-display text-2xl font-semibold text-plum-900">
              Share Your Experience
            </h3>
            <p className="mt-1 text-xs text-plum-800/70">
              Loved your Crave &amp; Bake cake? Leave a review for our Dhaka community.
            </p>
            <form onSubmit={handleReviewSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-plum-900 mb-1">Your Name</label>
                <input
                  type="text"
                  required
                  value={reviewName}
                  onChange={(e) => setReviewName(e.target.value)}
                  placeholder="e.g., Nusrat Jahan"
                  className="w-full rounded-xl border border-lavender-200 bg-white px-3.5 py-2.5 text-sm focus:border-lavender-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-plum-900 mb-1">Rating</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setReviewRating(n)}
                      className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                        reviewRating >= n
                          ? 'border-amber-300 bg-amber-50 text-amber-700'
                          : 'border-lavender-200 bg-white text-plum-800/50'
                      }`}
                    >
                      {n} ★
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-plum-900 mb-1">Your Review</label>
                <textarea
                  required
                  rows={3}
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder="Tell us about the flavor, texture, and delivery..."
                  className="w-full rounded-xl border border-lavender-200 bg-white px-3.5 py-2.5 text-sm focus:border-lavender-500 focus:outline-none"
                />
              </div>
              {reviewMessage && (
                <p className="rounded-xl bg-lavender-50 border border-lavender-200 px-3 py-2 text-xs text-plum-900">
                  {reviewMessage}
                </p>
              )}
              <button
                type="submit"
                disabled={reviewSubmitting}
                className="w-full rounded-full bg-plum-800 py-3 text-sm font-semibold text-cream-50 hover:bg-plum-900 disabled:opacity-50 transition"
              >
                {reviewSubmitting ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* 9. INSTAGRAM / FACEBOOK GALLERY */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-lavender-600">
              From Our Dhanmondi Studio
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-plum-900">
              Patisserie Gallery
            </h2>
          </div>
          <a
            href={settings.facebook_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-lavender-300 bg-white px-5 py-2.5 text-xs font-semibold text-plum-900 hover:bg-lavender-50 transition"
          >
            <Facebook className="h-4 w-4 text-blue-600" />
            Follow on Facebook
          </a>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            '/images/editorial-atelier.jpg',
            '/images/gallery-floral-cake.jpg',
            '/images/gallery-chocolate-velvet.jpg',
            '/images/og-banner.jpg',
          ].map((src, i) => (
            <div key={i} className="overflow-hidden rounded-3xl aspect-square border border-lavender-200/60">
              <img
                src={src}
                alt={`Crave & Bake gallery ${i + 1}`}
                loading="lazy"
                className="h-full w-full object-cover hover:scale-105 transition-transform duration-500"
              />
            </div>
          ))}
        </div>
      </section>

      {/* 10. SPECIAL OFFERS */}
      {settings.promo_banner_active && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
          <div className="relative overflow-hidden rounded-[2rem] border border-lavender-300/60 bg-gradient-to-r from-lavender-100 via-blush-100 to-cream-100 p-8 sm:p-12">
            <div className="max-w-2xl space-y-3">
              <span className="inline-block rounded-full bg-plum-800 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-cream-50">
                Special Offer
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-plum-900">
                {settings.promo_banner_title}
              </h2>
              <p className="text-sm sm:text-base text-plum-800/80">
                {settings.promo_banner_subtitle}
              </p>
              <div className="pt-2">
                <Link
                  to="/cakes"
                  className="inline-flex items-center gap-2 rounded-full bg-plum-800 px-6 py-3 text-xs font-semibold text-cream-50 hover:bg-plum-900 transition"
                >
                  Order Your Cake <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 11. FAQ SECTION */}
      <section className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-lavender-600">
            Helpful Answers
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-plum-900">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q} className="editorial-card rounded-2xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between px-6 py-4 text-left font-semibold text-plum-900"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 text-lavender-600 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-4 text-sm text-plum-800/80 leading-relaxed">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 12. CONTACT & LOCATION */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 editorial-card rounded-[2.25rem] p-6 sm:p-10">
          <div className="lg:col-span-5 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-lavender-600">
              Visit Our Bakery
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-plum-900">
              Dhanmondi, Dhaka
            </h2>
            <p className="text-sm text-plum-800/80 leading-relaxed">
              {settings.address}
            </p>
            <div className="inline-flex items-center gap-2 rounded-full bg-lavender-100 px-3.5 py-1.5 text-xs font-semibold text-plum-900">
              <CheckCircle2 className="h-3.5 w-3.5 text-lavender-600" />
              {settings.delivery_policy}
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href={`tel:${settings.phone}`}
                className="inline-flex items-center gap-2 rounded-full bg-plum-800 px-5 py-2.5 text-xs font-semibold text-cream-50 hover:bg-plum-900 transition"
              >
                <Phone className="h-3.5 w-3.5" />
                Call {settings.phone}
              </a>
              <a
                href={`mailto:${settings.email}`}
                className="inline-flex items-center gap-2 rounded-full border border-lavender-300 bg-white px-5 py-2.5 text-xs font-semibold text-plum-900 hover:bg-lavender-50 transition"
              >
                <Mail className="h-3.5 w-3.5" />
                Email Us
              </a>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-xs font-semibold text-white hover:opacity-90 transition"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                WhatsApp
              </a>
            </div>
          </div>

          <div className="lg:col-span-7 overflow-hidden rounded-3xl border border-lavender-200 min-h-[300px]">
            <iframe
              title="Crave & Bake Dhanmondi Jhigatola Dhaka Map"
              src="https://www.google.com/maps?q=Dhanmondi%20Jhigatola%20Dhaka%20Bangladesh&output=embed"
              className="h-full w-full min-h-[300px] border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>
    </>
  );
}
