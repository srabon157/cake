import { describe, expect, it } from 'vitest';
import {
  buildWhatsAppUrl,
  formatBDT,
  getEffectiveProductPrice,
  normalizeBdPhone,
  slugify,
} from './format';
import type { Product } from '@/types/database';

describe('Crave & Bake formatting & pricing helpers', () => {
  it('formats BDT currency with taka symbol', () => {
    expect(formatBDT(1650)).toContain('৳');
    expect(formatBDT(1650)).toContain('1,650');
  });

  it('normalizes Bangladesh phone numbers uniformly', () => {
    expect(normalizeBdPhone('+8801977649456')).toBe('01977649456');
    expect(normalizeBdPhone('8801977649456')).toBe('01977649456');
    expect(normalizeBdPhone('01977-649456')).toBe('01977649456');
  });

  it('builds direct wa.me WhatsApp URL without third-party redirects', () => {
    const url = buildWhatsAppUrl('01977649456', 'Hello!');
    expect(url).toBe('https://wa.me/8801977649456?text=Hello!');
  });

  it('computes effective product price with size delta', () => {
    const product = {
      base_price: 2000,
      discount_price: 1800,
      sizes: [
        { label: '1 Pound', price_delta: 0 },
        { label: '2 Pounds', price_delta: 1200 },
      ],
    } as Product;

    expect(getEffectiveProductPrice(product, '1 Pound')).toBe(1800);
    expect(getEffectiveProductPrice(product, '2 Pounds')).toBe(3000);
  });

  it('slugifies cake names cleanly', () => {
    expect(slugify('Lavender Blossom Berry Cake!')).toBe('lavender-blossom-berry-cake');
  });
});
