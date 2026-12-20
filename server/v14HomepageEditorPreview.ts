import type { ImgHTMLAttributes } from "react";
import { v14MockupKeys, type V14Defaults, type V14MockupKey } from "../client/src/preview/V14HomepageMockups";

const sources = ["mysentry-home-screen-on-a-phone-held-in-hand", "mysentry-panic-alarm-screen", "mysentry-emergency-contact-alert-screen", "mysentry-professional-monitoring-support-screen", "mysentry-panic-alarm-app-illustration", "mysentry-fall-detection-app-illustration", "mysentry-crash-detection-app-illustration", "mysentry-health-monitoring-app-illustration", "mysentry-safety-check-app-illustration", "mysentry-meetsafe-app-illustration", "mysentry-automated-call-app-illustration", "mysentry-emergency-contacts-app-illustration", "official-mysentry-ring-camera-and-location-screens"];
const names: Record<string, string> = { class: "className", srcset: "srcSet", fetchpriority: "fetchPriority" };
const tags = (html: string) => Array.from(html.matchAll(/<img\b[^>]*>/g)).map(match => {
  const attrs = Object.fromEntries(Array.from(match[0].matchAll(/([^\s=<>/]+)="([^"]*)"/g)).map(m => [m[1], m[2]]));
  const index = (attrs.class ?? "").split(/\s+/).includes("hero-people-photo")
    ? 0
    : sources.findIndex(source => (attrs.src ?? "").includes(`/${source}-`));
  return { tag: match[0], attrs, index, key: v14MockupKeys[index] };
}).filter(image => image.index >= 0);

export function v14MockupDefaults(html: string): V14Defaults {
  const images = tags(html);
  if (images.length !== v14MockupKeys.length || new Set(images.map(i => i.key)).size !== v14MockupKeys.length) throw new Error("V14 requires thirteen unique native mockups");
  return Object.fromEntries(images.map(i => [i.key, Object.fromEntries(Object.entries(i.attrs).map(([name, value]) => [names[name] ?? name, value]))])) as unknown as V14Defaults;
}

export function renderV14EditorPreview(html: string, elements: Record<V14MockupKey, { props: ImgHTMLAttributes<HTMLImageElement> & { "data-loc"?: string } }>) {
  let result = html;
  const escape = (value: string) => value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  for (const image of tags(html)) {
    const props = elements[image.key].props;
    const location = props["data-loc"];
    if (!location?.startsWith("client/src/preview/V14HomepageMockups.tsx:")) throw new Error(`Missing V14 native editor location: ${image.key}`);
    const style = Object.entries(props.style ?? {}).map(([key, raw]) => {
      const name = key.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`);
      const value = typeof raw === "number" && raw !== 0 && !/^(opacity|zIndex|order|scale)$/.test(key) ? `${raw}px` : String(raw);
      if (/[<>]/.test(value)) throw new Error("Invalid V14 editor style");
      return `${name}:${value} !important`;
    }).join(";");
    result = result.replace(image.tag, image.tag.replace(/\/?>(?=$)/, ` data-loc="${escape(location)}" data-homepage-edit-key="${image.key}"${style ? ` style="${escape(style)}"` : ""}/>`));
  }
  return result.replace("</head>", `<script>window.__WOUTER_ROUTES__=["/"];</script><style>html[data-homepage-edit-mode] [data-homepage-edit-key]{pointer-events:auto!important}</style><script>window.addEventListener("message",function(e){var m=e.data;if(m?.type!=="SpacePreviewerChannel"||m.payload?.to!=="content")return;if(m.payload.type==="enableEditMode")document.documentElement.setAttribute("data-homepage-edit-mode","");if(m.payload.type==="disableEditMode")document.documentElement.removeAttribute("data-homepage-edit-mode");});</script></head>`);
}
