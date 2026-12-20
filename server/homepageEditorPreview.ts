import type { ImgHTMLAttributes } from "react";
import type { HomepageMockupDefaults, HomepageMockupKey } from "../client/src/preview/HomepageMockups";

type ImageElement = { props: ImgHTMLAttributes<HTMLImageElement> & { "data-loc"?: string } };
type Elements = Record<HomepageMockupKey, ImageElement>;

// Owner-approved scope: retain exact saved desktop placement for these four
// scenes, but let the existing phone layout own their sizes and offsets.
const responsiveSceneKeys = new Set<HomepageMockupKey>(["panic", "crash", "meetsafe", "automatedCall"]);
const responsiveSizeProperties = new Set(["width", "height", "marginLeft", "marginTop"]);
const rawTextTags = new Set(["script", "style", "textarea", "title"]);
const attributeNames: Record<string, string> = {
  class: "className", srcset: "srcSet", fetchpriority: "fetchPriority",
  crossorigin: "crossOrigin", referrerpolicy: "referrerPolicy", tabindex: "tabIndex",
};

function attributes(tag: string): Record<string, string> {
  const result: Record<string, string> = {};
  const expression = /([^\s=<>/]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g;
  for (const match of Array.from(tag.matchAll(expression))) {
    result[match[1].toLowerCase()] = match[2] ?? match[3] ?? match[4];
  }
  return result;
}

/** Scan actual document tags, never strings inside script/style/noscript blocks. */
function imageTags(html: string) {
  const images: { start: number; end: number; tag: string; attrs: Record<string, string> }[] = [];
  const tags = /<!--[\s\S]*?-->|<\/?([a-zA-Z][\w:-]*)\b(?:"[^"]*"|'[^']*'|[^'">])*\/?\s*>/g;
  let inNoscript = false;
  for (let match = tags.exec(html); match; match = tags.exec(html)) {
    const name = match[1]?.toLowerCase();
    if (!name) continue;
    const closing = /^<\//.test(match[0]);
    if (name === "noscript") { inNoscript = !closing; continue; }
    if (!closing && rawTextTags.has(name)) {
      const close = new RegExp(`</${name}\\s*>`, "ig");
      close.lastIndex = tags.lastIndex;
      const end = close.exec(html);
      if (!end) throw new Error(`Unclosed homepage ${name}`);
      tags.lastIndex = close.lastIndex;
      continue;
    }
    if (name === "img" && !closing && !inNoscript) {
      images.push({ start: match.index, end: tags.lastIndex, tag: match[0], attrs: attributes(match[0]) });
    }
  }
  return images;
}

function keyFor(attrs: Record<string, string>): HomepageMockupKey | null {
  const original = attrs["data-original-src"] ?? attrs.src ?? "";
  if (original.endsWith("hero-mysentry-app-composite.svg")) return "hero";
  if ((attrs.class ?? "").split(/\s+/).includes("scene-art")) {
    return ["panic", "crash", "meetsafe", "automatedCall", "emergencyContacts"][Number(attrs["data-scene"])] as HomepageMockupKey ?? null;
  }
  if ((attrs.class ?? "").split(/\s+/).includes("health-svg")) return "health";
  if (original.endsWith("ring-section_7e68a6f7.svg")) return "ring";
  return null;
}

export function homepageMockupDefaults(html: string): HomepageMockupDefaults {
  const result = {} as HomepageMockupDefaults;
  for (const image of imageTags(html)) {
    const key = keyFor(image.attrs);
    if (!key) continue;
    if (result[key]) throw new Error(`Duplicate homepage edit target: ${key}`);
    result[key] = Object.fromEntries(Object.entries(image.attrs).filter(([name]) => name !== "style")
      .map(([name, value]) => [attributeNames[name] ?? name, value]));
  }
  for (const key of ["hero", "panic", "crash", "meetsafe", "automatedCall", "emergencyContacts", "health", "ring"] as const) {
    if (!result[key]) throw new Error(`Missing homepage edit target: ${key}`);
  }
  return result;
}

function escapeAttribute(value: string) {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}

function cssName(name: string) {
  return name.startsWith("--") ? name : name.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`);
}

/** Style priority matches the visual editor; original stylesheet remains unchanged. */
function savedStyle(element: ImageElement, include: (name: string) => boolean = () => true) {
  return Object.entries(element.props.style ?? {}).filter(([name]) => include(name)).map(([name, raw]) => {
    if (raw === null || raw === undefined || raw === "") return "";
    const value = typeof raw === "number" && raw !== 0 && !/^(opacity|zIndex|order|flexGrow|flexShrink|scale)$/.test(name) ? `${raw}px` : String(raw);
    if (/[<>]/.test(value)) throw new Error("Invalid homepage image style");
    return `${cssName(name)}:${value.replace(/\s*!important\s*$/, "")} !important`;
  }).filter(Boolean).join(";");
}

/** Original images stay in their exact sibling positions before legacy scripts run. */
export function renderHomepageEditorPreview(html: string, elements: Elements) {
  let result = html;
  const desktopSceneStyles: string[] = [];
  for (const image of imageTags(html).reverse()) {
    const key = keyFor(image.attrs);
    if (!key) {
      // Existing portrait markup places srcset after a premature self-close
      // slash. Browsers ignore that slash; Vite reports it as a parse error.
      const normalized = image.tag.replace(/(height="540")\/(\s+srcset=)/, "$1$2");
      result = result.slice(0, image.start) + normalized + result.slice(image.end);
      continue;
    }
    const element = elements[key];
    const location = element.props["data-loc"];
    if (!location?.startsWith("client/src/preview/HomepageMockups.tsx:")) {
      throw new Error(`Missing genuine JSX location for ${key}`);
    }
    let tag = image.tag.replace(/(\/?>)$/, ` data-loc="${escapeAttribute(location)}" data-homepage-edit-key="${key}"$1`);
    const responsiveScene = responsiveSceneKeys.has(key);
    if (responsiveScene) {
      const desktopStyle = savedStyle(element, name => responsiveSizeProperties.has(name));
      if (desktopStyle) desktopSceneStyles.push(`#how #storyPin .scene-stage img.scene-art[data-homepage-edit-key="${key}"]{${desktopStyle}}`);
    }
    const style = savedStyle(element, name => !responsiveScene || !responsiveSizeProperties.has(name));
    if (style) {
      const original = image.attrs.style;
      tag = tag.replace(/\sstyle\s*=\s*(?:"[^"]*"|'[^']*')/i, "");
      tag = tag.replace(/(\/?>)$/, ` style="${escapeAttribute([original, style].filter(Boolean).join(";"))}"$1`);
    }
    result = result.slice(0, image.start) + tag + result.slice(image.end);
  }
  const tools = `<script id="homepage-editor-routes">window.__WOUTER_ROUTES__=["/"];</script>
<style id="homepage-editor-hit-targets">html[data-homepage-edit-mode] [data-homepage-edit-key]{pointer-events:auto!important}${desktopSceneStyles.length ? `@media(min-width:741px){${desktopSceneStyles.join("")}}` : ""}</style>
<script id="homepage-editor-mode">window.addEventListener("message",function(event){var message=event.data;if(!message||message.type!=="SpacePreviewerChannel"||message.payload?.to!=="content")return;if(message.payload.type==="enableEditMode")document.documentElement.setAttribute("data-homepage-edit-mode","");if(message.payload.type==="disableEditMode")document.documentElement.removeAttribute("data-homepage-edit-mode");});</script>`;
  return result.replace("</head>", `${tools}</head>`);
}
