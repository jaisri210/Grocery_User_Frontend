import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Bell, BellOff, BellRing } from "lucide-react";
import { enablePush, disablePush, getPushStatus, isIOSBrowserTab } from "../lib/push";

/**
 * Bell button that turns push notifications on/off for this device.
 * variant="icon" for headers, variant="card" for a prompt box.
 */
const NotificationBell = ({ audience, iconUrl, variant = "icon", title, text, className = "" }) => {
  const [status, setStatus] = useState("loading");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getPushStatus().then(setStatus);
  }, []);

  const toggle = async () => {
    if (status === "unsupported") {
      return toast.error(
        isIOSBrowserTab()
          ? "On iPhone: tap Share → Add to Home Screen, open the app from there, then turn on notifications."
          : "This browser doesn't support notifications.",
      );
    }
    if (status === "denied")
      return toast.error("Notifications are blocked. Allow them in your browser's site settings, then try again.");
    setBusy(true);
    try {
      if (status === "on") {
        await disablePush(audience);
        setStatus("off");
        toast.success("Notifications turned off");
      } else {
        await enablePush(audience, iconUrl);
        setStatus("on");
        toast.success("Notifications turned on");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || "Could not change notifications");
      setStatus(await getPushStatus());
    } finally {
      setBusy(false);
    }
  };

  if (status === "loading") return null;
  const on = status === "on";

  if (variant === "card") {
    if (on) return null; // already subscribed: nothing to ask
    return (
      <div className={`flex items-center gap-4 bg-brand/10 border border-brand/20 rounded-xl p-4 ${className}`}>
        <BellRing className="text-brand shrink-0" size={28} />
        <div className="flex-1 text-left">
          <p className="font-semibold text-gray-800">{title}</p>
          {text && <p className="text-sm text-gray-600">{text}</p>}
        </div>
        <button
          onClick={toggle}
          disabled={busy}
          className="bg-brand text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-brand-dark disabled:opacity-50 cursor-pointer whitespace-nowrap"
        >
          {busy ? "..." : "Turn on"}
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={toggle}
      disabled={busy}
      title={on ? "Notifications on (click to turn off)" : "Turn on notifications"}
      className={`relative cursor-pointer hover:opacity-80 disabled:opacity-50 ${className}`}
    >
      {on ? <Bell size={21} /> : <BellOff size={21} />}
      {on && <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-green-500" />}
    </button>
  );
};

export default NotificationBell;
