import mongoose, { Schema } from 'mongoose';

const baseOptions = {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  toJSON: {
    virtuals: true,
    transform: (_doc: unknown, ret: Record<string, unknown>) => {
      ret.id = String(ret._id);
      delete ret._id;
      delete ret.__v;
      return ret;
    },
  },
};

const userSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password_hash: { type: String, required: true },
    full_name: { type: String, default: 'Crave & Bake Admin' },
    role: { type: String, enum: ['customer', 'admin', 'staff'], default: 'customer' },
  },
  baseOptions
);

const categorySchema = new Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    description: { type: String, default: null },
    image_url: { type: String, default: null },
    is_visible: { type: Boolean, default: true },
    sort_order: { type: Number, default: 0 },
  },
  baseOptions
);

const productSchema = new Schema(
  {
    category_id: { type: Schema.Types.ObjectId, ref: 'Category', default: null },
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
        { label: '1 Pound', price_delta: 0 },
        { label: '2 Pounds', price_delta: 1100 },
      ],
    },
    flavors: { type: [String], default: ['Classic Vanilla', 'Belgian Chocolate'] },
    is_available: { type: Boolean, default: true },
    stock_quantity: { type: Number, default: null },
    is_featured: { type: Boolean, default: false },
    is_best_seller: { type: Boolean, default: false },
    is_published: { type: Boolean, default: true },
    preparation_hours: { type: Number, default: 12 },
    meta_title: { type: String, default: null },
    meta_description: { type: String, default: null },
  },
  baseOptions
);

const customerSchema = new Schema(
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
    last_order_at: { type: Date, default: null },
  },
  baseOptions
);

const deliveryAreaSchema = new Schema(
  {
    name: { type: String, required: true, unique: true },
    city: { type: String, default: 'Dhaka' },
    delivery_charge: { type: Number, default: 150, min: 0 },
    estimated_time: { type: String, default: 'Same Day / Scheduled Slot' },
    is_active: { type: Boolean, default: true },
    sort_order: { type: Number, default: 0 },
  },
  baseOptions
);

const couponSchema = new Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    discount_type: { type: String, enum: ['percentage', 'fixed'], required: true },
    discount_value: { type: Number, required: true, min: 1 },
    min_order_amount: { type: Number, default: 0 },
    max_discount: { type: Number, default: null },
    usage_limit: { type: Number, default: null },
    used_count: { type: Number, default: 0 },
    expires_at: { type: Date, default: null },
    is_active: { type: Boolean, default: true },
  },
  baseOptions
);

const orderItemSchema = new Schema({
  product_id: { type: Schema.Types.ObjectId, ref: 'Product', default: null },
  item_type: { type: String, enum: ['standard'], default: 'standard' },
  cake_name: { type: String, required: true },
  product_image: { type: String, default: null },
  cake_size: { type: String, default: null },
  cake_flavor: { type: String, default: null },
  quantity: { type: Number, required: true, min: 1 },
  unit_price: { type: Number, required: true, min: 0 },
  total_price: { type: Number, required: true, min: 0 },
  cake_message: { type: String, default: null },
  custom_instructions: { type: String, default: null },
  delivery_date: { type: String, default: null },
});

const orderSchema = new Schema(
  {
    order_number: { type: String, required: true, unique: true },
    customer_id: { type: Schema.Types.ObjectId, ref: 'Customer', default: null },
    customer_name: { type: String, required: true },
    customer_phone: { type: String, required: true },
    customer_phone_normalized: { type: String, required: true },
    customer_whatsapp: { type: String, required: true },
    delivery_address: { type: String, required: true },
    delivery_area: { type: String, required: true },
    delivery_city: { type: String, default: 'Dhaka' },
    delivery_date: { type: String, required: true },
    delivery_time: { type: String, required: true },
    order_notes: { type: String, default: null },
    payment_method: { type: String, enum: ['cod', 'bkash', 'nagad'], required: true },
    payment_status: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending',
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
        'received',
        'confirmed',
        'preparing',
        'ready_for_delivery',
        'out_for_delivery',
        'delivered',
        'cancelled',
      ],
      default: 'received',
    },
    admin_notes: { type: String, default: null },
    order_items: { type: [orderItemSchema], default: [] },
  },
  baseOptions
);

const reviewSchema = new Schema(
  {
    product_id: { type: Schema.Types.ObjectId, ref: 'Product', default: null },
    customer_name: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    review_text: { type: String, required: true },
    cake_image_url: { type: String, default: null },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    is_featured: { type: Boolean, default: false },
  },
  baseOptions
);

const websiteSettingsSchema = new Schema(
  {
    key: { type: String, default: 'default', unique: true },
    store_name: { type: String, default: 'Crave & Bake' },
    tagline: { type: String, default: 'Made with Love, Baked with Happiness.' },
    logo_url: { type: String, default: '/brand/crave-and-bake-logo.jpg' },
    hero_title: { type: String, default: 'Handcrafted Couture Cakes Baked Fresh in Dhaka' },
    hero_subtitle: {
      type: String,
      default:
        "Bespoke celebration tiers, velvety ganaches, and delicate floral buttercream sculpted for life's sweetest milestones.",
    },
    hero_cta_primary: { type: String, default: 'Order Your Cake' },
    hero_cta_secondary: { type: String, default: 'Explore Our Cakes' },
    hero_images: { type: [String], default: ['/images/editorial-atelier.jpg'] },
    promo_banner_title: {
      type: String,
      default: 'Complimentary Custom Topper on Signature Celebration Cakes',
    },
    promo_banner_subtitle: {
      type: String,
      default: 'Book your Dhaka birthday or anniversary centerpiece at least 24 hours ahead.',
    },
    promo_banner_image: { type: String, default: '/images/og-banner.jpg' },
    promo_banner_active: { type: Boolean, default: true },
    about_title: { type: String, default: 'Artisan Patisserie Crafted with Love in Dhanmondi' },
    about_content: {
      type: String,
      default:
        'Every Crave & Bake creation begins with European-style cultured butter, Belgian couverture chocolate, seasonal berries, and unhurried small-batch baking from our Dhanmondi studio.',
    },
    phone: { type: String, default: '01977649456' },
    whatsapp: { type: String, default: '01977649456' },
    email: { type: String, default: 'bushraaktar0011@gmail.com' },
    facebook_url: {
      type: String,
      default: 'https://www.facebook.com/profile.php?id=61596190863417&sk=directory_contact_info',
    },
    address: { type: String, default: 'Dhanmondi, Jhigatola, Dhaka, Bangladesh.' },
    delivery_policy: { type: String, default: 'We currently deliver cakes only within Dhaka.' },
    footer_text: {
      type: String,
      default: 'Handcrafted luxury celebration cakes baked to order in Dhanmondi, Dhaka.',
    },
    currency_code: { type: String, default: 'BDT' },
    currency_symbol: { type: String, default: '৳' },
    minimum_order_amount: { type: Number, default: 500 },
    is_store_open: { type: Boolean, default: true },
    payment_instructions: {
      type: {
        cod: String,
        bkash: String,
        nagad: String,
      },
      default: {
        cod: 'Pay in cash upon cake delivery within Dhaka.',
        bkash: 'Payment instructions can be configured by the store administrator in Settings.',
        nagad: 'Payment instructions can be configured by the store administrator in Settings.',
      },
    },
  },
  baseOptions
);

const notificationSchema = new Schema(
  {
    type: { type: String, default: 'new_order' },
    title: { type: String, required: true },
    message: { type: String, required: true },
    order_id: { type: Schema.Types.ObjectId, ref: 'Order', default: null },
    is_read: { type: Boolean, default: false },
  },
  baseOptions
);

export const UserModel = mongoose.model('User', userSchema);
export const CategoryModel = mongoose.model('Category', categorySchema);
export const ProductModel = mongoose.model('Product', productSchema);
export const CustomerModel = mongoose.model('Customer', customerSchema);
export const DeliveryAreaModel = mongoose.model('DeliveryArea', deliveryAreaSchema);
export const CouponModel = mongoose.model('Coupon', couponSchema);
export const OrderModel = mongoose.model('Order', orderSchema);
export const ReviewModel = mongoose.model('Review', reviewSchema);
export const WebsiteSettingsModel = mongoose.model('WebsiteSettings', websiteSettingsSchema);
export const NotificationModel = mongoose.model('Notification', notificationSchema);
