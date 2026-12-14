import type {
  AdminNotification,
  Category,
  Coupon,
  CouponValidationResult,
  Customer,
  DeliveryArea,
  Order,
  OrderStatus,
  PaymentStatus,
  PlacedOrderReceipt,
  Product,
  Review,
  WebsiteSettings,
} from '@/types/database';

const API_BASE = (import.meta.env.VITE_API_URL as string | undefined) || '';
export const ADMIN_TOKEN_KEY = 'crave_bake_admin_token';

export function getAdminToken(): string | null {
  try {
    return localStorage.getItem(ADMIN_TOKEN_KEY);
  } catch {
    return null;
  }
}

async function request<T>(path: string, init?: RequestInit, requireAuth = false): Promise<T> {
  const headers = new Headers(init?.headers || {});
  if (!(init?.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (requireAuth) {
    const token = getAdminToken();
    if (token) headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(`${API_BASE}${path}`, { ...init, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
  }
  return data as T;
}

// ============================================================================
// Public Storefront Queries
// ============================================================================

export async function fetchWebsiteSettings(): Promise<WebsiteSettings | null> {
  return request<WebsiteSettings>('/api/settings');
}

export async function fetchCategories(includeHidden = false): Promise<Category[]> {
  return request<Category[]>(
    includeHidden ? '/api/admin/categories' : '/api/categories',
    undefined,
    includeHidden
  );
}

export async function fetchProducts(options?: {
  categorySlug?: string;
  featuredOnly?: boolean;
  bestSellerOnly?: boolean;
  search?: string;
  includeUnpublished?: boolean;
}): Promise<Product[]> {
  if (options?.includeUnpublished) {
    return request<Product[]>('/api/admin/products', undefined, true);
  }
  const params = new URLSearchParams();
  if (options?.categorySlug) params.set('categorySlug', options.categorySlug);
  if (options?.featuredOnly) params.set('featured', 'true');
  if (options?.bestSellerOnly) params.set('bestSeller', 'true');
  if (options?.search) params.set('search', options.search);
  const qs = params.toString();
  return request<Product[]>(`/api/products${qs ? `?${qs}` : ''}`);
}

export async function fetchProductBySlug(slug: string): Promise<Product | null> {
  return request<Product>(`/api/products/${encodeURIComponent(slug)}`);
}

export async function fetchDeliveryAreas(includeInactive = false): Promise<DeliveryArea[]> {
  return request<DeliveryArea[]>(
    includeInactive ? '/api/admin/delivery-areas' : '/api/delivery-areas',
    undefined,
    includeInactive
  );
}

export async function fetchApprovedReviews(): Promise<Review[]> {
  return request<Review[]>('/api/reviews');
}

export async function submitCustomerReview(input: {
  customer_name: string;
  rating: number;
  review_text: string;
  product_id?: string | null;
}): Promise<void> {
  await request('/api/reviews', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

// ============================================================================
// Checkout & Coupon Validation
// ============================================================================

export async function validateCouponCode(
  code: string,
  subtotal: number
): Promise<CouponValidationResult> {
  return request<CouponValidationResult>('/api/coupons/validate', {
    method: 'POST',
    body: JSON.stringify({ code, subtotal }),
  });
}

export interface PlaceOrderPayload {
  customer_name: string;
  customer_phone: string;
  customer_whatsapp: string;
  delivery_address: string;
  delivery_area: string;
  delivery_date: string;
  delivery_time: string;
  order_notes?: string;
  payment_method: 'cod' | 'bkash' | 'nagad';
  payment_reference?: string;
  coupon_code?: string;
  items: Array<{
    item_type: 'standard';
    product_id?: string;
    cake_name?: string;
    cake_size: string;
    cake_flavor: string;
    quantity: number;
    cake_message?: string;
    custom_instructions?: string;
    delivery_date?: string;
  }>;
}

export async function placeCakeOrder(
  payload: PlaceOrderPayload
): Promise<PlacedOrderReceipt> {
  return request<PlacedOrderReceipt>('/api/orders', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

// ============================================================================
// Cloudinary Image Upload (Admin)
// ============================================================================

export async function uploadImageToStorage(_bucket: string, file: File): Promise<string> {
  const formData = new FormData();
  formData.append('file', file);
  const res = await request<{ url: string }>(
    '/api/admin/upload',
    { method: 'POST', body: formData },
    true
  );
  return res.url;
}

// ============================================================================
// Admin Queries & Mutations (JWT Protected)
// ============================================================================

export async function fetchAllOrdersAdmin(): Promise<Order[]> {
  return request<Order[]>('/api/admin/orders', undefined, true);
}

export async function fetchOrderByIdAdmin(orderId: string): Promise<Order | null> {
  return request<Order>(`/api/admin/orders/${orderId}`, undefined, true);
}

export async function updateOrderAdmin(
  orderId: string,
  patch: Partial<{
    status: OrderStatus;
    payment_status: PaymentStatus;
    delivery_date: string;
    delivery_time: string;
    delivery_area: string;
    delivery_address: string;
    order_notes: string;
    admin_notes: string;
  }>
): Promise<Order> {
  return request<Order>(
    `/api/admin/orders/${orderId}`,
    { method: 'PATCH', body: JSON.stringify(patch) },
    true
  );
}

export async function deleteOrderAdmin(orderId: string): Promise<void> {
  await request(`/api/admin/orders/${orderId}`, { method: 'DELETE' }, true);
}

export async function upsertProductAdmin(
  product: Partial<Product> & { id?: string }
): Promise<Product> {
  if (product.id) {
    return request<Product>(
      `/api/admin/products/${product.id}`,
      { method: 'PUT', body: JSON.stringify(product) },
      true
    );
  }
  return request<Product>(
    '/api/admin/products',
    { method: 'POST', body: JSON.stringify(product) },
    true
  );
}

export async function deleteProductAdmin(productId: string): Promise<void> {
  await request(`/api/admin/products/${productId}`, { method: 'DELETE' }, true);
}

export async function upsertCategoryAdmin(
  category: Partial<Category> & { id?: string }
): Promise<Category> {
  if (category.id) {
    return request<Category>(
      `/api/admin/categories/${category.id}`,
      { method: 'PUT', body: JSON.stringify(category) },
      true
    );
  }
  return request<Category>(
    '/api/admin/categories',
    { method: 'POST', body: JSON.stringify(category) },
    true
  );
}

export async function deleteCategoryAdmin(categoryId: string): Promise<void> {
  await request(`/api/admin/categories/${categoryId}`, { method: 'DELETE' }, true);
}

export async function fetchCustomersAdmin(): Promise<Customer[]> {
  return request<Customer[]>('/api/admin/customers', undefined, true);
}

export async function fetchCustomerOrdersAdmin(customerId: string): Promise<Order[]> {
  return request<Order[]>(`/api/admin/customers/${customerId}/orders`, undefined, true);
}

export async function fetchAllReviewsAdmin(): Promise<Review[]> {
  return request<Review[]>('/api/admin/reviews', undefined, true);
}

export async function updateReviewStatusAdmin(
  reviewId: string,
  status: 'approved' | 'rejected' | 'pending',
  isFeatured?: boolean
): Promise<void> {
  await request(
    `/api/admin/reviews/${reviewId}`,
    { method: 'PATCH', body: JSON.stringify({ status, is_featured: isFeatured }) },
    true
  );
}

export async function deleteReviewAdmin(reviewId: string): Promise<void> {
  await request(`/api/admin/reviews/${reviewId}`, { method: 'DELETE' }, true);
}

export async function fetchCouponsAdmin(): Promise<Coupon[]> {
  return request<Coupon[]>('/api/admin/coupons', undefined, true);
}

export async function upsertCouponAdmin(
  coupon: Partial<Coupon> & { id?: string }
): Promise<Coupon> {
  if (coupon.id) {
    return request<Coupon>(
      `/api/admin/coupons/${coupon.id}`,
      { method: 'PUT', body: JSON.stringify(coupon) },
      true
    );
  }
  return request<Coupon>(
    '/api/admin/coupons',
    { method: 'POST', body: JSON.stringify(coupon) },
    true
  );
}

export async function deleteCouponAdmin(couponId: string): Promise<void> {
  await request(`/api/admin/coupons/${couponId}`, { method: 'DELETE' }, true);
}

export async function upsertDeliveryAreaAdmin(
  area: Partial<DeliveryArea> & { id?: string }
): Promise<DeliveryArea> {
  return request<DeliveryArea>(
    '/api/admin/delivery-areas',
    { method: 'POST', body: JSON.stringify(area) },
    true
  );
}

export async function deleteDeliveryAreaAdmin(id: string): Promise<void> {
  await request(`/api/admin/delivery-areas/${id}`, { method: 'DELETE' }, true);
}

export async function updateWebsiteSettingsAdmin(
  patch: Partial<WebsiteSettings>
): Promise<WebsiteSettings> {
  return request<WebsiteSettings>(
    '/api/admin/settings',
    { method: 'PUT', body: JSON.stringify(patch) },
    true
  );
}

export async function fetchNotificationsAdmin(): Promise<AdminNotification[]> {
  return request<AdminNotification[]>('/api/admin/notifications', undefined, true);
}

export async function markNotificationsReadAdmin(ids?: string[]): Promise<void> {
  await request(
    '/api/admin/notifications/mark-read',
    { method: 'POST', body: JSON.stringify({ ids }) },
    true
  );
}
