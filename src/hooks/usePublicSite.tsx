import React, { createContext, useContext, useEffect, useState } from 'react';
import { publicApi } from '../services/api';
import type { HealthStatus, PublicSiteBundle } from '../types/portfolio';

interface PublicSiteContextValue {
  site: PublicSiteBundle | null;
  health: HealthStatus | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

const PublicSiteContext = createContext<PublicSiteContextValue | null>(null);

export function PublicSiteProvider({ children }: { children: React.ReactNode }) {
  const [site, setSite] = useState<PublicSiteBundle | null>(null);
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = async () => {
    setLoading(true);
    setError(null);
    try {
      const [siteData, healthData] = await Promise.all([
        publicApi.site(),
        publicApi.health(),
      ]);
      setSite(siteData);
      setHealth(healthData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load site configuration.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void refresh();
  }, []);

  return (
    <PublicSiteContext.Provider value={{ site, health, loading, error, refresh }}>
      {children}
    </PublicSiteContext.Provider>
  );
}

export function usePublicSite() {
  const ctx = useContext(PublicSiteContext);
  if (!ctx) throw new Error('usePublicSite must be used within PublicSiteProvider');
  return ctx;
}

export function usePageSeo(pageKey: string, fallbackTitle: string, fallbackDesc?: string) {
  const { site } = usePublicSite();

  useEffect(() => {
    const match = site?.seo?.find((item) => item.pageKey === pageKey);
    const title = match?.title || fallbackTitle;
    const description = match?.description || fallbackDesc || site?.settings.siteDescription || '';

    document.title = title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && description) {
      metaDesc.setAttribute('content', description);
    }
  }, [site, pageKey, fallbackTitle, fallbackDesc]);
}
