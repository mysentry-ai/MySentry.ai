import { DEFAULT_OG_IMAGE, SITE_NAME } from "../../shared/seo/route-meta";
import { canonicalizeBlogContentLinks } from "../../shared/seo/blog-assets";
import type { ResolvedMeta } from "./resolve-meta";
import { buildEarlyDownloadScript, DOWNLOAD_OPTIONS, DOWNLOAD_PAGE_CSS, SMART_DOWNLOAD_STORES } from "../../shared/smart-app-download";
import { optimizePublicImageHtml } from "../../shared/performance-image-html";
import { HOW_IT_WORKS_V14_HTML } from "../../shared/how-it-works-v14";
import { NURSES_V15_HTML } from "../../shared/nurses-v15";
import { SENIORS_V6_HTML } from "../../shared/seniors-v6";
import { FAMILY_V4_HTML } from "../../shared/family-v4";
import { FAMILY_GPS_FEATURE_HTML, FAMILY_GPS_FAQS } from "../../shared/family-gps";
import { monthlyPricingSummaryHtml, withCurrentMonthlyArticlePrices } from "../../shared/monthly-pricing-html";
import { APPROVED_PAGE_HTML } from "../../shared/website-20261230/pages";
import { GUIDE_PAGE_HTML } from "../../shared/website-20261230/guides";
import { APPROVED_CAPTURE_CSS, APPROVED_CAPTURE_JS, APPROVED_CAPTURE_STYLESHEET, APPROVED_CAPTURE_SCRIPT } from "../../shared/website-20261230/capture";
import { PUBLIC_HEADER_HTML, PUBLIC_FOOTER_HTML } from "../../client/src/components/public-shell/publicShellMarkup";

const SITE_ORIGIN = "https://mysentry.ai";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function escapeJson(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

function replaceTitle(html: string, value: string): string {
  return html.replace(
    /<title(?:\s[^>]*)?>[\s\S]*?<\/title>/i,
    `<title data-rh="true">${escapeHtml(value)}</title>`
  );
}

function markHelmetOwned(tag: string): string {
  return /\sdata-rh=["'][^"']*["']/i.test(tag)
    ? tag
    : tag.replace(/\s*\/?>(?=[^>]*$)/, match => ` data-rh="true"${match}`);
}

function replaceMeta(
  html: string,
  selector: "name" | "property",
  key: string,
  value: string
): string {
  const escaped = escapeHtml(value);
  const expression = new RegExp(
    `<meta\\s+([^>]*?${selector}=["']${key}["'][^>]*?)>`,
    "i"
  );
  const match = html.match(expression);

  if (!match) {
    return html.replace(
      "</head>",
      `  <meta data-rh="true" ${selector}="${key}" content="${escaped}" />\n  </head>`
    );
  }

  const tag = match[0];
  const nextTag = /content=["'][^"']*["']/i.test(tag)
    ? tag.replace(/content=["'][^"']*["']/i, `content="${escaped}"`)
    : tag.replace(/>$/, ` content="${escaped}" />`);
  return html.replace(tag, markHelmetOwned(nextTag));
}

function replaceCanonical(html: string, canonicalUrl: string): string {
  const escaped = escapeHtml(canonicalUrl);
  const expression = /<link\s+[^>]*rel=["']canonical["'][^>]*>/i;
  const match = html.match(expression);
  if (!match) {
    return html.replace("</head>", `  <link data-rh="true" rel="canonical" href="${escaped}" />\n  </head>`);
  }
  const tag = match[0];
  const nextTag = /href=["'][^"']*["']/i.test(tag)
    ? tag.replace(/href=["'][^"']*["']/i, `href="${escaped}"`)
    : tag.replace(/>$/, ` href="${escaped}" />`);
  return html.replace(tag, markHelmetOwned(nextTag));
}

function buildBreadcrumbs(path: string): Array<{ name: string; url: string }> {
  const parts = path.split("/").filter(Boolean);
  const breadcrumbs = [{ name: "Home", url: SITE_ORIGIN }];
  let current = "";
  for (const part of parts) {
    current += `/${part}`;
    breadcrumbs.push({
      name: part
        .split("-")
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" "),
      url: `${SITE_ORIGIN}${current}`,
    });
  }
  return breadcrumbs;
}

function buildSchemas(meta: ResolvedMeta, canonicalUrl: string): Record<string, unknown>[] {
  if (meta.robots.startsWith("noindex")) return [];

  const schemas: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": `${SITE_ORIGIN}/#organization`,
      name: SITE_NAME,
      url: SITE_ORIGIN,
      logo: `${SITE_ORIGIN}/brand/mysentry-logo-tagline.326aee005a17.png`,
      sameAs: [
        "https://www.facebook.com/MySentryAi",
        "https://www.instagram.com/mysentry.ai/",
        "https://www.linkedin.com/company/mysentryai/",
        "https://www.youtube.com/@MySentry",
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": `${SITE_ORIGIN}/#website`,
      name: SITE_NAME,
      url: SITE_ORIGIN,
      publisher: { "@id": `${SITE_ORIGIN}/#organization` },
    },
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "@id": `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: meta.title,
      description: meta.description,
      isPartOf: { "@id": `${SITE_ORIGIN}/#website` },
      about: { "@id": `${SITE_ORIGIN}/#organization` },
    },
  ];

  const breadcrumbItems = buildBreadcrumbs(meta.canonicalPath);
  if (breadcrumbItems.length > 1) {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: breadcrumbItems.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.name,
        item: item.url,
      })),
    });
  }

  if (meta.canonicalPath === "/features/family-gps") {
    const faqs = FAMILY_GPS_FAQS.filter(faq => faq.question.trim() && faq.answer.trim());
    if (faqs.length) schemas.push({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map(faq => ({ "@type": "Question", name: faq.question, acceptedAnswer: { "@type": "Answer", text: faq.answer } })) });
  }

  if (meta.routeType === "article") {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "Article",
      headline: meta.heading,
      description: meta.description,
      image: meta.ogImage,
      mainEntityOfPage: canonicalUrl,
      author: {
        "@type": "Organization",
        name: meta.authorName ?? "MySentry Editorial Team",
      },
      publisher: { "@id": `${SITE_ORIGIN}/#organization` },
      ...(meta.publishedAt ? { datePublished: meta.publishedAt } : {}),
      ...(meta.updatedAt ? { dateModified: meta.updatedAt } : {}),
    });
  }

  return schemas;
}

function buildFallback(meta: ResolvedMeta): string {
  if (APPROVED_PAGE_HTML[meta.canonicalPath]) {
    return `<div class="public-shell public-shell-header">${PUBLIC_HEADER_HTML}</div><main id="ssr-content" data-ssr-fallback="true">${APPROVED_PAGE_HTML[meta.canonicalPath]}</main><div class="public-shell public-shell-footer">${PUBLIC_FOOTER_HTML}</div>`;
  }
  if (GUIDE_PAGE_HTML[meta.canonicalPath]) {
    return `<main id="ssr-content" data-ssr-fallback="true">${GUIDE_PAGE_HTML[meta.canonicalPath]}</main>`;
  }
  if (meta.canonicalPath === "/features/family-gps") {
    return `<main id="ssr-content" data-ssr-fallback="true">${FAMILY_GPS_FEATURE_HTML}</main>`;
  }
  if (["/families", "/use-cases/family-safety-app"].includes(meta.canonicalPath)) {
    return `<main id="ssr-content" data-ssr-fallback="true" class="family-v4">${FAMILY_V4_HTML}</main>`;
  }
  if (meta.canonicalPath === "/seniors") {
    return `<main id="ssr-content" data-ssr-fallback="true" class="seniors-v6">${SENIORS_V6_HTML}</main>`;
  }
  if (meta.canonicalPath === "/nurses") {
    return `<main id="ssr-content" data-ssr-fallback="true" class="nurses-v15">${NURSES_V15_HTML}</main>`;
  }
  if (meta.canonicalPath === "/how-it-works") {
    return `<main id="ssr-content" data-ssr-fallback="true" class="hiw-v14">${HOW_IT_WORKS_V14_HTML}</main>`;
  }
  if (meta.canonicalPath === "/download") {
    const stores = DOWNLOAD_OPTIONS.map(option => `<div class="download-card"><h2>${escapeHtml(option.heading)}</h2><a class="download-store" data-download-store="${option.key}" href="${escapeHtml(SMART_DOWNLOAD_STORES[option.key])}"><img src="${option.image}" alt="" width="154" height="46"><span class="download-link">${escapeHtml(option.label)}<span aria-hidden="true">↗</span></span></a></div>`).join("");
    return `<main id="ssr-content" data-ssr-fallback="true" class="smart-download"><div class="smart-download-inner"><p class="download-eyebrow">Live Safe. Stay Healthy.</p><h1>Download MySentry.</h1><p class="download-intro">Choose the store for your device. For Ring, open the MySentry listing in the Ring Appstore.</p><div class="download-grid">${stores}</div><p class="download-note">You can share this same download link with someone using a different device.</p></div></main>`;
  }
  const heading = escapeHtml(meta.heading);
  const summary = escapeHtml(meta.summary);
  const label = meta.routeType === "article" ? "MySentry article" : "MySentry";
  const articleBody =
    meta.routeType === "article" && meta.articleHtml?.trim()
      ? `<div class="blog-content">${canonicalizeBlogContentLinks(meta.canonicalPath === "/blog/mysentry-now-available-ring-appstore" ? meta.articleHtml : withCurrentMonthlyArticlePrices(meta.articleHtml))}</div>`
      : "";

  return `<main id="ssr-content" data-ssr-fallback="true" aria-label="${label}">
    <article>
      <h1>${heading}</h1>
      ${summary.trim() ? `<p>${summary}</p>` : ""}
      ${["/pricing", "/pricing-legacy", "/females", "/use-cases/safety-app-for-women", "/integrations/ring"].includes(meta.canonicalPath) || (meta.routeType === "article" && meta.found) ? monthlyPricingSummaryHtml() : ""}
      ${articleBody}
      ${meta.found ? '<a href="/pricing">Review Plans</a>' : '<a href="/">Return to MySentry</a>'}
    </article>
  </main>`;
}

export function renderSeoHtml(template: string, meta: ResolvedMeta): string {
  const canonicalUrl = `${SITE_ORIGIN}${meta.canonicalPath}`;
  const isGuidePage = meta.canonicalPath === "/guides" || Boolean(GUIDE_PAGE_HTML[meta.canonicalPath]);
  const pageTitle = ["/seniors", "/families", "/use-cases/family-safety-app"].includes(meta.canonicalPath) ? meta.title.replace(/\s*\|\s*MySentry$/, "") : meta.title;
  let html = replaceTitle(template, pageTitle);
  html = replaceMeta(html, "name", "description", meta.description);
  html = replaceMeta(html, "name", "robots", meta.robots);
  html = replaceMeta(html, "property", "og:type", meta.ogType);
  html = replaceMeta(html, "property", "og:title", meta.title);
  html = replaceMeta(html, "property", "og:description", meta.description);
  html = replaceMeta(html, "property", "og:image", meta.ogImage || DEFAULT_OG_IMAGE);
  html = replaceMeta(html, "property", "og:url", canonicalUrl);
  html = replaceMeta(html, "name", "twitter:title", meta.title);
  html = replaceMeta(html, "name", "twitter:description", meta.description);
  html = replaceMeta(html, "name", "twitter:image", meta.ogImage || DEFAULT_OG_IMAGE);
  html = replaceCanonical(html, canonicalUrl);
  if (isGuidePage || ["/nurses", "/seniors", "/families", "/use-cases/family-safety-app"].includes(meta.canonicalPath)) {
    html = replaceMeta(html, "name", "viewport", "width=device-width,initial-scale=1,viewport-fit=cover");
  }
  if (isGuidePage || ["/seniors", "/families", "/use-cases/family-safety-app"].includes(meta.canonicalPath)) html = replaceMeta(html, "name", "theme-color", "#004F7B");

  const schemaMarkup = buildSchemas(meta, canonicalUrl)
    .map((schema, index) => `<script data-rh="true" id="ssr-schema-${index}" type="application/ld+json">${escapeJson(schema)}</script>`)
    .join("\n    ");
  if (schemaMarkup) {
    html = html.replace("</head>", `    ${schemaMarkup}\n  </head>`);
  }
  if (isGuidePage || APPROVED_PAGE_HTML[meta.canonicalPath]) {
    html = html.replace("</head>", `<link rel="stylesheet" href="/approved-page-polish.20261230.css"></head>`);
  }
  // Every shared footer saves subscribers only. Global delegation also supports
  // navigation into a guide or audience capture from any public entry route.
  if (!html.includes(APPROVED_CAPTURE_CSS)) html = html.replace("</head>", `${APPROVED_CAPTURE_STYLESHEET}</head>`);
  if (!html.includes(APPROVED_CAPTURE_JS)) html = html.replace("</head>", `${APPROVED_CAPTURE_SCRIPT}</head>`);
  html = html.replace("</head>", `<link rel="stylesheet" href="/approved-public-shell.20261230.css"></head>`);
  const fallback = buildFallback(meta);
  const completePage = APPROVED_PAGE_HTML[meta.canonicalPath]
    ? fallback
    : `<div class="public-shell public-shell-header">${PUBLIC_HEADER_HTML}</div>${fallback}<div class="public-shell public-shell-footer">${PUBLIC_FOOTER_HTML}</div>`;
  html = html.replace(/<div id="root"><\/div>/i, `<div id="root">${completePage}</div>`);
  if (meta.canonicalPath === "/download") {
    // Run before the application bundle and before rendering the fallback body.
    html = html.replace(/<head(?:\s[^>]*)?>/i, match => `${match}\n<script id="mysentry-smart-download">${buildEarlyDownloadScript()}</script><style>${DOWNLOAD_PAGE_CSS}</style>`);
  }
  return optimizePublicImageHtml(html);
}
