// api/index.ts
import "dotenv/config";
import express from "express";
import path2 from "node:path";
import cors from "cors";
import helmet from "helmet";
import mongoose3 from "mongoose";

// server/config/db.ts
import mongoose from "mongoose";
var isConnecting = false;
var shutdownRegistered = false;
function getMongoStatusLabel() {
  switch (mongoose.connection.readyState) {
    case 1:
      return "connected";
    case 2:
      return "connecting";
    case 3:
      return "disconnecting";
    default:
      return "disconnected";
  }
}
async function connectDatabase() {
  if (mongoose.connection.readyState === 1 || isConnecting) {
    return;
  }
  const uri = process.env.MONGODB_URI;
  if (!uri || uri.includes("<YOUR_PASSWORD>") || uri.includes("<username>")) {
    throw new Error(
      "MONGODB_URI is not configured with a valid password and cluster host in .env."
    );
  }
  isConnecting = true;
  try {
    mongoose.connection.on("error", (err) => {
      console.error("MongoDB connection error:", err.message);
    });
    mongoose.connection.on("disconnected", () => {
      console.warn("MongoDB disconnected.");
    });
    await mongoose.connect(uri);
    const dbName = mongoose.connection.name || "crave_bake";
    console.log(`MongoDB Atlas connected (database: ${dbName})`);
    if (!shutdownRegistered) {
      shutdownRegistered = true;
      const gracefulShutdown = async (signal) => {
        console.log(`Received ${signal}. Closing MongoDB connection...`);
        await mongoose.disconnect();
        process.exit(0);
      };
      process.on("SIGINT", () => void gracefulShutdown("SIGINT"));
      process.on("SIGTERM", () => void gracefulShutdown("SIGTERM"));
    }
  } finally {
    isConnecting = false;
  }
}

// server/middleware/sanitize.ts
function stripDangerousKeys(obj) {
  if (Array.isArray(obj)) {
    return obj.map(stripDangerousKeys);
  }
  if (obj && typeof obj === "object") {
    const clean = {};
    for (const [key, val] of Object.entries(obj)) {
      if (key.startsWith("$") || key.includes(".")) continue;
      clean[key] = stripDangerousKeys(val);
    }
    return clean;
  }
  return obj;
}
function sanitizeMongoInput(req, _res, next) {
  if (req.body && typeof req.body === "object") {
    req.body = stripDangerousKeys(req.body);
  }
  next();
}

// server/routes/public.ts
import { Router } from "express";
import crypto from "node:crypto";

// server/models/index.ts
import mongoose2, { Schema } from "mongoose";
var baseOptions = {
  timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  toJSON: {
    virtuals: true,
    transform: (_doc, ret) => {
      ret.id = String(ret._id);
      delete ret._id;
      delete ret.__v;
      return ret;
    }
  }
};
var userSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password_hash: { type: String, required: true },
    full_name: { type: String, default: "Crave & Bake Admin" },
    role: { type: String, enum: ["customer", "admin", "staff"], default: "customer" }
  },
  baseOptions
);
var categorySchema = new Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    description: { type: String, default: null },
    image_url: { type: String, default: null },
    is_visible: { type: Boolean, default: true },
    sort_order: { type: Number, default: 0 }
  },
  baseOptions
);
var productSchema = new Schema(
  {
    category_id: { type: Schema.Types.ObjectId, ref: "Category", default: null },
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    short_description: { type: String, default: null },
    description: { type: String, default: null },
    base_price: { type: Number, required: true, min: 0 },
    discount_price: { type: Number, default: null },
    images: { type: [String], default: [] },
    sizes: {
      type: [{ label: String, price_delta: Number }],
      default: [
        { label: "1 Pound", price_delta: 0 },
        { label: "2 Pounds", price_delta: 1100 }
      ]
    },
    flavors: { type: [String], default: ["Classic Vanilla", "Belgian Chocolate"] },
    is_available: { type: Boolean, default: true },
    stock_quantity: { type: Number, default: null },
    is_featured: { type: Boolean, default: false },
    is_best_seller: { type: Boolean, default: false },
    is_published: { type: Boolean, default: true },
    preparation_hours: { type: Number, default: 12 },
    meta_title: { type: String, default: null },
    meta_description: { type: String, default: null }
  },
  baseOptions
);
var customerSchema = new Schema(
  {
    full_name: { type: String, required: true },
    phone: { type: String, required: true },
    phone_normalized: { type: String, required: true, unique: true },
    whatsapp: { type: String, default: null },
    email: { type: String, default: null },
    default_address: { type: String, default: null },
    default_area: { type: String, default: null },
    total_orders: { type: Number, default: 0 },
    total_spent: { type: Number, default: 0 },
    last_order_at: { type: Date, default: null }
  },
  baseOptions
);
var deliveryAreaSchema = new Schema(
  {
    name: { type: String, required: true, unique: true },
    city: { type: String, default: "Dhaka" },
    delivery_charge: { type: Number, default: 150, min: 0 },
    estimated_time: { type: String, default: "Same Day / Scheduled Slot" },
    is_active: { type: Boolean, default: true },
    sort_order: { type: Number, default: 0 }
  },
  baseOptions
);
var couponSchema = new Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    discount_type: { type: String, enum: ["percentage", "fixed"], required: true },
    discount_value: { type: Number, required: true, min: 1 },
    min_order_amount: { type: Number, default: 0 },
    max_discount: { type: Number, default: null },
    usage_limit: { type: Number, default: null },
    used_count: { type: Number, default: 0 },
    expires_at: { type: Date, default: null },
    is_active: { type: Boolean, default: true }
  },
  baseOptions
);
var orderItemSchema = new Schema({
  product_id: { type: Schema.Types.ObjectId, ref: "Product", default: null },
  item_type: { type: String, enum: ["standard"], default: "standard" },
  cake_name: { type: String, required: true },
  product_image: { type: String, default: null },
  cake_size: { type: String, default: null },
  cake_flavor: { type: String, default: null },
  quantity: { type: Number, required: true, min: 1 },
  unit_price: { type: Number, required: true, min: 0 },
  total_price: { type: Number, required: true, min: 0 },
  cake_message: { type: String, default: null },
  custom_instructions: { type: String, default: null },
  delivery_date: { type: String, default: null }
});
var orderSchema = new Schema(
  {
    order_number: { type: String, required: true, unique: true },
    customer_id: { type: Schema.Types.ObjectId, ref: "Customer", default: null },
    customer_name: { type: String, required: true },
    customer_phone: { type: String, required: true },
    customer_phone_normalized: { type: String, required: true },
    customer_whatsapp: { type: String, required: true },
    delivery_address: { type: String, required: true },
    delivery_area: { type: String, required: true },
    delivery_city: { type: String, default: "Dhaka" },
    delivery_date: { type: String, required: true },
    delivery_time: { type: String, required: true },
    order_notes: { type: String, default: null },
    payment_method: { type: String, enum: ["cod", "bkash", "nagad"], required: true },
    payment_status: {
      type: String,
      enum: ["pending", "paid", "failed", "refunded"],
      default: "pending"
    },
    payment_reference: { type: String, default: null },
    coupon_code: { type: String, default: null },
    subtotal: { type: Number, required: true, min: 0 },
    delivery_charge: { type: Number, required: true, min: 0 },
    discount_amount: { type: Number, default: 0, min: 0 },
    total_amount: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: [
        "received",
        "confirmed",
        "preparing",
        "ready_for_delivery",
        "out_for_delivery",
        "delivered",
        "cancelled"
      ],
      default: "received"
    },
    admin_notes: { type: String, default: null },
    order_items: { type: [orderItemSchema], default: [] }
  },
  baseOptions
);
var reviewSchema = new Schema(
  {
    product_id: { type: Schema.Types.ObjectId, ref: "Product", default: null },
    customer_name: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    review_text: { type: String, required: true },
    cake_image_url: { type: String, default: null },
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
    is_featured: { type: Boolean, default: false }
  },
  baseOptions
);
var websiteSettingsSchema = new Schema(
  {
    key: { type: String, default: "default", unique: true },
    store_name: { type: String, default: "Crave & Bake" },
    tagline: { type: String, default: "Made with Love, Baked with Happiness." },
    logo_url: { type: String, default: "/brand/crave-and-bake-logo.jpg" },
    hero_title: { type: String, default: "Handcrafted Couture Cakes Baked Fresh in Dhaka" },
    hero_subtitle: {
      type: String,
      default: "Bespoke celebration tiers, velvety ganaches, and delicate floral buttercream sculpted for life's sweetest milestones."
    },
    hero_cta_primary: { type: String, default: "Order Your Cake" },
    hero_cta_secondary: { type: String, default: "Explore Our Cakes" },
    hero_images: { type: [String], default: ["/images/editorial-atelier.jpg"] },
    promo_banner_title: {
      type: String,
      default: "Complimentary Custom Topper on Signature Celebration Cakes"
    },
    promo_banner_subtitle: {
      type: String,
      default: "Book your Dhaka birthday or anniversary centerpiece at least 24 hours ahead."
    },
    promo_banner_image: { type: String, default: "/images/og-banner.jpg" },
    promo_banner_active: { type: Boolean, default: true },
    about_title: { type: String, default: "Artisan Patisserie Crafted with Love in Dhanmondi" },
    about_content: {
      type: String,
      default: "Every Crave & Bake creation begins with European-style cultured butter, Belgian couverture chocolate, seasonal berries, and unhurried small-batch baking from our Dhanmondi studio."
    },
    phone: { type: String, default: "01977649456" },
    whatsapp: { type: String, default: "01977649456" },
    email: { type: String, default: "bushraaktar0011@gmail.com" },
    facebook_url: {
      type: String,
      default: "https://www.facebook.com/profile.php?id=61596190863417&sk=directory_contact_info"
    },
    address: { type: String, default: "Dhanmondi, Jhigatola, Dhaka, Bangladesh." },
    delivery_policy: { type: String, default: "We currently deliver cakes only within Dhaka." },
    footer_text: {
      type: String,
      default: "Handcrafted luxury celebration cakes baked to order in Dhanmondi, Dhaka."
    },
    currency_code: { type: String, default: "BDT" },
    currency_symbol: { type: String, default: "\u09F3" },
    minimum_order_amount: { type: Number, default: 500 },
    is_store_open: { type: Boolean, default: true },
    payment_instructions: {
      type: {
        cod: String,
        bkash: String,
        nagad: String
      },
      default: {
        cod: "Pay in cash upon cake delivery within Dhaka.",
        bkash: "Payment instructions can be configured by the store administrator in Settings.",
        nagad: "Payment instructions can be configured by the store administrator in Settings."
      }
    }
  },
  baseOptions
);
var notificationSchema = new Schema(
  {
    type: { type: String, default: "new_order" },
    title: { type: String, required: true },
    message: { type: String, required: true },
    order_id: { type: Schema.Types.ObjectId, ref: "Order", default: null },
    is_read: { type: Boolean, default: false }
  },
  baseOptions
);
var UserModel = mongoose2.model("User", userSchema);
var CategoryModel = mongoose2.model("Category", categorySchema);
var ProductModel = mongoose2.model("Product", productSchema);
var CustomerModel = mongoose2.model("Customer", customerSchema);
var DeliveryAreaModel = mongoose2.model("DeliveryArea", deliveryAreaSchema);
var CouponModel = mongoose2.model("Coupon", couponSchema);
var OrderModel = mongoose2.model("Order", orderSchema);
var ReviewModel = mongoose2.model("Review", reviewSchema);
var WebsiteSettingsModel = mongoose2.model("WebsiteSettings", websiteSettingsSchema);
var NotificationModel = mongoose2.model("Notification", notificationSchema);

// server/lib/sse.ts
var clients = /* @__PURE__ */ new Set();
function addSseClient(res) {
  clients.add(res);
  res.on("close", () => {
    clients.delete(res);
  });
}
function broadcastAdminEvent(event, data) {
  const payload = `event: ${event}
data: ${JSON.stringify(data)}

`;
  for (const client of clients) {
    client.write(payload);
  }
}

// server/routes/public.ts
var router = Router();
function normalizeBdPhone(phone) {
  const digits = (phone || "").replace(/\D/g, "");
  if (digits.startsWith("880") && digits.length >= 13) return digits.slice(2);
  if (digits.startsWith("88") && digits.length >= 12) return digits.slice(2);
  return digits;
}
router.get("/settings", async (_req, res) => {
  try {
    let settings = await WebsiteSettingsModel.findOne({ key: "default" });
    if (!settings) {
      settings = await WebsiteSettingsModel.create({ key: "default" });
    }
    res.json(settings.toJSON());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
router.get("/categories", async (_req, res) => {
  try {
    const categories = await CategoryModel.find({ is_visible: true }).sort({
      sort_order: 1,
      name: 1
    });
    res.json(categories.map((c) => c.toJSON()));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
router.get("/products", async (req, res) => {
  try {
    const { categorySlug, featured, bestSeller, search } = req.query;
    const filter = { is_published: true };
    if (featured === "true") filter.is_featured = true;
    if (bestSeller === "true") filter.is_best_seller = true;
    if (typeof search === "string" && search.trim()) {
      const regex = new RegExp(search.trim(), "i");
      filter.$or = [{ name: regex }, { short_description: regex }];
    }
    if (typeof categorySlug === "string" && categorySlug.trim()) {
      const cat = await CategoryModel.findOne({ slug: categorySlug.trim() });
      if (!cat) {
        res.json([]);
        return;
      }
      filter.category_id = cat._id;
    }
    const products = await ProductModel.find(filter).populate("category_id").sort({ created_at: -1 });
    res.json(
      products.map((p) => {
        const json = p.toJSON();
        if (json.category_id && typeof json.category_id === "object") {
          json.category = json.category_id;
          json.category_id = json.category.id;
        }
        return json;
      })
    );
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
router.get("/products/:slug", async (req, res) => {
  try {
    const product = await ProductModel.findOne({
      slug: req.params.slug,
      is_published: true
    }).populate("category_id");
    if (!product) {
      res.status(404).json({ error: "Cake not found." });
      return;
    }
    const json = product.toJSON();
    if (json.category_id && typeof json.category_id === "object") {
      json.category = json.category_id;
      json.category_id = json.category.id;
    }
    res.json(json);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
router.get("/delivery-areas", async (_req, res) => {
  try {
    const areas = await DeliveryAreaModel.find({ is_active: true }).sort({
      sort_order: 1,
      name: 1
    });
    res.json(areas.map((a) => a.toJSON()));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
router.get("/reviews", async (_req, res) => {
  try {
    const reviews = await ReviewModel.find({ status: "approved" }).sort({
      is_featured: -1,
      created_at: -1
    });
    res.json(reviews.map((r) => r.toJSON()));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
router.post("/reviews", async (req, res) => {
  try {
    const { customer_name, rating, review_text, product_id } = req.body;
    if (!customer_name?.trim() || !review_text?.trim()) {
      res.status(400).json({ error: "Name and review text are required." });
      return;
    }
    const review = await ReviewModel.create({
      customer_name: customer_name.trim(),
      rating: Math.min(5, Math.max(1, Number(rating) || 5)),
      review_text: review_text.trim(),
      product_id: product_id || null,
      status: "pending",
      is_featured: false
    });
    res.status(201).json(review.toJSON());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
router.post("/coupons/validate", async (req, res) => {
  try {
    const { code, subtotal } = req.body;
    if (!code?.trim()) {
      res.json({ valid: false, message: "Please enter a coupon code." });
      return;
    }
    const coupon = await CouponModel.findOne({ code: code.trim().toUpperCase() });
    if (!coupon || !coupon.is_active) {
      res.json({ valid: false, message: "Invalid or inactive coupon code." });
      return;
    }
    if (coupon.expires_at && coupon.expires_at < /* @__PURE__ */ new Date()) {
      res.json({ valid: false, message: "This coupon has expired." });
      return;
    }
    if (coupon.usage_limit != null && coupon.used_count >= coupon.usage_limit) {
      res.json({ valid: false, message: "This coupon has reached its usage limit." });
      return;
    }
    const sub = Number(subtotal) || 0;
    if (sub < coupon.min_order_amount) {
      res.json({
        valid: false,
        message: `Minimum order amount of \u09F3${coupon.min_order_amount} required.`
      });
      return;
    }
    let discountAmount = 0;
    if (coupon.discount_type === "percentage") {
      discountAmount = Math.round(sub * coupon.discount_value / 100 * 100) / 100;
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
      message: `Coupon ${coupon.code} applied (-\u09F3${discountAmount})`
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
router.post("/orders", async (req, res) => {
  try {
    const payload = req.body;
    const settings = await WebsiteSettingsModel.findOne({ key: "default" });
    if (settings && !settings.is_store_open) {
      res.status(400).json({
        error: "Crave & Bake is temporarily closed for new online orders."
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
      items
    } = payload;
    if (!customer_name?.trim() || !customer_phone?.trim() || !customer_whatsapp?.trim() || !delivery_address?.trim() || !delivery_area?.trim() || !delivery_date || !delivery_time) {
      res.status(400).json({ error: "All required checkout fields must be completed." });
      return;
    }
    const phoneNorm = normalizeBdPhone(customer_phone);
    if (phoneNorm.length < 10) {
      res.status(400).json({ error: "Please enter a valid Bangladesh mobile number." });
      return;
    }
    const area = await DeliveryAreaModel.findOne({
      name: new RegExp(`^${delivery_area.trim()}$`, "i"),
      city: "Dhaka",
      is_active: true
    });
    if (!area) {
      res.status(400).json({
        error: "We currently deliver cakes only within Dhaka. Selected area is unsupported."
      });
      return;
    }
    if (!Array.isArray(items) || items.length === 0) {
      res.status(400).json({ error: "Your cart is empty." });
      return;
    }
    let subtotal = 0;
    const orderItems = [];
    for (const item of items) {
      const qty = Math.max(1, Number(item.quantity) || 1);
      const product = await ProductModel.findOne({
        _id: item.product_id,
        is_published: true,
        is_available: true
      });
      if (!product) {
        res.status(400).json({ error: "One of the selected cakes is unavailable." });
        return;
      }
      const matchedSize = (product.sizes || []).find(
        (s) => s.label?.toLowerCase() === (item.cake_size || "").toLowerCase()
      );
      const sizeDelta = matchedSize ? Number(matchedSize.price_delta || 0) : 0;
      const unitPrice = (product.discount_price ?? product.base_price) + sizeDelta;
      const lineTotal = unitPrice * qty;
      subtotal += lineTotal;
      orderItems.push({
        product_id: product._id,
        item_type: "standard",
        cake_name: product.name,
        product_image: product.images?.[0] || null,
        cake_size: item.cake_size || "1 Pound",
        cake_flavor: item.cake_flavor || "Classic Vanilla",
        quantity: qty,
        unit_price: unitPrice,
        total_price: lineTotal,
        cake_message: item.cake_message?.trim() || null,
        custom_instructions: item.custom_instructions?.trim() || null,
        delivery_date: item.delivery_date || delivery_date
      });
    }
    const minOrder = settings?.minimum_order_amount ?? 500;
    if (subtotal < minOrder) {
      res.status(400).json({ error: `Minimum cake order amount is \u09F3${minOrder}.` });
      return;
    }
    let discountAmount = 0;
    let appliedCode = null;
    if (coupon_code?.trim()) {
      const coupon = await CouponModel.findOne({
        code: coupon_code.trim().toUpperCase(),
        is_active: true
      });
      if (coupon) {
        if (coupon.discount_type === "percentage") {
          discountAmount = Math.round(subtotal * coupon.discount_value / 100 * 100) / 100;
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
    const datePart = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10).replace(/-/g, "");
    const randPart = crypto.randomBytes(3).toString("hex").toUpperCase().slice(0, 5);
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
          last_order_at: /* @__PURE__ */ new Date()
        },
        $inc: {
          total_orders: 1,
          total_spent: totalAmount
        }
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
      delivery_city: "Dhaka",
      delivery_date,
      delivery_time,
      order_notes: order_notes?.trim() || null,
      payment_method,
      payment_status: "pending",
      payment_reference: payment_reference?.trim() || null,
      coupon_code: appliedCode,
      subtotal,
      delivery_charge: deliveryCharge,
      discount_amount: discountAmount,
      total_amount: totalAmount,
      status: "received",
      order_items: orderItems
    });
    const notification = await NotificationModel.create({
      type: "new_order",
      title: `New Order ${orderNumber}`,
      message: `${customer_name.trim()} placed a \u09F3${totalAmount} order for ${area.name} (${delivery_date}).`,
      order_id: order._id,
      is_read: false
    });
    broadcastAdminEvent("new_order", {
      order: order.toJSON(),
      notification: notification.toJSON()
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
      created_at: order.created_at
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
var public_default = router;

// server/routes/admin.ts
import { Router as Router2 } from "express";
import bcrypt from "bcryptjs";
import multer from "multer";
import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { v2 as cloudinary } from "cloudinary";

// server/middleware/auth.ts
import jwt from "jsonwebtoken";
function getJwtSecret() {
  return process.env.JWT_SECRET || "crave-and-bake-dev-secret-change-in-production";
}
function signAdminToken(payload) {
  return jwt.sign(payload, getJwtSecret(), { expiresIn: "7d" });
}
function requireAdmin(req, res, next) {
  const authHeader = req.headers.authorization;
  const queryToken = typeof req.query.token === "string" ? req.query.token : null;
  const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : queryToken;
  if (!token) {
    res.status(401).json({ error: "Authentication required." });
    return;
  }
  try {
    const decoded = jwt.verify(token, getJwtSecret());
    if (decoded.role !== "admin") {
      res.status(403).json({ error: "Administrator privileges required." });
      return;
    }
    req.admin = decoded;
    next();
  } catch {
    res.status(401).json({ error: "Invalid or expired session token." });
  }
}

// server/routes/admin.ts
var router2 = Router2();
var upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }
});
function configureCloudinary() {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
  });
}
router2.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email?.trim() || !password) {
      res.status(400).json({ error: "Username/Email and password are required." });
      return;
    }
    const normalizedEmail = email.trim().toLowerCase();
    let user = await UserModel.findOne({
      $or: [
        { email: normalizedEmail },
        { full_name: new RegExp(`^${normalizedEmail.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") }
      ]
    });
    if (!user) {
      const adminCount = await UserModel.countDocuments({ role: "admin" });
      const envEmail = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
      const envPassword = process.env.ADMIN_PASSWORD || "";
      const isDefaultBusra = normalizedEmail === "busra" && password === "busra";
      if (isDefaultBusra || adminCount === 0 && envEmail && envPassword && normalizedEmail === envEmail && password === envPassword) {
        const hash = await bcrypt.hash(password, 10);
        user = await UserModel.create({
          email: isDefaultBusra ? "busra" : normalizedEmail,
          password_hash: hash,
          full_name: isDefaultBusra ? "busra" : process.env.ADMIN_FULL_NAME || "admin",
          role: "admin"
        });
      }
    }
    if (!user || user.role !== "admin") {
      res.status(401).json({ error: "Invalid administrator credentials." });
      return;
    }
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      res.status(401).json({ error: "Invalid administrator credentials." });
      return;
    }
    const token = signAdminToken({
      id: String(user._id),
      email: user.email,
      role: user.role
    });
    res.json({
      token,
      user: {
        id: String(user._id),
        email: user.email,
        full_name: user.full_name,
        role: user.role
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
router2.use(requireAdmin);
router2.get("/me", async (req, res) => {
  const user = await UserModel.findById(req.admin?.id).select("-password_hash");
  if (!user) {
    res.status(404).json({ error: "Admin user not found." });
    return;
  }
  res.json(user.toJSON());
});
router2.get("/notifications/stream", (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();
  res.write('event: connected\ndata: {"ok":true}\n\n');
  addSseClient(res);
});
router2.get("/notifications", async (_req, res) => {
  const list = await NotificationModel.find().sort({ created_at: -1 }).limit(40);
  res.json(list.map((n) => n.toJSON()));
});
router2.post("/notifications/mark-read", async (req, res) => {
  const { ids } = req.body || {};
  if (Array.isArray(ids) && ids.length > 0) {
    await NotificationModel.updateMany({ _id: { $in: ids } }, { is_read: true });
  } else {
    await NotificationModel.updateMany({ is_read: false }, { is_read: true });
  }
  res.json({ ok: true });
});
router2.post("/upload", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      res.status(400).json({ error: "No image file provided." });
      return;
    }
    const hasCloudinary = process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET;
    if (!hasCloudinary) {
      const uploadsDir = path.join(process.cwd(), "public", "uploads");
      fs.mkdirSync(uploadsDir, { recursive: true });
      const rawExt = path.extname(req.file.originalname || "").toLowerCase();
      const safeExt = [".jpg", ".jpeg", ".png", ".webp", ".gif"].includes(rawExt) ? rawExt : ".jpg";
      const filename = `cake-${Date.now()}-${randomUUID().slice(0, 8)}${safeExt}`;
      fs.writeFileSync(path.join(uploadsDir, filename), req.file.buffer);
      res.json({ url: `/uploads/${filename}` });
      return;
    }
    configureCloudinary();
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: "crave-and-bake", resource_type: "image" },
        (error, uploaded) => {
          if (error || !uploaded) return reject(error || new Error("Upload failed"));
          resolve(uploaded);
        }
      );
      stream.end(req.file.buffer);
    });
    res.json({ url: result.secure_url });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
router2.get("/orders", async (_req, res) => {
  const orders = await OrderModel.find().sort({ created_at: -1 });
  res.json(orders.map((o) => o.toJSON()));
});
router2.get("/orders/:id", async (req, res) => {
  const order = await OrderModel.findById(req.params.id);
  if (!order) {
    res.status(404).json({ error: "Order not found." });
    return;
  }
  res.json(order.toJSON());
});
router2.patch("/orders/:id", async (req, res) => {
  const order = await OrderModel.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });
  if (!order) {
    res.status(404).json({ error: "Order not found." });
    return;
  }
  res.json(order.toJSON());
});
router2.delete("/orders/:id", async (req, res) => {
  await OrderModel.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});
router2.get("/products", async (_req, res) => {
  const products = await ProductModel.find().populate("category_id").sort({ created_at: -1 });
  res.json(
    products.map((p) => {
      const json = p.toJSON();
      if (json.category_id && typeof json.category_id === "object") {
        json.category = json.category_id;
        json.category_id = json.category.id;
      }
      return json;
    })
  );
});
router2.post("/products", async (req, res) => {
  try {
    const created = await ProductModel.create(req.body);
    const populated = await created.populate("category_id");
    res.status(201).json(populated.toJSON());
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});
router2.put("/products/:id", async (req, res) => {
  try {
    const updated = await ProductModel.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    }).populate("category_id");
    if (!updated) {
      res.status(404).json({ error: "Product not found." });
      return;
    }
    res.json(updated.toJSON());
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});
router2.delete("/products/:id", async (req, res) => {
  await ProductModel.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});
router2.get("/categories", async (_req, res) => {
  const categories = await CategoryModel.find().sort({ sort_order: 1, name: 1 });
  res.json(categories.map((c) => c.toJSON()));
});
router2.post("/categories", async (req, res) => {
  const created = await CategoryModel.create(req.body);
  res.status(201).json(created.toJSON());
});
router2.put("/categories/:id", async (req, res) => {
  const updated = await CategoryModel.findByIdAndUpdate(req.params.id, req.body, {
    new: true
  });
  res.json(updated?.toJSON());
});
router2.delete("/categories/:id", async (req, res) => {
  await CategoryModel.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});
router2.get("/customers", async (_req, res) => {
  const customers = await CustomerModel.find().sort({ last_order_at: -1 });
  res.json(customers.map((c) => c.toJSON()));
});
router2.get("/customers/:id/orders", async (req, res) => {
  const orders = await OrderModel.find({ customer_id: req.params.id }).sort({
    created_at: -1
  });
  res.json(orders.map((o) => o.toJSON()));
});
router2.get("/reviews", async (_req, res) => {
  const reviews = await ReviewModel.find().sort({ created_at: -1 });
  res.json(reviews.map((r) => r.toJSON()));
});
router2.patch("/reviews/:id", async (req, res) => {
  const updated = await ReviewModel.findByIdAndUpdate(req.params.id, req.body, {
    new: true
  });
  res.json(updated?.toJSON());
});
router2.delete("/reviews/:id", async (req, res) => {
  await ReviewModel.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});
router2.get("/coupons", async (_req, res) => {
  const coupons = await CouponModel.find().sort({ created_at: -1 });
  res.json(coupons.map((c) => c.toJSON()));
});
router2.post("/coupons", async (req, res) => {
  const created = await CouponModel.create(req.body);
  res.status(201).json(created.toJSON());
});
router2.put("/coupons/:id", async (req, res) => {
  const updated = await CouponModel.findByIdAndUpdate(req.params.id, req.body, {
    new: true
  });
  res.json(updated?.toJSON());
});
router2.delete("/coupons/:id", async (req, res) => {
  await CouponModel.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});
router2.put("/settings", async (req, res) => {
  const updated = await WebsiteSettingsModel.findOneAndUpdate(
    { key: "default" },
    { $set: req.body },
    { upsert: true, new: true }
  );
  res.json(updated.toJSON());
});
router2.get("/delivery-areas", async (_req, res) => {
  const areas = await DeliveryAreaModel.find().sort({ sort_order: 1, name: 1 });
  res.json(areas.map((a) => a.toJSON()));
});
router2.post("/delivery-areas", async (req, res) => {
  const created = await DeliveryAreaModel.create({ ...req.body, city: "Dhaka" });
  res.status(201).json(created.toJSON());
});
router2.delete("/delivery-areas/:id", async (req, res) => {
  await DeliveryAreaModel.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});
var admin_default = router2;

// api/index.ts
var app = express();
app.use(helmet());
app.use(
  cors({
    origin: true,
    credentials: true
  })
);
app.use(express.json({ limit: "5mb" }));
app.use(sanitizeMongoInput);
app.use("/uploads", express.static(path2.join(process.cwd(), "public", "uploads")));
var dbPromise = null;
async function ensureDb() {
  if (mongoose3.connection.readyState === 1) return;
  if (!dbPromise) {
    dbPromise = connectDatabase().catch((err) => {
      dbPromise = null;
      throw err;
    });
  }
  await dbPromise;
}
app.use(async (_req, _res, next) => {
  try {
    await ensureDb();
    next();
  } catch (err) {
    next(err);
  }
});
app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    server: "running",
    mongodb: getMongoStatusLabel(),
    database: mongoose3.connection.name || null,
    environment: process.env.NODE_ENV || "production",
    service: "Crave & Bake API"
  });
});
app.use("/api", public_default);
app.use("/api/admin", admin_default);
app.use((err, _req, res, _next) => {
  console.error("Vercel API Error:", err);
  res.status(500).json({ error: err?.message || "Internal server error" });
});
var index_default = app;
export {
  index_default as default
};
