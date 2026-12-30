/** Makes one file of the Tennessee papers, to look at before they are public: node scripts/papers-preview/build.mjs out.html */
import { writeFileSync } from "node:fs";
import { build } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";

const root = new URL(".", import.meta.url).pathname;
const { output } = await build({
  root,
  configFile: false,
  logLevel: "warn",
  plugins: [react(), tailwind()],
  resolve: { alias: { "@": new URL("../../src", import.meta.url).pathname } },
  build: {
    write: false,
    target: "es2022",
    assetsInlineLimit: 1e8,
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
});
const js = output
  .find((o) => o.type === "chunk")
  .code.replaceAll("\ufffd", "\\uFFFD")
  .replaceAll("</script", "<\\/script");
const css = output.find((o) => o.fileName.endsWith(".css")).source;
const page = output.find((o) => o.fileName === "index.html").source;
writeFileSync(
  process.argv[2],
  page
    .replace(/<script[^>]*><\/script>/, "")
    .replace(/<link[^>]*href="\/assets[^>]*>/, () => `<style>${css}</style>`)
    .replace("</body>", () => `<script type="module">${js}</script></body>`),
);
