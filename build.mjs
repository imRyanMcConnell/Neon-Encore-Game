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
