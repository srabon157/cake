import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Check, Minus, Plus, ShoppingBag, Zap } from 'lucide-react';
import { Seo } from '@/components/common/Seo';
import { useCart } from '@/contexts/CartContext';
import { useStore } from '@/contexts/StoreContext';
import { fetchProductBySlug } from '@/services/api';
import { formatBDT, getEffectiveProductPrice } from '@/lib/format';
import type { Product } from '@/types/database';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { settings } = useStore();
  const { addItem } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedFlavor, setSelectedFlavor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [cakeMessage, setCakeMessage] = useState('');
  const [deliveryDate, setDeliveryDate] = useState('');
  const [instructions, setInstructions] = useState('');
  const [added, setAdded] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!slug) {
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const p = await fetchProductBySlug(slug);
        if (!active) return;
        setProduct(p);
        if (p) {
          setSelectedSize(p.sizes?.[0]?.label || '1 Pound');
          setSelectedFlavor(p.flavors?.[0] || 'Classic Vanilla');
        }
      } catch {
        // handled gracefully
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16">
        <div className="h-[480px] rounded-3xl bg-lavender-100/60 animate-pulse" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-4xl text-plum-900">Cake Not Found</h1>
        <p className="text-sm text-plum-800/75">
          This cake may have been unpublished or the database is not connected yet.
        </p>
        <Link
          to="/cakes"
          className="inline-flex items-center gap-2 rounded-full bg-plum-800 px-6 py-3 text-xs font-semibold text-cream-50"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Cake Collection
        </Link>
      </div>
    );
  }

  const images = product.images?.length ? product.images : ['/images/editorial-atelier.jpg'];
  const unitPrice = getEffectiveProductPrice(product, selectedSize);

  const addCurrentToCart = () => {
    if (!product.is_available) return;
    addItem({
      item_type: 'standard',
      product_id: product.id,
      slug: product.slug,
      cake_name: product.name,
      image_url: images[0],
      cake_size: selectedSize,
      cake_flavor: selectedFlavor,
      quantity,
      unit_price: unitPrice,
      available_sizes: product.sizes,
      available_flavors: product.flavors,
      base_or_discount_price: product.discount_price ?? product.base_price,
      cake_message: cakeMessage.trim() || undefined,
      delivery_date: deliveryDate || undefined,
      custom_instructions: instructions.trim() || undefined,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  const handleBuyNow = () => {
    addCurrentToCart();
    navigate('/checkout');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <Seo
        title={product.meta_title || product.name}
        description={product.meta_description || product.short_description || ''}
        image={images[0]}
      />

      <Link
        to="/cakes"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-plum-800/75 hover:text-plum-900 mb-6"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to All Cakes
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Image Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="overflow-hidden rounded-[2rem] border border-lavender-200 bg-cream-100 aspect-[4/3]">
            <img
              src={images[activeImage]}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          </div>
          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {images.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActiveImage(i)}
                  className={`h-20 w-24 shrink-0 overflow-hidden rounded-2xl border-2 transition ${
                    activeImage === i ? 'border-plum-800' : 'border-transparent opacity-70'
                  }`}
                >
                  <img src={img} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Configuration */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            {product.category && (
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-lavender-600">
                {product.category.name}
              </span>
            )}
            <h1 className="mt-1 font-display text-4xl sm:text-5xl font-semibold text-plum-900">
              {product.name}
            </h1>
            <div className="mt-3 flex items-baseline gap-3">
              <span className="text-2xl font-bold text-plum-900">
                {formatBDT(unitPrice, settings.currency_symbol)}
              </span>
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  product.is_available
                    ? 'bg-emerald-50 text-emerald-800'
                    : 'bg-rose-50 text-rose-800'
                }`}
              >
                {product.is_available ? 'Available for Dhaka Delivery' : 'Currently Sold Out'}
              </span>
            </div>
          </div>

          <p className="text-sm sm:text-base text-plum-800/80 leading-relaxed">
            {product.description || product.short_description}
          </p>

          {/* Size Selection */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-plum-900 mb-2">
              Select Size
            </label>
            <div className="flex flex-wrap gap-2">
              {(product.sizes || []).map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => setSelectedSize(s.label)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold border transition ${
                    selectedSize === s.label
                      ? 'bg-plum-800 text-cream-50 border-plum-800'
                      : 'bg-white text-plum-900 border-lavender-200 hover:bg-lavender-50'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Flavor Selection */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-plum-900 mb-2">
              Select Flavor
            </label>
            <div className="flex flex-wrap gap-2">
              {(product.flavors || []).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setSelectedFlavor(f)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold border transition ${
                    selectedFlavor === f
                      ? 'bg-lavender-600 text-white border-lavender-600'
                      : 'bg-white text-plum-900 border-lavender-200 hover:bg-lavender-50'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {/* Quantity & Delivery Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-plum-900 mb-2">
                Quantity
              </label>
              <div className="inline-flex items-center rounded-full border border-lavender-200 bg-white px-2 py-1">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-2 text-plum-900 hover:text-lavender-600"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-10 text-center text-sm font-bold">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="p-2 text-plum-900 hover:text-lavender-600"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-plum-900 mb-2">
                Preferred Delivery Date
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-lavender-600" />
                <input
                  type="date"
                  min={new Date().toISOString().split('T')[0]}
                  value={deliveryDate}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                  className="w-full rounded-xl border border-lavender-200 bg-white pl-9 pr-3 py-2 text-sm focus:border-lavender-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Custom Message & Instructions */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-plum-900 mb-1">
                Custom Message on Cake (Optional)
              </label>
              <input
                type="text"
                maxLength={80}
                value={cakeMessage}
                onChange={(e) => setCakeMessage(e.target.value)}
                placeholder="e.g., Happy Birthday Sumaita!"
                className="w-full rounded-xl border border-lavender-200 bg-white px-3.5 py-2.5 text-sm focus:border-lavender-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-plum-900 mb-1">
                Special Instructions (Optional)
              </label>
              <textarea
                rows={2}
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder="Color palette tweaks, less sugar, candle preference..."
                className="w-full rounded-xl border border-lavender-200 bg-white px-3.5 py-2.5 text-sm focus:border-lavender-500 focus:outline-none"
              />
            </div>
          </div>

          {/* CTAs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <button
              type="button"
              disabled={!product.is_available}
              onClick={addCurrentToCart}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-plum-800 bg-lavender-50 py-3.5 text-sm font-semibold text-plum-900 hover:bg-lavender-100 disabled:opacity-50 transition"
            >
              {added ? <Check className="h-4 w-4 text-emerald-700" /> : <ShoppingBag className="h-4 w-4" />}
              {added ? 'Added to Cart' : 'Add to Cart'}
            </button>

            <button
              type="button"
              disabled={!product.is_available}
              onClick={handleBuyNow}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-plum-800 py-3.5 text-sm font-semibold text-cream-50 hover:bg-plum-900 disabled:opacity-50 transition shadow-md"
            >
              <Zap className="h-4 w-4" />
              Buy Now — {formatBDT(unitPrice * quantity, settings.currency_symbol)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
