import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { validateCouponCode } from '@/services/api';
import type { CartItem, CouponValidationResult } from '@/types/database';

const STORAGE_KEY = 'crave_bake_cart_v1';

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  appliedCoupon: CouponValidationResult | null;
  couponLoading: boolean;
  addItem: (item: Omit<CartItem, 'cart_id'>) => void;
  removeItem: (cartId: string) => void;
  updateQuantity: (cartId: string, quantity: number) => void;
  updateItemOptions: (
    cartId: string,
    updates: { cake_size?: string; cake_flavor?: string }
  ) => void;
  applyCoupon: (code: string) => Promise<CouponValidationResult>;
  removeCoupon: () => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function loadStoredCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadStoredCart);
  const [appliedCoupon, setAppliedCoupon] = useState<CouponValidationResult | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.unit_price * item.quantity, 0),
    [items]
  );

  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const addItem = useCallback((newItem: Omit<CartItem, 'cart_id'>) => {
    setItems((prev) => {
      if (newItem.item_type === 'standard') {
        const existingIndex = prev.findIndex(
          (i) =>
            i.item_type === 'standard' &&
            i.product_id === newItem.product_id &&
            i.cake_size === newItem.cake_size &&
            i.cake_flavor === newItem.cake_flavor &&
            (i.cake_message || '') === (newItem.cake_message || '') &&
            (i.delivery_date || '') === (newItem.delivery_date || '')
        );
        if (existingIndex > -1) {
          const updated = [...prev];
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: updated[existingIndex].quantity + newItem.quantity,
          };
          return updated;
        }
      }
      return [
        ...prev,
        {
          ...newItem,
          cart_id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        },
      ];
    });
  }, []);

  const removeItem = useCallback((cartId: string) => {
    setItems((prev) => prev.filter((i) => i.cart_id !== cartId));
  }, []);

  const updateQuantity = useCallback((cartId: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((i) => i.cart_id !== cartId));
      return;
    }
    setItems((prev) =>
      prev.map((item) => (item.cart_id === cartId ? { ...item, quantity } : item))
    );
  }, []);

  const updateItemOptions = useCallback(
    (cartId: string, updates: { cake_size?: string; cake_flavor?: string }) => {
      setItems((prev) =>
        prev.map((item) => {
          if (item.cart_id !== cartId) return item;
          const nextSize = updates.cake_size ?? item.cake_size;
          const nextFlavor = updates.cake_flavor ?? item.cake_flavor;
          let nextUnitPrice = item.unit_price;

          if (
            item.item_type === 'standard' &&
            typeof item.base_or_discount_price === 'number' &&
            item.available_sizes
          ) {
            const matchedSize = item.available_sizes.find(
              (s) => s.label.toLowerCase() === nextSize.toLowerCase()
            );
            nextUnitPrice =
              item.base_or_discount_price + (matchedSize ? Number(matchedSize.price_delta || 0) : 0);
          }

          return {
            ...item,
            cake_size: nextSize,
            cake_flavor: nextFlavor,
            unit_price: nextUnitPrice,
          };
        })
      );
    },
    []
  );

  const applyCoupon = useCallback(
    async (code: string): Promise<CouponValidationResult> => {
      setCouponLoading(true);
      try {
        const result = await validateCouponCode(code, subtotal);
        if (result.valid) {
          setAppliedCoupon(result);
        } else {
          setAppliedCoupon(null);
        }
        return result;
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unable to validate coupon.';
        const fail: CouponValidationResult = { valid: false, message: msg };
        setAppliedCoupon(null);
        return fail;
      } finally {
        setCouponLoading(false);
      }
    },
    [subtotal]
  );

  const removeCoupon = useCallback(() => {
    setAppliedCoupon(null);
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setAppliedCoupon(null);
  }, []);

  // Re-validate coupon if subtotal drops to 0
  useEffect(() => {
    if (items.length === 0 && appliedCoupon) {
      setAppliedCoupon(null);
    }
  }, [items.length, appliedCoupon]);

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotal,
        appliedCoupon,
        couponLoading,
        addItem,
        removeItem,
        updateQuantity,
        updateItemOptions,
        applyCoupon,
        removeCoupon,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
