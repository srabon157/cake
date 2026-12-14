import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Search, SlidersHorizontal, Sparkles } from 'lucide-react';
import { ProductCard } from '@/components/products/ProductCard';
import { Seo } from '@/components/common/Seo';
import { useStore } from '@/contexts/StoreContext';
import { fetchProducts } from '@/services/api';
import type { Product } from '@/types/database';

export function CakesPage() {
  const { slug } = useParams<{ slug?: string }>();
  const { categories } = useStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'price_asc' | 'price_desc'>('newest');
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  const activeCategory = useMemo(
    () => categories.find((c) => c.slug === slug) || null,
    [categories, slug]
  );

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const list = await fetchProducts({ categorySlug: slug });
        if (active) setProducts(list);
      } catch {
        // Error banner handles DB connection notices
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [slug]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = products.filter((p) => {
      if (onlyAvailable && !p.is_available) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        (p.short_description || '').toLowerCase().includes(q) ||
        p.flavors.some((f) => f.toLowerCase().includes(q))
      );
    });

    if (sortBy === 'price_asc') {
      list = [...list].sort(
        (a, b) => (a.discount_price ?? a.base_price) - (b.discount_price ?? b.base_price)
      );
    } else if (sortBy === 'price_desc') {
      list = [...list].sort(
        (a, b) => (b.discount_price ?? b.base_price) - (a.discount_price ?? a.base_price)
      );
    }
    return list;
  }, [products, search, sortBy, onlyAvailable]);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
      <Seo
        title={activeCategory ? `${activeCategory.name} — Crave & Bake` : 'Cake Collection'}
        description={
          activeCategory?.description ||
          'Browse Crave & Bake handcrafted birthday, chocolate, red velvet, anniversary, and wedding cakes in Dhaka.'
        }
      />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-lavender-600">
            Dhaka Artisan Patisserie
          </p>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl font-semibold text-plum-900">
            {activeCategory ? activeCategory.name : 'Our Cake Collection'}
          </h1>
          {activeCategory?.description && (
            <p className="mt-2 max-w-2xl text-sm text-plum-800/80">
              {activeCategory.description}
            </p>
          )}
        </div>

        <Link
          to="/custom-cake"
          className="inline-flex items-center gap-2 self-start rounded-full bg-plum-800 px-6 py-3 text-xs font-semibold text-cream-50 hover:bg-plum-900 transition"
        >
          <Sparkles className="h-4 w-4" />
          Design a Custom Cake
        </Link>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2 mb-6">
        <Link
          to="/cakes"
          className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
            !slug
              ? 'bg-plum-800 text-cream-50'
              : 'bg-white border border-lavender-200 text-plum-900 hover:bg-lavender-50'
          }`}
        >
          All Cakes
        </Link>
        {categories.map((cat) => (
          <Link
            key={cat.id}
            to={`/categories/${cat.slug}`}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
              slug === cat.slug
                ? 'bg-plum-800 text-cream-50'
                : 'bg-white border border-lavender-200 text-plum-900 hover:bg-lavender-50'
            }`}
          >
            {cat.name}
          </Link>
        ))}
      </div>

      {/* Search & Sort Bar */}
      <div className="editorial-card rounded-2xl p-4 mb-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-plum-800/50" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by cake name, flavor, or occasion..."
            className="w-full rounded-xl border border-lavender-200 bg-white pl-10 pr-4 py-2.5 text-sm focus:border-lavender-500 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-plum-900 cursor-pointer">
            <input
              type="checkbox"
              checked={onlyAvailable}
              onChange={(e) => setOnlyAvailable(e.target.checked)}
              className="rounded border-lavender-300 text-plum-800 focus:ring-lavender-500"
            />
            In Stock Only
          </label>

          <div className="inline-flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-lavender-600" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'newest' | 'price_asc' | 'price_desc')}
              className="rounded-xl border border-lavender-200 bg-white px-3 py-2 text-xs font-semibold text-plum-900 focus:outline-none"
            >
              <option value="newest">Newest First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-96 rounded-3xl bg-lavender-100/60 animate-pulse" />
          ))}
        </div>
      ) : filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="editorial-card rounded-3xl p-12 text-center space-y-3">
          <p className="font-display text-3xl text-plum-900">No cakes match your view</p>
          <p className="text-sm text-plum-800/75">
            Try clearing your search or explore another category.
          </p>
        </div>
      )}
    </div>
  );
}
