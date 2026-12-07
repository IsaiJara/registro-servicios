/* Registro de servicios: funciona sin internet.
   Abre siempre desde lo guardado en el teléfono y, si hay señal, descarga la
   versión nueva en segundo plano para la próxima vez que se abra. */
const CACHE = "registro-20261207150921";
const ARCHIVOS = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  const clave = req.mode === "navigate" ? "./index.html" : req;
  e.respondWith(caches.open(CACHE).then(async (c) => {
    const guardado = await c.match(clave);
    const red = fetch(req).then((r) => { if (r && r.ok) c.put(clave, r.clone()); return r; }).catch(() => null);
    return guardado || (await red) || new Response("Sin conexión", { status: 503 });
  }));
});
