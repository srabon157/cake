import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { BRAND_DEFAULTS } from '@/lib/format';
import { fetchCategories, fetchDeliveryAreas, fetchWebsiteSettings } from '@/services/api';
import type { Category, DeliveryArea, WebsiteSettings } from '@/types/database';

interface StoreContextValue {
  settings: WebsiteSettings;
  categories: Category[];
  deliveryAreas: DeliveryArea[];
  loading: boolean;
  dbError: string | null;
  refreshStore: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue>({
  settings: BRAND_DEFAULTS,
  categories: [],
  deliveryAreas: [],
  loading: true,
  dbError: null,
  refreshStore: async () => {},
});

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<WebsiteSettings>(BRAND_DEFAULTS);
  const [categories, setCategories] = useState<Category[]>([]);
  const [deliveryAreas, setDeliveryAreas] = useState<DeliveryArea[]>([]);
  const [loading, setLoading] = useState(true);
  const [dbError, setDbError] = useState<string | null>(null);

  const refreshStore = useCallback(async () => {
    try {
      setDbError(null);
      const [dbSettings, dbCategories, dbAreas] = await Promise.all([
        fetchWebsiteSettings(),
        fetchCategories(false),
        fetchDeliveryAreas(false),
      ]);
      if (dbSettings) {
        setSettings({
          ...BRAND_DEFAULTS,
          ...dbSettings,
          payment_instructions: {
            ...BRAND_DEFAULTS.payment_instructions,
            ...(dbSettings.payment_instructions || {}),
          },
        });
      }
      setCategories(dbCategories);
      setDeliveryAreas(dbAreas);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Unable to reach Crave & Bake API server.';
      setDbError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshStore();
  }, [refreshStore]);

  return (
    <StoreContext.Provider
      value={{
        settings,
        categories,
        deliveryAreas,
        loading,
        dbError,
        refreshStore,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  return useContext(StoreContext);
}
