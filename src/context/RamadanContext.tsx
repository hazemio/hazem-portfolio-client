import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo,
} from 'react';
import { ramadanApi } from '../api';
import {
  RamadanSettings,
  RamadanVerse,
  RamadanHadith,
  RamadanDua,
  RamadanQuote,
  RamadanVideo,
  RamadanGalleryItem,
  RamadanPublicPayload,
} from '../types';

interface RamadanContextValue {
  settings: RamadanSettings | null;
  verses: RamadanVerse[];
  hadiths: RamadanHadith[];
  duas: RamadanDua[];
  quotes: RamadanQuote[];
  videos: RamadanVideo[];
  gallery: RamadanGalleryItem[];
  loading: boolean;
  isRamadanActive: boolean;
  prefersReducedMotion: boolean;
  shouldAnimate: boolean;
  refetch: () => Promise<void>;
}

const RamadanContext = createContext<RamadanContextValue>({
  settings: null,
  verses: [],
  hadiths: [],
  duas: [],
  quotes: [],
  videos: [],
  gallery: [],
  loading: true,
  isRamadanActive: false,
  prefersReducedMotion: false,
  shouldAnimate: true,
  refetch: async () => {},
});

const CACHE_KEY = 'ramadan_public_cache_v1';
const CACHE_TTL_MS = 3 * 60 * 1000; // 3 minutes client cache

const PRESET_COLORS: Record<
  string,
  { primary: string; secondary: string; gold: string; beige: string; lantern: string; silver: string }
> = {
  'emerald-gold': {
    primary: '#064e3b',
    secondary: '#0b132b',
    gold: '#f59e0b',
    beige: '#f5ebe0',
    lantern: '#ea580c',
    silver: '#e2e8f0',
  },
  'navy-amber': {
    primary: '#0f172a',
    secondary: '#082f49',
    gold: '#fbbf24',
    beige: '#fef3c7',
    lantern: '#f97316',
    silver: '#cbd5e1',
  },
  'royal-midnight': {
    primary: '#1e1b4b',
    secondary: '#064e3b',
    gold: '#eab308',
    beige: '#faf5ff',
    lantern: '#fb923c',
    silver: '#e2e8f0',
  },
};

export function RamadanProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<RamadanPublicPayload | null>(() => {
    try {
      const raw = sessionStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (Date.now() - parsed.ts < CACHE_TTL_MS) {
        return parsed.payload;
      }
    } catch {
      // ignore cache errors
    }
    return null;
  });
  const [loading, setLoading] = useState(!data);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
      : false,
  );

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return;
    const onChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  const fetchPublic = useCallback(async () => {
    try {
      const res = await ramadanApi.getPublic();
      if (res.data) {
        setData(res.data);
        try {
          sessionStorage.setItem(
            CACHE_KEY,
            JSON.stringify({ ts: Date.now(), payload: res.data }),
          );
        } catch {
          // ignore storage quota errors
        }
      }
    } catch {
      // fail gracefully without breaking portfolio
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPublic();
  }, [fetchPublic]);

  const settings = data?.settings ?? null;

  const isRamadanActive = useMemo(() => {
    if (!settings) return false;
    if (settings.forceEnabled) return true;
    if (!settings.enabled) return false;
    if (settings.startDate && settings.endDate) {
      const now = new Date();
      const start = new Date(settings.startDate);
      const end = new Date(settings.endDate);
      if (!isNaN(start.getTime()) && !isNaN(end.getTime())) {
        return now >= start && now <= end;
      }
    }
    return settings.enabled;
  }, [settings]);

  const shouldAnimate = useMemo(() => {
    if (!settings) return !prefersReducedMotion;
    if (!settings.animationsEnabled) return false;
    if (settings.reducedMotionRespect && prefersReducedMotion) return false;
    return true;
  }, [settings, prefersReducedMotion]);

  // Apply global CSS tokens and body class
  useEffect(() => {
    const root = document.documentElement;
    if (isRamadanActive && settings) {
      document.body.classList.add('ramadan-theme-active');
      const preset = PRESET_COLORS[settings.colorPreset] || PRESET_COLORS['emerald-gold'];
      root.style.setProperty('--ramadan-primary', settings.primaryColor || preset.primary);
      root.style.setProperty('--ramadan-secondary', settings.secondaryColor || preset.secondary);
      root.style.setProperty('--ramadan-gold', settings.goldColor || preset.gold);
      root.style.setProperty('--ramadan-beige', settings.warmBeigeColor || preset.beige);
      root.style.setProperty('--ramadan-lantern', settings.lanternOrangeColor || preset.lantern);
      root.style.setProperty('--ramadan-silver', settings.moonSilverColor || preset.silver);
    } else {
      document.body.classList.remove('ramadan-theme-active');
    }
  }, [isRamadanActive, settings]);

  const value = useMemo<RamadanContextValue>(
    () => ({
      settings,
      verses: data?.verses ?? [],
      hadiths: data?.hadiths ?? [],
      duas: data?.duas ?? [],
      quotes: data?.quotes ?? [],
      videos: data?.videos ?? [],
      gallery: data?.gallery ?? [],
      loading,
      isRamadanActive,
      prefersReducedMotion,
      shouldAnimate,
      refetch: fetchPublic,
    }),
    [data, settings, loading, isRamadanActive, prefersReducedMotion, shouldAnimate, fetchPublic],
  );

  return <RamadanContext.Provider value={value}>{children}</RamadanContext.Provider>;
}

export function useRamadan() {
  return useContext(RamadanContext);
}
