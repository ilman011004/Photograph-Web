import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import {
  FALLBACK_STUDIO,
  FALLBACK_SERVICES,
  FALLBACK_PORTFOLIO,
  FALLBACK_PACKAGES,
  FALLBACK_ADDONS,
} from '../data/fallbackData';

const CatalogContext = createContext(null);

export function CatalogProvider({ children }) {
  const [studio, setStudio] = useState(FALLBACK_STUDIO);
  const [services, setServices] = useState(FALLBACK_SERVICES);
  const [packages, setPackages] = useState(FALLBACK_PACKAGES);
  const [portfolio, setPortfolio] = useState(FALLBACK_PORTFOLIO);
  const [addons, setAddons] = useState(FALLBACK_ADDONS);
  const [testimonials, setTestimonials] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [backendOnline, setBackendOnline] = useState(true);
  const [loading, setLoading] = useState(true);

  const refreshCatalog = useCallback(async () => {
    try {
      const [studioRes, catalogRes] = await Promise.all([api.getStudio(), api.getCatalog()]);
      setStudio(studioRes);
      if (catalogRes.services?.length) setServices(catalogRes.services);
      if (catalogRes.packages?.length) setPackages(catalogRes.packages);
      if (catalogRes.portfolio?.length) setPortfolio(catalogRes.portfolio);
      if (catalogRes.addons?.length) setAddons(catalogRes.addons);
      setTestimonials(catalogRes.testimonials || []);
      setFaqs(catalogRes.faqs || []);
      setBackendOnline(true);
    } catch {
      setBackendOnline(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshCatalog();
  }, [refreshCatalog]);

  return (
    <CatalogContext.Provider
      value={{
        studio,
        services,
        packages,
        portfolio,
        addons,
        testimonials,
        faqs,
        backendOnline,
        loading,
        refreshCatalog,
      }}
    >
      {children}
    </CatalogContext.Provider>
  );
}

export function useCatalog() {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error('useCatalog must be used inside CatalogProvider');
  return ctx;
}
