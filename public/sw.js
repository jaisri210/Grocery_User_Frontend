/* Service worker: shows push notifications and opens the right page when clicked. */
const params = new URL(self.location).searchParams;
const DEFAULT_ICON = params.get("icon") || undefined;

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { title: "Notification", body: event.data && event.data.text() };
  }
  const icon = data.icon || DEFAULT_ICON;
  const urgent = data.sound === "order";
  event.waitUntil(
    Promise.all([
      self.registration.showNotification(data.title || "Notification", {
        body: data.body || "",
        icon,
        badge: icon,
        tag: data.tag,
        renotify: !!data.tag,
        silent: false, // play the device's notification sound
        vibrate: urgent ? [300, 120, 300, 120, 300] : [200, 100, 200],
        requireInteraction: urgent, // new orders stay on screen until seen
        data: { url: data.url || "/" },
      }),
      // if the site is open, ask it to play its own chime too
      self.clients
        .matchAll({ type: "window", includeUncontrolled: true })
        .then((windows) =>
          windows.forEach((w) => w.postMessage({ type: "push-received", sound: data.sound || "update" })),
        ),
    ]),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || "/", self.location.origin).href;
  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      for (const client of windows) {
        if (new URL(client.url).origin === self.location.origin && "focus" in client) {
          await client.focus();
          if ("navigate" in client) return client.navigate(target);
          return;
        }
      }
      return self.clients.openWindow(target);
    })(),
  );
});
