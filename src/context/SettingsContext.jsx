/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import axios from "axios";

export const API_URL = import.meta.env.VITE_API_URL || "";

// Turn a stored image path into a usable URL.
// Supports full URLs, data: URLs, and paths served by the backend (/images/.., /api/uploads/..)
export const assetUrl = (src) => {
  if (!src) return "";
  if (/^(https?:|data:|blob:)/i.test(src)) return src;
  return `${API_URL}${src.startsWith("/") ? "" : "/"}${src}`;
};

const FALLBACK = {
  store: { name: "", tagline: "", description: "", logo: "", social: {} },
  theme: {},
  hero: {},
  offer: { enabled: false },
  announcement: { enabled: false },
  highlights: [],
  categories: [],
  currency: { code: "INR", symbol: "₹" },
  deliveryCharge: 0,
  freeDeliveryAbove: 0,
  tax: 0,
  minOrderAmount: 0,
  payments: { cod: { enabled: true, label: "Cash on Delivery" }, razorpay: {}, upi: {}, bank: {} },
};

const FONT_STACKS = {
  "system-ui": "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  Poppins: "'Poppins', sans-serif",
  Inter: "'Inter', sans-serif",
  Roboto: "'Roboto', sans-serif",
  "Open Sans": "'Open Sans', sans-serif",
  Lato: "'Lato', sans-serif",
  Montserrat: "'Montserrat', sans-serif",
  Nunito: "'Nunito', sans-serif",
  Merriweather: "'Merriweather', serif",
  "Playfair Display": "'Playfair Display', serif",
};

const RADIUS = { sharp: "0.125rem", rounded: "0.5rem", pill: "9999px" };

// Push theme colours into CSS variables that Tailwind utilities (bg-brand, text-accent...) read
const applyTheme = (settings) => {
  const t = settings.theme || {};
  const root = document.documentElement.style;
  const set = (name, value) => value && root.setProperty(name, value);
  set("--color-brand", t.primary);
  set("--color-brand-dark", t.primaryDark);
  set("--color-accent", t.accent);
  set("--color-grad-from", t.gradientFrom);
  set("--color-grad-to", t.gradientTo);
  set("--color-page", t.background);
  set("--radius-btn", RADIUS[t.borderRadius]);

  const font = t.fontFamily || "system-ui";
  root.setProperty("--font-sans", FONT_STACKS[font] || `'${font}', sans-serif`);
  if (font !== "system-ui" && !document.getElementById("brand-font")) {
    const link = document.createElement("link");
    link.id = "brand-font";
    link.rel = "stylesheet";
    link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(font)}:wght@400;500;600;700;800&display=swap`;
    document.head.appendChild(link);
  }

  if (settings.store?.name) document.title = settings.store.tagline
    ? `${settings.store.name} – ${settings.store.tagline}`
    : settings.store.name;

  const icon = settings.store?.favicon || settings.store?.logo;
  if (icon) {
    let link = document.querySelector("link[rel='icon']");
    if (!link) {
      link = document.createElement("link");
      link.rel = "icon";
      document.head.appendChild(link);
    }
    link.removeAttribute("type");
    link.href = assetUrl(icon);
  }
};

const SettingsContext = createContext({ settings: FALLBACK, loading: true });

export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(() => {
    // show last-known branding instantly while fresh settings load
    try {
      return JSON.parse(localStorage.getItem("storeSettings")) || FALLBACK;
    } catch {
      return FALLBACK;
    }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    applyTheme(settings);
  }, [settings]);

  useEffect(() => {
    axios
      .get(`${API_URL}/api/settings`)
      .then(({ data }) => {
        setSettings({ ...FALLBACK, ...data });
        localStorage.setItem("storeSettings", JSON.stringify(data));
      })
      .catch((err) => console.error("Could not load store settings", err))
      .finally(() => setLoading(false));
  }, []);

  const value = useMemo(() => {
    const { symbol = "₹", code = "INR" } = settings.currency || {};
    const money = (n) => {
      const num = Number(n) || 0;
      return `${symbol}${num.toLocaleString(code === "INR" ? "en-IN" : undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`;
    };
    return { settings, loading, money };
  }, [settings, loading]);

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
};

export const useSettings = () => useContext(SettingsContext);
