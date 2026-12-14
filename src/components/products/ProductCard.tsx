import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, ShoppingBag, Zap } from 'lucide-react';
import { motion } from 'framer-motion';
import { formatBDT, getEffectiveProductPrice } from '@/lib/format';
import { useCart } from '@/contexts/CartContext';
import { useStore } from '@/contexts/StoreContext';
import type { Product } from '@/types/database';

export function ProductCard({ product }: { product: Product }) {
  const { settings } = useStore();
  const { addItem } = useCart();
  const navigate = useNavigate();

  const defaultSize = product.sizes?.[0]?.label || '1 Pound';
  const defaultFlavor = product.flavors?.[0] || 'Classic Vanilla';
  const [addedFeedback, setAddedFeedback] = useState(false);

  const image = product.images?.[0] || '/images/editorial-atelier.jpg';
  const currentPrice = getEffectiveProductPrice(product, defaultSize);
  const originalPrice =
    product.discount_price != null
      ? product.base_price + (product.sizes?.[0]?.price_delta || 0)
      : null;

  const handleAddToCart = () => {
    if (!product.is_available) return;
    addItem({
      item_type: 'standard',
      product_id: product.id,
      slug: product.slug,
      cake_name: product.name,
      image_url: image,
      cake_size: defaultSize,
      cake_flavor: defaultFlavor,
      quantity: 1,
      unit_price: currentPrice,
      available_sizes: product.sizes,
      available_flavors: product.flavors,
      base_or_discount_price: product.discount_price ?? product.base_price,
    });
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1600);
  };

  const handleOrderNow = () => {
    if (!product.is_available) return;
    handleAddToCart();
    navigate('/checkout');
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45 }}
      className="editorial-card group flex flex-col overflow-hidden rounded-3xl transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
    >
      {/* Image Header */}
      <Link to={`/cakes/${product.slug}`} className="relative aspect-[4/3] overflow-hidden bg-cream-100">
        <img
          src={image}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {product.is_best_seller && (
            <span className="rounded-full bg-plum-800/90 px-3 py-1 text-[11px] font-semibold text-cream-50 backdrop-blur">
              Best Seller
            </span>
          )}
          {product.is_featured && (
            <span className="rounded-full bg-lavender-100/95 px-3 py-1 text-[11px] font-semibold text-plum-900 backdrop-blur">
              Featured
            </span>
          )}
        </div>
        <span
          className={`absolute top-3 right-3 rounded-full px-3 py-1 text-[11px] font-semibold backdrop-blur ${
            product.is_available
              ? 'bg-emerald-50/95 text-emerald-800 border border-emerald-200'
              : 'bg-rose-50/95 text-rose-800 border border-rose-200'
          }`}
        >
          {product.is_available ? 'Available' : 'Sold Out'}
        </span>
      </Link>

      {/* Content */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            {product.category && (
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-lavender-600">
                {product.category.name}
              </p>
            )}
            <Link to={`/cakes/${product.slug}`}>
              <h3 className="mt-1 font-display text-2xl font-semibold text-plum-900 group-hover:text-lavender-600 transition-colors leading-snug">
                {product.name}
              </h3>
            </Link>
          </div>
          <div className="text-right shrink-0">
            <p className="text-lg font-bold text-plum-900">
              {formatBDT(currentPrice, settings.currency_symbol)}
            </p>
            {originalPrice && originalPrice > currentPrice && (
              <p className="text-xs text-plum-800/50 line-through">
                {formatBDT(originalPrice, settings.currency_symbol)}
              </p>
            )}
          </div>
        </div>

        <p className="mt-2.5 text-sm text-plum-800/75 line-clamp-2 leading-relaxed">
          {product.short_description || product.description}
        </p>

        {/* Sizes & Flavors summary */}
        <div className="mt-4 space-y-2 border-t border-lavender-100 pt-3 text-xs text-plum-800/75">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-semibold text-plum-900">Sizes:</span>
            {(product.sizes || []).slice(0, 3).map((s) => (
              <span
                key={s.label}
                className="rounded-full bg-lavender-50 border border-lavender-200 px-2 py-0.5 text-[11px]"
              >
                {s.label}
              </span>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-semibold text-plum-900">Flavors:</span>
            <span className="truncate">
              {(product.flavors || []).slice(0, 3).join(', ') || 'Signature'}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-5 pt-2 grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={!product.is_available}
            onClick={handleAddToCart}
            className="inline-flex items-center justify-center gap-1.5 rounded-full border border-plum-800/20 bg-lavender-50 px-3 py-2.5 text-xs font-semibold text-plum-900 hover:bg-lavender-100 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            {addedFeedback ? 'Added!' : 'Add to Cart'}
          </button>

          <button
            type="button"
            disabled={!product.is_available}
            onClick={handleOrderNow}
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-plum-800 px-3 py-2.5 text-xs font-semibold text-cream-50 hover:bg-plum-900 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            <Zap className="h-3.5 w-3.5" />
            Order Now
          </button>
        </div>

        <Link
          to={`/cakes/${product.slug}`}
          className="mt-2.5 inline-flex items-center justify-center gap-1.5 rounded-full py-1.5 text-xs font-medium text-lavender-600 hover:text-plum-900 transition"
        >
          <Eye className="h-3.5 w-3.5" />
          View Details &amp; Customize Message
        </Link>
      </div>
    </motion.article>
  );
}
