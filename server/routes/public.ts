import { Router } from 'express';
import crypto from 'node:crypto';
import {
  CategoryModel,
  CouponModel,
  CustomerModel,
  DeliveryAreaModel,
  NotificationModel,
  OrderModel,
  ProductModel,
  ReviewModel,
  WebsiteSettingsModel,
} from '../models/index.ts';
import { broadcastAdminEvent } from '../lib/sse.ts';

const router = Router();

function normalizeBdPhone(phone: string): string {
  const digits = (phone || '').replace(/\D/g, '');
  if (digits.startsWith('880') && digits.length >= 13) return digits.slice(2);
  if (digits.startsWith('88') && digits.length >= 12) return digits.slice(2);
  return digits;
}

router.get('/settings', async (_req, res) => {
  try {
    let settings = await WebsiteSettingsModel.findOne({ key: 'default' });
    if (!settings) {
      settings = await WebsiteSettingsModel.create({ key: 'default' });
    }
    res.json(settings.toJSON());
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.get('/categories', async (_req, res) => {
  try {
    const categories = await CategoryModel.find({ is_visible: true }).sort({
      sort_order: 1,
      name: 1,
    });
    res.json(categories.map((c) => c.toJSON()));
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.get('/products', async (req, res) => {
  try {
    const { categorySlug, featured, bestSeller, search } = req.query;
    const filter: Record<string, unknown> = { is_published: true };

    if (featured === 'true') filter.is_featured = true;
    if (bestSeller === 'true') filter.is_best_seller = true;
    if (typeof search === 'string' && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ name: regex }, { short_description: regex }];
    }

    if (typeof categorySlug === 'string' && categorySlug.trim()) {
      const cat = await CategoryModel.findOne({ slug: categorySlug.trim() });
      if (!cat) {
        res.json([]);
        return;
      }
      filter.category_id = cat._id;
    }

    const products = await ProductModel.find(filter)
      .populate('category_id')
      .sort({ created_at: -1 });

    res.json(
      products.map((p) => {
        const json = p.toJSON() as Record<string, unknown>;
        if (json.category_id && typeof json.category_id === 'object') {
          json.category = json.category_id;
          json.category_id = (json.category as { id: string }).id;
        }
        return json;
      })
    );
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.get('/products/:slug', async (req, res) => {
  try {
    const product = await ProductModel.findOne({
      slug: req.params.slug,
      is_published: true,
    }).populate('category_id');
    if (!product) {
      res.status(404).json({ error: 'Cake not found.' });
      return;
    }
    const json = product.toJSON() as Record<string, unknown>;
    if (json.category_id && typeof json.category_id === 'object') {
      json.category = json.category_id;
      json.category_id = (json.category as { id: string }).id;
    }
    res.json(json);
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.get('/delivery-areas', async (_req, res) => {
  try {
    const areas = await DeliveryAreaModel.find({ is_active: true }).sort({
      sort_order: 1,
      name: 1,
    });
    res.json(areas.map((a) => a.toJSON()));
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.get('/reviews', async (_req, res) => {
  try {
    const reviews = await ReviewModel.find({ status: 'approved' }).sort({
      is_featured: -1,
      created_at: -1,
    });
    res.json(reviews.map((r) => r.toJSON()));
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.post('/reviews', async (req, res) => {
  try {
    const { customer_name, rating, review_text, product_id } = req.body;
    if (!customer_name?.trim() || !review_text?.trim()) {
      res.status(400).json({ error: 'Name and review text are required.' });
      return;
    }
    const review = await ReviewModel.create({
      customer_name: customer_name.trim(),
      rating: Math.min(5, Math.max(1, Number(rating) || 5)),
      review_text: review_text.trim(),
      product_id: product_id || null,
      status: 'pending',
      is_featured: false,
    });
    res.status(201).json(review.toJSON());
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.post('/coupons/validate', async (req, res) => {
  try {
    const { code, subtotal } = req.body;
    if (!code?.trim()) {
      res.json({ valid: false, message: 'Please enter a coupon code.' });
      return;
    }
    const coupon = await CouponModel.findOne({ code: code.trim().toUpperCase() });
    if (!coupon || !coupon.is_active) {
      res.json({ valid: false, message: 'Invalid or inactive coupon code.' });
      return;
    }
    if (coupon.expires_at && coupon.expires_at < new Date()) {
      res.json({ valid: false, message: 'This coupon has expired.' });
      return;
    }
    if (coupon.usage_limit != null && coupon.used_count >= coupon.usage_limit) {
      res.json({ valid: false, message: 'This coupon has reached its usage limit.' });
      return;
    }
    const sub = Number(subtotal) || 0;
    if (sub < coupon.min_order_amount) {
      res.json({
        valid: false,
        message: `Minimum order amount of ৳${coupon.min_order_amount} required.`,
      });
      return;
    }

    let discountAmount = 0;
    if (coupon.discount_type === 'percentage') {
      discountAmount = Math.round(((sub * coupon.discount_value) / 100) * 100) / 100;
      if (coupon.max_discount != null && discountAmount > coupon.max_discount) {
        discountAmount = coupon.max_discount;
      }
    } else {
      discountAmount = Math.min(sub, coupon.discount_value);
    }

    res.json({
      valid: true,
      code: coupon.code,
      discount_type: coupon.discount_type,
      discount_value: coupon.discount_value,
      discount_amount: discountAmount,
      message: `Coupon ${coupon.code} applied (-৳${discountAmount})`,
    });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.post('/orders', async (req, res) => {
  try {
    const payload = req.body;
    const settings = await WebsiteSettingsModel.findOne({ key: 'default' });
    if (settings && !settings.is_store_open) {
      res.status(400).json({
        error: 'Crave & Bake is temporarily closed for new online orders.',
      });
      return;
    }

    const {
      customer_name,
      customer_phone,
      customer_whatsapp,
      delivery_address,
      delivery_area,
      delivery_date,
      delivery_time,
      order_notes,
      payment_method,
      payment_reference,
      coupon_code,
      items,
    } = payload;

    if (
      !customer_name?.trim() ||
      !customer_phone?.trim() ||
      !customer_whatsapp?.trim() ||
      !delivery_address?.trim() ||
      !delivery_area?.trim() ||
      !delivery_date ||
      !delivery_time
    ) {
      res.status(400).json({ error: 'All required checkout fields must be completed.' });
      return;
    }

    const phoneNorm = normalizeBdPhone(customer_phone);
    if (phoneNorm.length < 10) {
      res.status(400).json({ error: 'Please enter a valid Bangladesh mobile number.' });
      return;
    }

    const area = await DeliveryAreaModel.findOne({
      name: new RegExp(`^${delivery_area.trim()}$`, 'i'),
      city: 'Dhaka',
      is_active: true,
    });
    if (!area) {
      res.status(400).json({
        error: 'We currently deliver cakes only within Dhaka. Selected area is unsupported.',
      });
      return;
    }

    if (!Array.isArray(items) || items.length === 0) {
      res.status(400).json({ error: 'Your cart is empty.' });
      return;
    }

    let subtotal = 0;
    const orderItems = [];

    for (const item of items) {
      const qty = Math.max(1, Number(item.quantity) || 1);
      const product = await ProductModel.findOne({
        _id: item.product_id,
        is_published: true,
        is_available: true,
      });
      if (!product) {
        res.status(400).json({ error: 'One of the selected cakes is unavailable.' });
        return;
      }

      const matchedSize = (product.sizes || []).find(
        (s) => s.label?.toLowerCase() === (item.cake_size || '').toLowerCase()
      );
      const sizeDelta = matchedSize ? Number(matchedSize.price_delta || 0) : 0;
      const unitPrice = (product.discount_price ?? product.base_price) + sizeDelta;
      const lineTotal = unitPrice * qty;
      subtotal += lineTotal;

      orderItems.push({
        product_id: product._id,
        item_type: 'standard',
        cake_name: product.name,
        product_image: product.images?.[0] || null,
        cake_size: item.cake_size || '1 Pound',
        cake_flavor: item.cake_flavor || 'Classic Vanilla',
        quantity: qty,
        unit_price: unitPrice,
        total_price: lineTotal,
        cake_message: item.cake_message?.trim() || null,
        custom_instructions: item.custom_instructions?.trim() || null,
        delivery_date: item.delivery_date || delivery_date,
      });
    }

    const minOrder = settings?.minimum_order_amount ?? 500;
    if (subtotal < minOrder) {
      res.status(400).json({ error: `Minimum cake order amount is ৳${minOrder}.` });
      return;
    }

    let discountAmount = 0;
    let appliedCode: string | null = null;
    if (coupon_code?.trim()) {
      const coupon = await CouponModel.findOne({
        code: coupon_code.trim().toUpperCase(),
        is_active: true,
      });
      if (coupon) {
        if (coupon.discount_type === 'percentage') {
          discountAmount = Math.round(((subtotal * coupon.discount_value) / 100) * 100) / 100;
          if (coupon.max_discount != null && discountAmount > coupon.max_discount) {
            discountAmount = coupon.max_discount;
          }
        } else {
          discountAmount = Math.min(subtotal, coupon.discount_value);
        }
        appliedCode = coupon.code;
        coupon.used_count += 1;
        await coupon.save();
      }
    }

    const deliveryCharge = area.delivery_charge;
    const totalAmount = Math.max(0, subtotal - discountAmount) + deliveryCharge;
    const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randPart = crypto.randomBytes(3).toString('hex').toUpperCase().slice(0, 5);
    const orderNumber = `CB-${datePart}-${randPart}`;

    const customer = await CustomerModel.findOneAndUpdate(
      { phone_normalized: phoneNorm },
      {
        $set: {
          full_name: customer_name.trim(),
          phone: customer_phone.trim(),
          whatsapp: customer_whatsapp.trim(),
          default_address: delivery_address.trim(),
          default_area: area.name,
          last_order_at: new Date(),
        },
        $inc: {
          total_orders: 1,
          total_spent: totalAmount,
        },
      },
      { upsert: true, new: true }
    );

    const order = await OrderModel.create({
      order_number: orderNumber,
      customer_id: customer._id,
      customer_name: customer_name.trim(),
      customer_phone: customer_phone.trim(),
      customer_phone_normalized: phoneNorm,
      customer_whatsapp: customer_whatsapp.trim(),
      delivery_address: delivery_address.trim(),
      delivery_area: area.name,
      delivery_city: 'Dhaka',
      delivery_date,
      delivery_time,
      order_notes: order_notes?.trim() || null,
      payment_method,
      payment_status: 'pending',
      payment_reference: payment_reference?.trim() || null,
      coupon_code: appliedCode,
      subtotal,
      delivery_charge: deliveryCharge,
      discount_amount: discountAmount,
      total_amount: totalAmount,
      status: 'received',
      order_items: orderItems,
    });

    const itemSummary = orderItems
      .map((i) => `${i.cake_name} (${i.cake_size || 'Standard'}) × ${i.quantity}`)
      .join(', ');
    const notification = await NotificationModel.create({
      type: 'new_order',
      title: `New Order ${orderNumber}`,
      message: `${customer_name.trim()} ordered: ${itemSummary} — ৳${totalAmount} (${area.name}, ${delivery_date}).`,
      order_id: order._id,
      is_read: false,
    });

    broadcastAdminEvent('new_order', {
      order: order.toJSON(),
      notification: notification.toJSON(),
    });

    res.status(201).json({
      order_id: String(order._id),
      order_number: order.order_number,
      customer_name: order.customer_name,
      customer_phone: order.customer_phone,
      delivery_area: order.delivery_area,
      delivery_address: order.delivery_address,
      delivery_date: order.delivery_date,
      delivery_time: order.delivery_time,
      payment_method: order.payment_method,
      subtotal: order.subtotal,
      delivery_charge: order.delivery_charge,
      discount_amount: order.discount_amount,
      total_amount: order.total_amount,
      status: order.status,
      items: order.order_items,
      created_at: order.created_at,
    });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

export default router;
