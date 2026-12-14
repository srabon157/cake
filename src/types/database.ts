export type UserRole = 'customer' | 'admin' | 'staff';

export type OrderStatus =
  | 'received'
  | 'confirmed'
  | 'preparing'
  | 'ready_for_delivery'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export type PaymentMethod = 'cod' | 'bkash' | 'nagad';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';

export interface Profile {
  id: string;
  email: string | null;
  full_name: string | null;
  phone: string | null;
  whatsapp: string | null;
  role: UserRole;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  is_visible: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface ProductSize {
  label: string;
  price_delta: number;
}

export interface Product {
  id: string;
  category_id: string | null;
  category?: Category | null;
  name: string;
  slug: string;
  short_description: string | null;
  description: string | null;
  base_price: number;
  discount_price: number | null;
  images: string[];
  sizes: ProductSize[];
  flavors: string[];
  is_available: boolean;
  stock_quantity: number | null;
  is_featured: boolean;
  is_best_seller: boolean;
  is_published: boolean;
  preparation_hours: number;
  meta_title: string | null;
  meta_description: string | null;
  created_at: string;
  updated_at: string;
}

export interface Customer {
  id: string;
  profile_id: string | null;
  full_name: string;
  phone: string;
  phone_normalized: string;
  whatsapp: string | null;
  email: string | null;
  default_address: string | null;
  default_area: string | null;
  total_orders: number;
  total_spent: number;
  last_order_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface DeliveryArea {
  id: string;
  name: string;
  city: string;
  delivery_charge: number;
  estimated_time: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Coupon {
  id: string;
  code: string;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  min_order_amount: number;
  max_discount: number | null;
  usage_limit: number | null;
  used_count: number;
  expires_at: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  item_type: 'standard' | 'custom';
  cake_name: string;
  product_image: string | null;
  cake_size: string | null;
  cake_flavor: string | null;
  frosting: string | null;
  quantity: number;
  unit_price: number;
  total_price: number;
  cake_message: string | null;
  custom_instructions: string | null;
  design_preferences: Record<string, string>;
  reference_image_url: string | null;
  delivery_date: string | null;
  created_at: string;
}

export interface Order {
  id: string;
  order_number: string;
  customer_id: string | null;
  user_id: string | null;
  customer_name: string;
  customer_phone: string;
  customer_phone_normalized: string;
  customer_whatsapp: string;
  delivery_address: string;
  delivery_area: string;
  delivery_city: string;
  delivery_date: string;
  delivery_time: string;
  order_notes: string | null;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  payment_reference: string | null;
  coupon_code: string | null;
  subtotal: number;
  delivery_charge: number;
  discount_amount: number;
  total_amount: number;
  status: OrderStatus;
  is_custom_order: boolean;
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
  order_items?: OrderItem[];
}

export interface Review {
  id: string;
  product_id: string | null;
  customer_name: string;
  rating: number;
  review_text: string;
  cake_image_url: string | null;
  status: 'pending' | 'approved' | 'rejected';
  is_featured: boolean;
  created_at: string;
  updated_at: string;
}

export interface CustomCakePricing {
  cake_types: Record<string, number>;
  sizes: Record<string, number>;
  flavors: Record<string, number>;
  frostings: Record<string, number>;
  designs: Record<string, number>;
}

export interface PaymentInstructions {
  cod: string;
  bkash: string;
  nagad: string;
}

export interface WebsiteSettings {
  id: string;
  store_name: string;
  tagline: string;
  logo_url: string;
  hero_title: string;
  hero_subtitle: string;
  hero_cta_primary: string;
  hero_cta_secondary: string;
  hero_images: string[];
  promo_banner_title: string;
  promo_banner_subtitle: string;
  promo_banner_image: string | null;
  promo_banner_active: boolean;
  about_title: string;
  about_content: string;
  phone: string;
  whatsapp: string;
  email: string;
  facebook_url: string;
  address: string;
  delivery_policy: string;
  footer_text: string;
  currency_code: string;
  currency_symbol: string;
  minimum_order_amount: number;
  is_store_open: boolean;
  payment_instructions: PaymentInstructions;
  custom_cake_pricing: CustomCakePricing;
  updated_at: string;
}

export interface AdminNotification {
  id: string;
  type: string;
  title: string;
  message: string;
  order_id: string | null;
  is_read: boolean;
  created_at: string;
}

export interface CartItem {
  cart_id: string;
  item_type: 'standard' | 'custom';
  product_id?: string;
  slug?: string;
  cake_name: string;
  image_url: string;
  cake_size: string;
  cake_flavor: string;
  frosting?: string;
  quantity: number;
  unit_price: number;
  available_sizes?: ProductSize[];
  available_flavors?: string[];
  base_or_discount_price?: number;
  cake_message?: string;
  custom_instructions?: string;
  delivery_date?: string;
  delivery_time?: string;
  design_preferences?: Record<string, string>;
  reference_image_url?: string;
}

export interface CouponValidationResult {
  valid: boolean;
  code?: string;
  discount_type?: 'percentage' | 'fixed';
  discount_value?: number;
  discount_amount?: number;
  message: string;
}

export interface PlacedOrderReceipt {
  order_id: string;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  delivery_area: string;
  delivery_address: string;
  delivery_date: string;
  delivery_time: string;
  payment_method: PaymentMethod;
  subtotal: number;
  delivery_charge: number;
  discount_amount: number;
  total_amount: number;
  status: OrderStatus;
  items: Array<{
    cake_name: string;
    cake_size: string;
    cake_flavor: string;
    quantity: number;
    unit_price: number;
    total_price: number;
  }>;
  created_at: string;
}

export interface TrackedOrder {
  order_number: string;
  customer_name: string;
  delivery_area: string;
  delivery_date: string;
  delivery_time: string;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  subtotal: number;
  delivery_charge: number;
  discount_amount: number;
  total_amount: number;
  status: OrderStatus;
  created_at: string;
  updated_at: string;
  items: Array<{
    id: string;
    cake_name: string;
    product_image: string | null;
    cake_size: string | null;
    cake_flavor: string | null;
    frosting: string | null;
    quantity: number;
    unit_price: number;
    total_price: number;
    cake_message: string | null;
  }>;
}
