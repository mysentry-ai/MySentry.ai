import type { ImgHTMLAttributes } from "react";
import { v14MockupKeys, type V14Defaults, type V14MockupKey } from "../client/src/preview/V14HomepageMockups";

const sources = ["mysentry-home-screen-on-a-phone-held-in-hand", "mysentry-panic-alarm-screen", "mysentry-emergency-contact-alert-screen", "mysentry-professional-monitoring-support-screen", "mysentry-panic-alarm-app-illustration", "mysentry-fall-detection-app-illustration", "mysentry-crash-detection-app-illustration", "mysentry-health-monitoring-app-illustration", "mysentry-safety-check-app-illustration", "mysentry-meetsafe-app-illustration", "mysentry-automated-call-app-illustration", "mysentry-emergency-contacts-app-illustration", "official-mysentry-ring-camera-and-location-screens"];
// The approved rebuild holds unavailable trigger artwork; never recreate those
// slots just to satisfy the retired thirteen-image layout. Retain native keys for
// the seven visible targets, including the approved replacement workflow screens.
const approvedKeys: readonly V14MockupKey[] = ["hero", "responseContacts", "responseMonitoring", "health", "safetyCheck", "emergencyContacts", "ring"];
const approvedSources: Partial<Record<V14MockupKey, string>> = {
  health: "/nurses-v15.20261207/mysentry-wellness-monitoring-interface-0f562b90.webp",
  safetyCheck: "/family-v4/safety-check-mockup.d77e070d7c15.webp",
  emergencyContacts: "/nurses-v15.20261207/mysentry-emergency-contacts-interface-ac72569d.webp",
};
const names: Record<string, string> = { class: "className", srcset: "srcSet", fetchpriority: "fetchPriority" };
const tags = (html: string) => Array.from(html.matchAll(/<img\b[^>]*>/g)).map(match => {
  const attrs = Object.fromEntries(Array.from(match[0].matchAll(/([^\s=<>/]+)="([^"]*)"/g)).map(m => [m[1], m[2]]));
  const classes = (attrs.class ?? "").split(/\s+/);
  const index = classes.includes("hero-people-photo")
    ? 0
    : sources.findIndex(source => (attrs.src ?? "").includes(`/${source}-`));
  const key = v14MockupKeys[index] ?? (classes.includes("approved-real-screen")
    ? approvedKeys.find(key => approvedSources[key] === attrs.src)
    : undefined);
  return { tag: match[0], attrs, key };
}).filter((image): image is typeof image & { key: V14MockupKey } => image.key !== undefined);

function validatedTags(html: string) {
  const images = tags(html);
  const approved = /<link\b[^>]*href="\/homepage-approved\.20261230\.css"[^>]*>/.test(html);
  const expected = approved ? approvedKeys : v14MockupKeys;
  if (images.length !== expected.length || new Set(images.map(i => i.key)).size !== expected.length || expected.some(key => !images.some(i => i.key === key))) {
    throw new Error(approved ? "V14 requires seven unique approved native mockups" : "V14 requires thirteen unique native mockups");
  }
  return images;
}

export function v14MockupDefaults(html: string): V14Defaults {
  const images = validatedTags(html);
  // Reserved held keys have no src and are never projected into the document.
  return Object.fromEntries(v14MockupKeys.map(key => {
    const image = images.find(image => image.key === key);
    return [key, image ? Object.fromEntries(Object.entries(image.attrs).map(([name, value]) => [names[name] ?? name, value])) : {}];
  })) as unknown as V14Defaults;
}

export function renderV14EditorPreview(html: string, elements: Record<V14MockupKey, { props: ImgHTMLAttributes<HTMLImageElement> & { "data-loc"?: string } }>) {
  let result = html;
  const escape = (value: string) => value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  for (const image of validatedTags(html)) {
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
