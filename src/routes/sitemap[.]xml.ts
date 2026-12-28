import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { STATE_SITEMAP_ENTRIES } from "@/lib/states";

const BASE_URL = "https://childsupport.tcblaw.org";

interface SitemapEntry {
  path: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: string;
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const stateEntries: SitemapEntry[] = STATE_SITEMAP_ENTRIES.map((e) => ({
          path: e.path,
          changefreq: "weekly",
          priority: e.priority,
        }));

        const entries: SitemapEntry[] = [
          { path: "/", changefreq: "weekly", priority: "1.0" },
          ...stateEntries,
          { path: "/tn/how-it-works", changefreq: "monthly", priority: "0.7" },
          { path: "/tn/about", changefreq: "monthly", priority: "0.5" },
          { path: "/tn/why-we-built-this", changefreq: "monthly", priority: "0.6" },

          { path: "/ms/how-it-works", changefreq: "monthly", priority: "0.7" },
          { path: "/ms/about", changefreq: "monthly", priority: "0.5" },
        ];

        const urls = entries.map((e) =>
          [
            `  <url>`,
            `    <loc>${BASE_URL}${e.path}</loc>`,
            e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
            e.priority ? `    <priority>${e.priority}</priority>` : null,
            `  </url>`,
          ]
            .filter(Boolean)
            .join("\n"),
        );

        const xml = [
          `<?xml version="1.0" encoding="UTF-8"?>`,
          `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
          ...urls,
          `</urlset>`,
        ].join("\n");

        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
