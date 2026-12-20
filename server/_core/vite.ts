import express, { type Express } from "express";
import fs from "fs";
import { type Server } from "http";
import { nanoid } from "nanoid";
import path from "path";
import { createServer as createViteServer } from "vite";
import viteConfig from "../../vite.config";
import { registerExactHomepageAssetAliases } from "./exactHomepageAssetAliases";
import { renderSeoHtml } from "../seo/render-seo-html";
import { resolveMeta } from "../seo/resolve-meta";
import { v14MockupDefaults, renderV14EditorPreview } from "../v14HomepageEditorPreview";

export async function setupVite(app: Express, server: Server) {
  registerExactHomepageAssetAliases(app);

  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true as const,
  };

  const vite = await createViteServer({
    ...viteConfig,
    configFile: false,
    server: serverOptions,
    appType: "custom",
  });

  // Staging only: native mockups receive genuine JSX edit locations and the
  // same runtime as other pages. Original markup, CSS and scripts stay in place.
  app.get("/", async (req, res, next) => {
    const accept = req.headers.accept ?? "";
    if (!(accept === "" || accept.includes("text/html") || accept.includes("*/*"))) return next();
    try {
      const original = await fs.promises.readFile(path.resolve(process.cwd(), "client/public/mysentry-homepage-v14.html"), "utf8");
      const module = await vite.ssrLoadModule("/src/preview/V14HomepageMockups.tsx");
      const document = renderV14EditorPreview(original, module.getV14MockupElements(v14MockupDefaults(original)));
      const preview = await vite.transformIndexHtml(req.originalUrl, document);
      res.status(200).set({ "Cache-Control": "no-cache", "Content-Type": "text/html" }).end(preview);
    } catch (error) {
      vite.ssrFixStacktrace(error as Error);
      next(error);
    }
  });

  const renderPage: express.RequestHandler = async (req, res, next) => {
    const url = req.originalUrl;

    try {
      const clientTemplate = path.resolve(
        import.meta.dirname,
        "../..",
        "client",
        "index.html"
      );

      // always reload the index.html file from disk incase it changes
      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`
      );
      let page = await vite.transformIndexHtml(url, template);
      // Only this new utility needs production-style early script/SSR fallback
      // in preview. Preserve all existing Vite pages and exact homepage delivery.
      if (new URL(url, "https://mysentry.ai").pathname.replace(/\/+$/, "") === "/download") {
        page = renderSeoHtml(page, await resolveMeta("/download", "https://mysentry.ai"));
        res.set("X-Robots-Tag", "noindex, follow");
      }
      if (new URL(url, "https://mysentry.ai").pathname.replace(/\/+$/, "") === "/nurses") {
        page = renderSeoHtml(page, await resolveMeta("/nurses", "https://mysentry.ai"));
        page = page.replace("</head>", '<link rel="stylesheet" href="/src/pages/nurses-v15.css"></head>');
        res.set("X-Robots-Tag", "noindex, follow");
      }
      if (new URL(url, "https://mysentry.ai").pathname.replace(/\/+$/, "") === "/seniors") {
        page = renderSeoHtml(page, await resolveMeta("/seniors", "https://mysentry.ai"));
        page = page.replace("</head>", '<link rel="stylesheet" href="/src/pages/seniors-v6.css"></head>');
        res.set("X-Robots-Tag", "noindex, follow");
      }
      const familyPath = new URL(url, "https://mysentry.ai").pathname.replace(/\/+$/, "");
      if (["/families", "/use-cases/family-safety-app"].includes(familyPath)) {
        page = renderSeoHtml(page, await resolveMeta(familyPath, "https://mysentry.ai"));
        page = page.replace("</head>", '<link rel="stylesheet" href="/src/pages/family-v4.css"></head>');
        res.set("X-Robots-Tag", "noindex, follow");
      }
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e as Error);
      next(e);
    }
  };
  // Express also matches /download/ here. Only the new route bypasses Vite's
  // directory-index handler; existing route and asset middleware order is kept.
  app.get("/download", renderPage);
  app.use(vite.middlewares);
  app.use("*", renderPage);
}

export function serveStatic(app: Express) {
  // Use process.cwd() so the path is always relative to the project root,
  // regardless of where the compiled bundle lives in the deployment container.
  // import.meta.dirname can resolve to different locations depending on how
  // esbuild bundles and where the production server runs.
  const distPath = path.resolve(process.cwd(), "dist", "public");

  if (!fs.existsSync(distPath)) {
    console.error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`
    );
  }

  // Serve hashed assets with long-lived cache headers first (before catch-all)
  app.use(
    "/_app",
    express.static(path.join(distPath, "_app"), {
      immutable: true,
      maxAge: "1y",
    })
  );

  app.use(express.static(distPath));

  // fall through to index.html if the file doesn't exist
  app.use("*", (_req, res) => {
    res.sendFile(path.resolve(distPath, "index.html"));
  });
}
