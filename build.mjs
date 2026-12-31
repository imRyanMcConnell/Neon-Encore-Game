import { build } from "vite";
import fs from "node:fs";
await build({
  base: "./",
  build: { modulePreload: false, assetsInlineLimit: 5000000 },
});
const read = (f) => fs.readFileSync("dist/" + f, "utf8");
const html = read("index.html")
  .replace(
    /<script [^>]*src="\.\/([^"]+)"[^>]*><\/script>/,
    (_, f) => '<script type="module">' + read(f) + "</script>",
  )
  .replace(
    /<link [^>]*href="\.\/([^"]+\.css)"[^>]*>/,
    (_, f) => "<style>" + read(f) + "</style>",
  );
fs.writeFileSync("dist/Neon-Encore.html", html);
const web = read("index.html")
  .replace(
    "</head>",
    '<link rel="manifest" href="./manifest.webmanifest"><link rel="apple-touch-icon" href="./icon192.png"></head>',
  )
  .replace(
    "</body>",
    '<script>if("serviceWorker" in navigator)navigator.serviceWorker.register("./sw.js")</script></body>',
  );
fs.writeFileSync("dist/index.html", web);
const files = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icon192.png",
  "./icon512.png",
  ...fs.readdirSync("dist/assets").map((n) => "./assets/" + n),
];
fs.writeFileSync(
  "dist/sw.js",
  `
const prefix='encore:'+self.registration.scope+':', version=prefix+'${Date.now()}'
self.oninstall=e=>e.waitUntil(caches.open(version).then(c=>c.addAll(${JSON.stringify(files)})))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==version).map(k=>caches.delete(k)))).then(()=>clients.claim()))
self.onfetch=e=>{if(e.request.method==='GET')e.respondWith(caches.open(version).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))}
`,
);
