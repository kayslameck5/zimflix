'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, Info, TriangleAlert, X } from 'lucide-react';
import { languages, type LanguageId } from '@/lib/site';

export type ThemeMode = 'system' | 'light' | 'dark';
export type ResolvedTheme = 'light' | 'dark';

export type Preferences = {
  themeMode: ThemeMode;
  language: LanguageId;
  autoplay: boolean;
  autoplayPreviews: boolean;
  captionsDefault: boolean;
  dataSaver: boolean;
  reduceMotion: boolean;
  playbackRate: number;
  emailProductUpdates: boolean;
  emailCreatorActivity: boolean;
};

const STORAGE_KEY = 'zimflix-preferences-v1';

const DEFAULT_PREFERENCES: Preferences = {
  themeMode: 'system',
  language: 'en',
  autoplay: true,
  autoplayPreviews: false,
  captionsDefault: false,
  dataSaver: false,
  reduceMotion: false,
  playbackRate: 1,
  emailProductUpdates: true,
  emailCreatorActivity: true,
};

type PreferencesContextValue = {
  preferences: Preferences;
  resolvedTheme: ResolvedTheme;
  setPreference: <K extends keyof Preferences>(key: K, value: Preferences[K]) => void;
  setThemeMode: (mode: ThemeMode) => void;
  setLanguage: (language: LanguageId) => void;
  resetDevicePreferences: () => void;
  mounted: boolean;
};

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

function resolveTheme(mode: ThemeMode): ResolvedTheme {
  if (mode !== 'system') return mode;
  if (typeof window === 'undefined') return 'dark';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function applyToDocument(preferences: Preferences, resolved: ResolvedTheme) {
  const root = document.documentElement;
  root.dataset.theme = resolved;
  root.dataset.themeMode = preferences.themeMode;
  root.dataset.reducedMotion = preferences.reduceMotion ? 'true' : 'false';
  root.style.colorScheme = resolved;
  root.lang = preferences.language === 'nd' ? 'nd-ZW' : preferences.language;
  document.cookie = `zimflix-language=${preferences.language}; path=/; max-age=31536000; samesite=lax`;
}

function readPreferences(): Preferences {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const legacyTheme = window.localStorage.getItem('zimflix-theme');
      if (legacyTheme === 'light' || legacyTheme === 'dark') {
        return { ...DEFAULT_PREFERENCES, themeMode: legacyTheme };
      }
      return DEFAULT_PREFERENCES;
    }
    const parsed = JSON.parse(raw) as Partial<Preferences>;
    return {
      ...DEFAULT_PREFERENCES,
      ...parsed,
      themeMode: ['system', 'light', 'dark'].includes(parsed.themeMode as string)
        ? (parsed.themeMode as ThemeMode)
        : DEFAULT_PREFERENCES.themeMode,
      language: ['en', 'sn', 'nd'].includes(parsed.language as string)
        ? (parsed.language as LanguageId)
        : DEFAULT_PREFERENCES.language,
      playbackRate: [0.75, 1, 1.25, 1.5, 2].includes(Number(parsed.playbackRate))
        ? Number(parsed.playbackRate)
        : 1,
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function PreferencesProvider({ children }: { children: React.ReactNode }) {
  const [preferences, setPreferences] = useState<Preferences>(DEFAULT_PREFERENCES);
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>('dark');
  const [mounted, setMounted] = useState(false);
  const systemQuery = useRef<MediaQueryList | null>(null);

  useEffect(() => {
    const loaded = readPreferences();
    const resolved = resolveTheme(loaded.themeMode);
    setPreferences(loaded);
    setResolvedTheme(resolved);
    applyToDocument(loaded, resolved);
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const resolved = resolveTheme(preferences.themeMode);
    setResolvedTheme(resolved);
    applyToDocument(preferences, resolved);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
    } catch {
      // Storage may be disabled; the current session still works.
    }
  }, [preferences, mounted]);

  useEffect(() => {
    if (!mounted || preferences.themeMode !== 'system') return;
    systemQuery.current = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => {
      const next = resolveTheme('system');
      setResolvedTheme(next);
      applyToDocument(preferences, next);
    };
    systemQuery.current.addEventListener('change', onChange);
    return () => systemQuery.current?.removeEventListener('change', onChange);
  }, [preferences, mounted]);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return;
      const next = readPreferences();
      setPreferences(next);
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const setPreference = useCallback(
    <K extends keyof Preferences>(key: K, value: Preferences[K]) => {
      setPreferences((current) => ({ ...current, [key]: value }));
    },
    [],
  );

  const setThemeMode = useCallback(
    (themeMode: ThemeMode) => setPreference('themeMode', themeMode),
    [setPreference],
  );

  const setLanguage = useCallback(
    (language: LanguageId) => setPreference('language', language),
    [setPreference],
  );

  const resetDevicePreferences = useCallback(() => {
    setPreferences(DEFAULT_PREFERENCES);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      window.localStorage.removeItem('zimflix-theme');
      window.localStorage.removeItem('zimflix-recent-searches');
    } catch {
      // no-op
    }
  }, []);

  const value = useMemo(
    () => ({
      preferences,
      resolvedTheme,
      setPreference,
      setThemeMode,
      setLanguage,
      resetDevicePreferences,
      mounted,
    }),
    [preferences, resolvedTheme, setPreference, setThemeMode, setLanguage, resetDevicePreferences, mounted],
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences() {
  const context = useContext(PreferencesContext);
  if (!context) throw new Error('usePreferences must be used inside PreferencesProvider');
  return context;
}

export function useLanguageMeta() {
  const { preferences } = usePreferences();
  return languages.find((item) => item.id === preferences.language) ?? languages[0];
}

export function useIsDark() {
  return usePreferences().resolvedTheme === 'dark';
}

type ToastTone = 'info' | 'success' | 'error';
type Toast = { id: number; message: string; tone: ToastTone };
type ToastContextValue = { toast: (message: string, tone?: ToastTone) => void };

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<Toast[]>([]);
  const counter = useRef(0);
  const reduce = useReducedMotion();

  const dismiss = useCallback((id: number) => {
    setItems((current) => current.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback(
    (message: string, tone: ToastTone = 'info') => {
      const id = ++counter.current;
      setItems((current) => [...current.slice(-3), { id, message, tone }]);
      window.setTimeout(() => dismiss(id), 5200);
    },
    [dismiss],
  );

  const value = useMemo(() => ({ toast }), [toast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toast-viewport" aria-live="polite" aria-relevant="additions">
        <AnimatePresence initial={false}>
          {items.map((item) => (
            <motion.div
              key={item.id}
              className={`toast toast-${item.tone}`}
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: reduce ? 0.01 : 0.2 }}
              role="status"
            >
              <span className="toast-icon" aria-hidden="true">
                {item.tone === 'success' ? (
                  <CheckCircle2 size={18} />
                ) : item.tone === 'error' ? (
                  <TriangleAlert size={18} />
                ) : (
                  <Info size={18} />
                )}
              </span>
              <p>{item.message}</p>
              <button type="button" aria-label="Dismiss notification" onClick={() => dismiss(item.id)}>
                <X size={15} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used inside ToastProvider');
  return context.toast;
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <PreferencesProvider>
      <ToastProvider>{children}</ToastProvider>
    </PreferencesProvider>
  );
}
