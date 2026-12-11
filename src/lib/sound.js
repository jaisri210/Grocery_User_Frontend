/*
  Notification chimes, generated with the Web Audio API (no audio files needed).
  Played by the open page when a push arrives; the device's own notification
  sound covers the case where the site is closed.
*/

const SOUND_KEY = "notificationSound"; // "on" | "off"

export const isSoundOn = () => localStorage.getItem(SOUND_KEY) !== "off";
export const setSoundOn = (on) => localStorage.setItem(SOUND_KEY, on ? "on" : "off");

let ctx = null;
const getCtx = () => {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!ctx) ctx = new AudioCtx();
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
};

// Browsers only allow audio after the user has interacted with the page once:
// unlock the audio context on the first click / key press.
if (typeof window !== "undefined") {
  const unlock = () => {
    getCtx();
    window.removeEventListener("pointerdown", unlock);
    window.removeEventListener("keydown", unlock);
  };
  window.addEventListener("pointerdown", unlock);
  window.addEventListener("keydown", unlock);
}

const tone = (ac, freq, start, duration, volume) => {
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = "sine";
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain).connect(ac.destination);
  osc.start(start);
  osc.stop(start + duration + 0.05);
};

const PATTERNS = {
  // bright rising "ka-ching" played twice: new order for the shop owner
  order: [
    [880, 0, 0.18], [1318.5, 0.12, 0.35],
    [880, 0.55, 0.18], [1318.5, 0.67, 0.45],
  ],
  // soft two-note chime: order updates, offers
  update: [
    [659.25, 0, 0.25], [987.77, 0.15, 0.45],
  ],
};

export const playSound = (kind = "update", { force = false } = {}) => {
  if (!force && !isSoundOn()) return;
  const ac = getCtx();
  if (!ac) return;
  const now = ac.currentTime + 0.02;
  const volume = kind === "order" ? 0.35 : 0.2;
  for (const [freq, offset, dur] of PATTERNS[kind] || PATTERNS.update) tone(ac, freq, now + offset, dur, volume);
};

// Listen for "a push arrived" messages from the service worker
export const listenForPushSounds = () => {
  if (!("serviceWorker" in navigator)) return () => {};
  const handler = (event) => {
    if (event.data?.type === "push-received") playSound(event.data.sound);
  };
  navigator.serviceWorker.addEventListener("message", handler);
  return () => navigator.serviceWorker.removeEventListener("message", handler);
};
