export const GET_STORES = {
  ios: "https://apps.apple.com/us/app/mysentry-safety-health/id6740518837",
  android: "https://play.google.com/store/apps/details?id=com.eagleeye.mysentry",
} as const;

// Only a provider token already verified in this project belongs here.
// No MySentry App Store provider token was available at implementation time.
export const GET_APPLE_PROVIDER_TOKEN: string | null = null;
// Apple's current campaign-link documentation caps ct at 30 characters.
// This also satisfies the owner's requested maximum of 40 characters.
export const GET_APPLE_CAMPAIGN_MAX_LENGTH = 30;

export interface GetDevice {
  userAgent?: string;
  platform?: string;
  maxTouchPoints?: number;
  userAgentData?: { platform?: string };
}

export function smartGetDetectDevice(device: GetDevice): "ios" | "android" | "other" {
  const ua = device.userAgent || "";
  if (/iPhone|iPad|iPod/i.test(ua) ||
      (/Mac/i.test((device.platform || "") + " " + ua) && (device.maxTouchPoints || 0) > 1)) {
    return "ios";
  }
  if (/Android/i.test(ua) || /Android/i.test(device.userAgentData?.platform || "")) return "android";
  return "other";
}

export function smartGetSanitizeCampaign(value: string): string {
  return value.normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^[-._]+|[-._]+$/g, "")
    .slice(0, GET_APPLE_CAMPAIGN_MAX_LENGTH)
    .replace(/[-._]+$/g, "");
}

export function smartGetStoreUrls(search: string, providerToken: string | null = GET_APPLE_PROVIDER_TOKEN): { ios: string; android: string } {
  const incoming = new URLSearchParams(search);
  const apple = new URL(GET_STORES.ios);
  const campaign = smartGetSanitizeCampaign(
    [incoming.get("utm_source"), incoming.get("utm_campaign")]
      .map(value => (value || "").trim()).filter(Boolean).join("-")
  );
  if (campaign) apple.searchParams.set("ct", campaign);
  if (providerToken && /^\d+$/.test(providerToken)) apple.searchParams.set("pt", providerToken);

  const google = new URL(GET_STORES.android);
  const referrer = new URLSearchParams();
  for (const key of ["utm_source", "utm_medium", "utm_campaign"]) {
    const value = incoming.get(key);
    if (value !== null) referrer.set(key, value);
  }
  if (referrer.toString()) google.searchParams.set("referrer", referrer.toString());
  return { ios: apple.toString(), android: google.toString() };
}

export function buildSmartGetScript(): string {
  return `(()=>{const GET_STORES=${JSON.stringify(GET_STORES)};const GET_APPLE_PROVIDER_TOKEN=${JSON.stringify(GET_APPLE_PROVIDER_TOKEN)};const GET_APPLE_CAMPAIGN_MAX_LENGTH=${GET_APPLE_CAMPAIGN_MAX_LENGTH};const smartGetDetectDevice=${smartGetDetectDevice.toString()};const smartGetSanitizeCampaign=${smartGetSanitizeCampaign.toString()};const smartGetStoreUrls=${smartGetStoreUrls.toString()};const start=()=>{try{if(location.pathname.replace(/\\/+$/,"")!=="/get")return;const urls=smartGetStoreUrls(location.search);document.getElementById("get-app-store").href=urls.ios;document.getElementById("get-google-play").href=urls.android;const device=smartGetDetectDevice(navigator);if(device==="other"||window.__mysentryGetAttempted)return;window.__mysentryGetAttempted=true;try{location.replace(urls[device]);}catch{}}catch{}};if(document.prerendering){document.addEventListener("prerenderingchange",start,{once:true});}else{start();}})();`;
}
