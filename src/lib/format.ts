import { jsPDF } from 'jspdf';
import type { Order, OrderStatus, PlacedOrderReceipt, Product, WebsiteSettings } from '@/types/database';

export const BRAND_DEFAULTS: WebsiteSettings = {
  id: 'default',
  store_name: 'Crave & Bake',
  tagline: 'Made with Love, Baked with Happiness.',
  logo_url: '/brand/crave-and-bake-logo.jpg',
  hero_title: 'Handcrafted Couture Cakes Baked Fresh in Dhaka',
  hero_subtitle:
    "Bespoke celebration tiers, velvety ganaches, and delicate floral buttercream sculpted for life's sweetest milestones.",
  hero_cta_primary: 'Order Your Cake',
  hero_cta_secondary: 'Customize Your Cake',
  hero_images: ['/images/editorial-atelier.jpg'],
  promo_banner_title: 'Complimentary Custom Topper on Signature Celebration Cakes',
  promo_banner_subtitle:
    'Book your Dhaka birthday or anniversary centerpiece at least 24 hours ahead.',
  promo_banner_image: '/images/og-banner.jpg',
  promo_banner_active: true,
  about_title: 'Artisan Patisserie Crafted with Love in Dhanmondi',
  about_content:
    'Every Crave & Bake creation begins with European-style cultured butter, Belgian couverture chocolate, seasonal berries, and unhurried small-batch baking from our Dhanmondi studio.',
  phone: '01977649456',
  whatsapp: '01977649456',
  email: 'bushraaktar0011@gmail.com',
  facebook_url:
    'https://www.facebook.com/profile.php?id=61596190863417&sk=directory_contact_info',
  address: 'Dhanmondi, Jhigatola, Dhaka, Bangladesh.',
  delivery_policy: 'We currently deliver cakes only within Dhaka.',
  footer_text: 'Handcrafted luxury celebration cakes baked to order in Dhanmondi, Dhaka.',
  currency_code: 'BDT',
  currency_symbol: '৳',
  minimum_order_amount: 500,
  is_store_open: true,
  payment_instructions: {
    cod: 'Pay in cash upon cake delivery within Dhaka.',
    bkash: 'Payment instructions can be configured by the store administrator in Settings.',
    nagad: 'Payment instructions can be configured by the store administrator in Settings.',
  },
  custom_cake_pricing: {
    cake_types: {
      'Classic Single Tier': 0,
      'Double Tier Celebration': 1800,
      'Heart Shaped Couture': 450,
      'Bentou / Mini Cake': -400,
      'Grand Wedding Tiered': 4500,
    },
    sizes: {
      '0.5 Pound': 850,
      '1 Pound': 1450,
      '2 Pounds': 2650,
      '3 Pounds': 3850,
      '5 Pounds': 6200,
    },
    flavors: {
      'Vanilla Bean Chantilly': 0,
      'Belgian Dark Chocolate': 250,
      'Crimson Red Velvet': 300,
      'Strawberry Shortcake': 300,
      'Lotus Biscoff Caramel': 400,
      'Mocha Hazelnut Praline': 400,
    },
    frostings: {
      'Whipped Swiss Buttercream': 0,
      'Cream Cheese Silk': 250,
      'Belgian Chocolate Ganache': 350,
      'Fondant Satin Finish': 650,
    },
    designs: {
      'Minimalist Floral Piping': 200,
      'Fresh Berries & Drip': 350,
      'Gold Leaf & Sugar Pearls': 500,
      'Custom Theme Sculpture': 900,
    },
  },
  updated_at: new Date().toISOString(),
};

export function formatBDT(amount: number, symbol = '৳'): string {
  const num = Number.isFinite(amount) ? amount : 0;
  return `${symbol}${num.toLocaleString('en-BD', {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function normalizeBdPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('880') && digits.length >= 13) {
    return digits.slice(2);
  }
  if (digits.startsWith('88') && digits.length >= 12) {
    return digits.slice(2);
  }
  return digits;
}

export function toWhatsAppIntlNumber(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (!digits) return '8801977649456';
  if (digits.startsWith('880')) return digits;
  if (digits.startsWith('0')) return `88${digits}`;
  return `880${digits}`;
}

export function buildWhatsAppUrl(phone = '01977649456', message?: string): string {
  const intl = toWhatsAppIntlNumber(phone);
  const base = `https://wa.me/${intl}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function buildOrderWhatsAppMessage(receipt: PlacedOrderReceipt): string {
  const itemsText = receipt.items
    .map(
      (item) =>
        `• ${item.cake_name} (${item.cake_size || 'Standard'}, ${item.cake_flavor || 'Classic'}) × ${item.quantity} — ${formatBDT(item.total_price)}`
    )
    .join('\n');

  return [
    `Hello Crave & Bake! I just placed an order.`,
    `Order ID: ${receipt.order_number}`,
    `Name: ${receipt.customer_name}`,
    `Phone: ${receipt.customer_phone}`,
    `Delivery Area: ${receipt.delivery_area}, Dhaka`,
    `Delivery Date & Slot: ${receipt.delivery_date} (${receipt.delivery_time})`,
    ``,
    `Items:`,
    itemsText,
    ``,
    `Total: ${formatBDT(receipt.total_amount)} (${receipt.payment_method.toUpperCase()})`,
  ].join('\n');
}

export function getEffectiveProductPrice(product: Product, sizeLabel?: string): number {
  const base = product.discount_price ?? product.base_price;
  if (!sizeLabel || !Array.isArray(product.sizes)) return base;
  const matched = product.sizes.find(
    (s) => s.label.toLowerCase() === sizeLabel.toLowerCase()
  );
  return base + (matched ? Number(matched.price_delta || 0) : 0);
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; description: string; badgeClass: string; stepIndex: number }
> = {
  received: {
    label: 'Order Received',
    description: 'Your cake order has arrived at our Dhanmondi bakery.',
    badgeClass: 'bg-lavender-100 text-plum-800 border-lavender-300',
    stepIndex: 0,
  },
  confirmed: {
    label: 'Order Confirmed',
    description: 'Our pastry team confirmed your design and delivery slot.',
    badgeClass: 'bg-blue-50 text-blue-800 border-blue-200',
    stepIndex: 1,
  },
  preparing: {
    label: 'Preparing',
    description: 'Fresh sponges, fillings, and buttercream artistry are underway.',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    stepIndex: 2,
  },
  ready_for_delivery: {
    label: 'Ready for Delivery',
    description: 'Chilled, inspected, and boxed in signature Crave & Bake packaging.',
    badgeClass: 'bg-purple-50 text-purple-800 border-purple-200',
    stepIndex: 3,
  },
  out_for_delivery: {
    label: 'Out for Delivery',
    description: 'Our Dhaka courier is carefully en route to your address.',
    badgeClass: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    stepIndex: 4,
  },
  delivered: {
    label: 'Delivered',
    description: 'Delivered safely. Wishing you a joyful celebration!',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    stepIndex: 5,
  },
  cancelled: {
    label: 'Cancelled',
    description: 'This order was cancelled.',
    badgeClass: 'bg-rose-50 text-rose-800 border-rose-200',
    stepIndex: -1,
  },
};

export const ORDER_TIMELINE_STEPS: OrderStatus[] = [
  'received',
  'confirmed',
  'preparing',
  'ready_for_delivery',
  'out_for_delivery',
  'delivered',
];

export function exportToCsv(filename: string, rows: Record<string, unknown>[]): void {
  if (rows.length === 0) return;
  const headers = Object.keys(rows[0]);
  const escape = (val: unknown) => {
    const str = val == null ? '' : String(val);
    return `"${str.replace(/"/g, '""')}"`;
  };
  const csv = [
    headers.map(escape).join(','),
    ...rows.map((r) => headers.map((h) => escape(r[h])).join(',')),
  ].join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function downloadOrderInvoicePdf(order: Order, storeName = 'Crave & Bake'): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  let y = 52;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(75, 36, 90);
  doc.text(storeName, 48, y);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(110, 90, 125);
  y += 18;
  doc.text('Made with Love, Baked with Happiness | Dhanmondi, Jhigatola, Dhaka', 48, y);
  y += 14;
  doc.text('Phone / WhatsApp: 01977649456 | Email: bushraaktar0011@gmail.com', 48, y);

  y += 28;
  doc.setDrawColor(210, 190, 235);
  doc.line(48, y, 547, y);

  y += 24;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(47, 22, 63);
  doc.text(`INVOICE — ${order.order_number}`, 48, y);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`Order Date: ${new Date(order.created_at).toLocaleString()}`, 360, y);

  y += 22;
  doc.text(`Customer: ${order.customer_name}`, 48, y);
  doc.text(`Status: ${ORDER_STATUS_META[order.status].label}`, 360, y);
  y += 15;
  doc.text(`Phone: ${order.customer_phone} | WhatsApp: ${order.customer_whatsapp}`, 48, y);
  doc.text(`Payment: ${order.payment_method.toUpperCase()} (${order.payment_status})`, 360, y);
  y += 15;
  doc.text(`Delivery: ${order.delivery_address}, ${order.delivery_area}, Dhaka`, 48, y);
  y += 15;
  doc.text(`Delivery Slot: ${order.delivery_date} (${order.delivery_time})`, 48, y);

  y += 24;
  doc.setFillColor(244, 235, 252);
  doc.rect(48, y, 499, 22, 'F');
  doc.setFont('helvetica', 'bold');
  doc.text('Cake Item', 56, y + 15);
  doc.text('Specs', 270, y + 15);
  doc.text('Qty', 415, y + 15);
  doc.text('Total (BDT)', 465, y + 15);
  y += 34;

  doc.setFont('helvetica', 'normal');
  for (const item of order.order_items || []) {
    doc.text(item.cake_name.slice(0, 36), 56, y);
    doc.text(`${item.cake_size || '-'} / ${item.cake_flavor || '-'}`, 270, y);
    doc.text(String(item.quantity), 420, y);
    doc.text(`BDT ${Number(item.total_price).toLocaleString()}`, 465, y);
    y += 16;
    if (item.cake_message) {
      doc.setTextColor(120, 95, 135);
      doc.text(`  Message on cake: "${item.cake_message}"`, 56, y);
      doc.setTextColor(47, 22, 63);
      y += 15;
    }
    if (y > 720) {
      doc.addPage();
      y = 52;
    }
  }

  y += 14;
  doc.line(330, y, 547, y);
  y += 18;
  doc.text('Subtotal:', 360, y);
  doc.text(`BDT ${Number(order.subtotal).toLocaleString()}`, 465, y);
  y += 16;
  doc.text('Dhaka Delivery Charge:', 360, y);
  doc.text(`BDT ${Number(order.delivery_charge).toLocaleString()}`, 465, y);
  if (Number(order.discount_amount) > 0) {
    y += 16;
    doc.text(`Discount (${order.coupon_code || ''}):`, 360, y);
    doc.text(`- BDT ${Number(order.discount_amount).toLocaleString()}`, 465, y);
  }
  y += 20;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Final Total:', 360, y);
  doc.text(`BDT ${Number(order.total_amount).toLocaleString()}`, 465, y);

  doc.save(`${order.order_number}-invoice.pdf`);
}
