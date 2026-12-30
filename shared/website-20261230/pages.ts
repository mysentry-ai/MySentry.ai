import partners from "./partners";
import monitoring from "./monitoring";
import { renderApprovedPage } from "./template";
export const APPROVED_PAGE_HTML: Record<string, string> = Object.fromEntries([partners, monitoring].map(page => [page.path, renderApprovedPage(page)]));
