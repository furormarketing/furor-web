// Service worker mínimo: permite instalar la app y abre el "cascarón" sin conexión.
// Los datos siempre vienen en vivo de Supabase (no se cachean).
const CACHE = "furor-shell-v16";
const SHELL = ["./", "index.html", "styles.css", "app.js", "material.js", "asistente.js", "config.js", "manifest.webmanifest", "icons/icon-192.png", "img/logo-furor.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== self.location.origin || /\.mp4$/.test(url.pathname)) return;
  // Red primero; si no hay conexión, usa lo guardado.
  e.respondWith(
    fetch(e.request, {cache:"no-cache"}).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })
      .catch(() => caches.match(e.request))
  );
});

// ---------- Notificaciones push ----------
self.addEventListener("push", e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { titulo: "Furor", cuerpo: e.data ? e.data.text() : "" }; }
  e.waitUntil(Promise.all([
    self.registration.showNotification(d.titulo || "Furor", {
      body: d.cuerpo || "",
      icon: "icons/icon-192.png",
      badge: "icons/icon-192.png",
      tag: (d.url || "furor") + "-" + Date.now(), // cada aviso se muestra aparte, no pisa al anterior
      renotify: true,
      vibrate: [120, 60, 120],
      timestamp: Date.now(),
      data: { url: d.url || "#inicio" }
    }),
    // puntito en el ícono de la app (iPhone y Android instalada)
    (self.navigator && self.navigator.setAppBadge) ? self.navigator.setAppBadge().catch(() => {}) : Promise.resolve()
  ]));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const destino = new URL("./" + (e.notification.data?.url || "#inicio"), self.registration.scope).href;
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const w of wins) {
      if (w.url.startsWith(self.registration.scope)) { await w.focus(); w.postMessage({ tipo: "ir", url: e.notification.data?.url || "#inicio" }); return; }
    }
    await self.clients.openWindow(destino);
  })());
});
