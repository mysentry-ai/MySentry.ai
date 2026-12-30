import type { Express } from "express";
import { GET_STORES, buildSmartGetScript } from "../shared/smart-get";

export const SMART_GET_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, follow">
<meta name="description" content="Get MySentry for critical health readings, personal safety alerts and your people. Choose the App Store or Google Play.">
<link rel="canonical" href="https://mysentry.ai/get">
<title>Get MySentry | Health first. Your people connected.</title>
<style>
*{box-sizing:border-box}html{color-scheme:light}body{margin:0;min-height:100vh;min-height:100svh;display:grid;place-items:center;padding:32px 24px;background:linear-gradient(135deg,#fff 35%,#e8f7ee);color:#073651;font-family:Arial,Helvetica,sans-serif}
.get-card{width:100%;max-width:980px;display:grid;grid-template-columns:1.15fr 1fr;gap:40px;align-items:center;background:#fff;border:1px solid #c9e0d3;border-radius:28px;padding:40px;box-shadow:0 16px 48px rgba(0,79,123,.08)}
.get-logo{display:block;width:210px;max-width:100%;height:auto;margin-bottom:30px}.get-eyebrow{margin:0 0 12px;color:#0b6848;font-size:13px;font-weight:700;letter-spacing:.1em;text-transform:uppercase}h1{margin:0 0 18px;font-size:clamp(32px,3.4vw,46px);line-height:1.08;letter-spacing:-.025em;color:#004f7b}h1 span{color:#0b6848}.get-intro{margin:0 0 24px;font-size:18px;line-height:1.5;max-width:430px;color:#37586a}
.get-stores{display:flex;flex-wrap:wrap;align-items:center;gap:12px;margin:0 0 22px}.get-store{display:inline-flex;align-items:center;justify-content:center;min-width:144px;min-height:48px;border-radius:9px;background:#000;padding:2px;text-decoration:none}.get-store img{display:block;width:144px;height:43px;object-fit:contain}.get-store:hover{outline:2px solid #004f7b;outline-offset:3px}a:focus-visible{outline:3px solid #007bc2;outline-offset:5px}.get-pricing{display:inline-flex;align-items:center;min-height:44px;color:#004f7b;font-size:16px;font-weight:700;text-decoration:underline;text-underline-offset:4px}.get-note{margin:16px 0 0;font-size:13px;line-height:1.5;color:#37586a}.get-photo{width:100%;height:340px;display:block;object-fit:cover;border-radius:20px}
@media(max-width:700px){body{padding:20px 16px}.get-card{max-width:440px;grid-template-columns:1fr;gap:0;padding:28px 22px;border-radius:22px}.get-logo{width:185px;margin-bottom:24px}.get-photo{display:none}.get-intro{font-size:16px;margin-bottom:20px}.get-stores{gap:10px;margin-bottom:12px}.get-store{min-width:0;flex:1}.get-store img{width:100%;max-width:144px;height:42px}.get-note{margin-top:12px}h1{font-size:36px}}
@media(max-width:360px){.get-card{padding:24px 16px}.get-logo{width:170px;margin-bottom:20px}h1{font-size:32px}.get-eyebrow{font-size:12px}.get-intro{font-size:15px}.get-stores{gap:8px}}
@media(max-height:600px) and (min-width:701px){body{padding:16px}.get-card{padding:24px;gap:24px}.get-logo{width:160px;margin-bottom:16px}h1{font-size:34px}.get-intro{font-size:16px;margin-bottom:16px}.get-photo{height:280px}}
</style>
</head>
<body>
<main class="get-card" data-smart-get aria-labelledby="get-heading">
<div>
<img class="get-logo" src="/brand/mysentry-logo-tagline-display.192c2c528e82.webp" alt="MySentry. Live Safe. Stay Healthy." width="704" height="406" decoding="async" fetchpriority="high">
<p class="get-eyebrow">Your health. Your people.</p>
<h1 id="get-heading">Health first.<br><span>Your people connected.</span></h1>
<p class="get-intro">Keep supported critical health readings, personal safety alerts and trusted contacts in one MySentry service. Choose your phone's store to get started.</p>
<div class="get-stores" aria-label="Install MySentry">
<a id="get-app-store" class="get-store" href="${GET_STORES.ios}" aria-label="Download MySentry on the App Store"><img src="/assets/app-store-badge.webp" alt="Download on the App Store" width="144" height="43" decoding="async"></a>
<a id="get-google-play" class="get-store" href="${GET_STORES.android}" aria-label="Get MySentry on Google Play"><img src="/assets/google-play-badge.webp" alt="Get it on Google Play" width="144" height="43" decoding="async"></a>
</div>
<p>7-day free trial. No credit card needed. Cancel anytime.</p>
<a class="get-pricing" href="https://mysentry.ai/pricing">View plans and pricing</a>
<noscript><p class="get-note">Choose a store above to install MySentry.</p></noscript>
</div>
<img class="get-photo" src="/homepage-v14.20261203/family-relaxing-together-at-home.webp" alt="Family spending time together at home" width="720" height="358" decoding="async">
</main>
<script>${buildSmartGetScript()}</script>
</body>
</html>`;

export function registerSmartGetRoutes(app: Express): void {
  app.get("/get", (_req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Robots-Tag", "noindex, follow");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.type("html").send(SMART_GET_HTML);
  });
}
