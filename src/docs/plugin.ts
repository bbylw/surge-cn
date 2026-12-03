import type { Plugin, ViteDevServer } from "vite";
import { ALL_SLUGS } from "./nav";
import { docExists, renderDocPage } from "./render";

function outFile(slug: string): string {
  return slug ? `docs/${slug}/index.html` : "docs/index.html";
}

function slugFromUrl(url: string): string {
  const pathname = url.split("?")[0].split("#")[0];
  const rest = pathname.replace(/^\/docs\/?/, "").replace(/\/$/, "");
  if (pathname === "/docs/overview" || pathname === "/docs/overview/") return "";
  return rest;
}

/**
 * Serves the translated docs in `vp dev` and emits one static HTML file per page
 * at build time, so every doc page is a real URL.
 */
export function docsPlugin(): Plugin {
  return {
    name: "surge-docs",
    enforce: "pre",
    configureServer(server: ViteDevServer) {
      server.middlewares.use((req, res, next) => {
        const url: string = req.url ?? "";
        const pathname = url.split("?")[0];
        if (pathname !== "/docs" && !pathname.startsWith("/docs/")) return next();

        const slug = slugFromUrl(pathname);
        if (!docExists(slug)) return next();
        if (!pathname.endsWith("/") && !pathname.endsWith(".html")) {
          res.statusCode = 301;
          res.setHeader(
            "Location",
            `${pathname}/${url.includes("?") ? url.slice(url.indexOf("?")) : ""}`,
          );
          res.end();
          return;
        }

        try {
          res.setHeader("Content-Type", "text/html; charset=utf-8");
          res.end(renderDocPage(slug));
        } catch (error) {
          next();
          server.config.logger.error(String(error));
        }
      });
    },
    generateBundle(_options, bundle) {
      // Point the pages at the hashed client bundle once Rollup has named it.
      const client = Object.values(bundle).find(
        (file) => file.type === "chunk" && file.name === "docsClient",
      );
      const scriptSrc = client ? `/${client.fileName}` : "/src/docs/client.ts";
      for (const slug of ["", ...ALL_SLUGS]) {
        if (!docExists(slug)) continue;
        this.emitFile({
          type: "asset",
          fileName: outFile(slug),
          source: renderDocPage(slug, scriptSrc),
        });
      }
    },
  };
}
