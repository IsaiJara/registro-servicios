/* ProCheck: funciona sin internet.
   Con señal abre siempre la versión vigente; sin señal, la guardada en el teléfono. */
const CACHE = "registro-20261210093810";
const ARCHIVOS = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARCHIVOS.map((u) => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  const nav = req.mode === "navigate";
  const clave = nav ? "./index.html" : req;
  e.respondWith(caches.open(CACHE).then(async (c) => {
    const guardado = await c.match(clave);
    // Siempre pide al servidor la versión vigente (sin caché del navegador)
    const red = fetch(req, { cache: "no-cache" }).then((r) => { if (r && r.ok) c.put(clave, r.clone()); return r; }).catch(() => null);
    if (nav) {
      // Con señal abre la versión nueva; sin señal (o si tarda más de 4 s), la guardada
      const espera = new Promise((ok) => setTimeout(() => ok(null), 4000));
      const r = await Promise.race([red, guardado ? espera : red]);
      return r || guardado || (await red) || new Response("Sin conexión", { status: 503 });
    }
    return guardado || (await red) || new Response("Sin conexión", { status: 503 });
  }));
});
