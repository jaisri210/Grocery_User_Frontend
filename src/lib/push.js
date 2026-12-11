import axios from "axios";

/*
  Browser push notifications.
  audience: "admin" (admin panel) or "customer" (storefront)
*/

const API_URL = import.meta.env.VITE_API_URL || "";
const auth = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } });

export const pushSupported = () =>
  typeof window !== "undefined" &&
  "serviceWorker" in navigator &&
  "PushManager" in window &&
  "Notification" in window;

// iPhone/iPad only allow web push for sites added to the Home Screen
export const isIOSBrowserTab = () =>
  /iphone|ipad|ipod/i.test(navigator.userAgent) &&
  !window.matchMedia("(display-mode: standalone)").matches;

const toUint8 = (base64) => {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + padding).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from([...raw].map((c) => c.charCodeAt(0)));
};

export const registerServiceWorker = (iconUrl = "") =>
  navigator.serviceWorker.register(`/sw.js${iconUrl ? `?icon=${encodeURIComponent(iconUrl)}` : ""}`);

// "unsupported" | "denied" | "on" | "off"
export const getPushStatus = async () => {
  if (!pushSupported()) return "unsupported";
  if (Notification.permission === "denied") return "denied";
  const reg = await navigator.serviceWorker.getRegistration();
  const sub = reg && (await reg.pushManager.getSubscription());
  return sub && Notification.permission === "granted" ? "on" : "off";
};

export const enablePush = async (audience, iconUrl) => {
  if (!pushSupported()) throw new Error("This browser does not support notifications");
  const permission = await Notification.requestPermission();
  if (permission !== "granted") throw new Error("Notifications were blocked. Allow them in your browser's site settings.");

  await registerServiceWorker(iconUrl);
  const reg = await navigator.serviceWorker.ready;
  const { data } = await axios.get(`${API_URL}/api/push/public-key`);
  const key = toUint8(data.publicKey);

  let sub = await reg.pushManager.getSubscription();
  // server key changed (e.g. new backend): start over
  if (sub && sub.options?.applicationServerKey) {
    const current = new Uint8Array(sub.options.applicationServerKey);
    if (current.length !== key.length || current.some((b, i) => b !== key[i])) {
      await sub.unsubscribe();
      sub = null;
    }
  }
  if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });

  await axios.post(`${API_URL}/api/push/subscribe`, { subscription: sub.toJSON(), audience }, auth());
};

export const disablePush = async (audience) => {
  const reg = await navigator.serviceWorker.getRegistration();
  const sub = reg && (await reg.pushManager.getSubscription());
  if (!sub) return;
  try {
    await axios.post(`${API_URL}/api/push/unsubscribe`, { endpoint: sub.endpoint, audience }, auth());
  } finally {
    await sub.unsubscribe();
  }
};

export const sendTestPush = (audience) =>
  axios.post(`${API_URL}/api/push/test`, { audience }, auth());
