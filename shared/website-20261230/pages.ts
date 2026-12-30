import partners from "./partners";
import monitoring from "./monitoring";
import health from "./health";
import panic from "./panic";
import fall from "./fall";
import crash from "./crash";
import females from "./females";
import ring from "./ring";
import features from "./features";
import pricing from "./pricing";
import guides from "./guides";
import { renderApprovedPage } from "./template";

export const APPROVED_PAGE_HTML: Record<string, string> = Object.fromEntries(
  [partners, monitoring, health, panic, fall, crash, females, ring, features, pricing, guides]
    .map(page => [page.path, renderApprovedPage(page)]),
);
