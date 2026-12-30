export const CAPTURE_COPY = {
  heading: "The Aging in Place Safety Checklist",
  line: "A room-by-room checklist to plan home safety, communication and emergency contacts together. We will email it to you, free.",
  button: "Send me the checklist",
  smallPrint: "One email with your checklist, then occasional safety tips. Unsubscribe anytime.",
  footerHeading: "Safety tips for the people you love.",
  footerLine: "One short email a week. No noise.",
  footerButton: "Keep me posted",
  noticeHeading: "Save-only signup",
  notice: "Email sending is not active. This form saves your email address only. No email will be sent when you submit.",
  planned: "Planned email offering:",
  success: "Your email address has been saved. No email has been sent.",
  saveError: "We could not save your email address. Please try again later. No email has been sent.",
  unconfirmedError: "We could not confirm that your email address was saved. Please try again. No email has been sent.",
  noScript: "Saving your email address requires JavaScript. No email has been sent.",
} as const;

export const APPROVED_CAPTURE_CSS = "/approved-capture.20261230.css";
export const APPROVED_CAPTURE_JS = "/approved-capture.20261230.js";
export const APPROVED_CAPTURE_STYLESHEET = `<link rel="stylesheet" href="${APPROVED_CAPTURE_CSS}">`;
export const APPROVED_CAPTURE_SCRIPT = `<script defer src="${APPROVED_CAPTURE_JS}"></script>`;

function escapeCaptureHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function captureFormHtml(id: string, source: string, kind: "checklist" | "footer"): string {
  const key = escapeCaptureHtml(id);
  const button = kind === "footer" ? CAPTURE_COPY.footerButton : CAPTURE_COPY.button;
  return `<form id="${key}-form" data-approved-capture="${kind}" data-capture-source="${escapeCaptureHtml(source.slice(0, 100))}" action="/api/trpc/newsletter.subscribe" method="post" aria-describedby="${key}-notice ${key}-status"><label for="${key}-email">Email address</label><div class="approved-capture-fields"><input id="${key}-email" name="email" type="email" autocomplete="email" inputmode="email" placeholder="you@example.com" maxlength="320" required aria-describedby="${key}-notice"><button type="submit" data-capture-uninitialized disabled>${button}</button></div>${kind === "checklist" ? `<p class="approved-capture-small-print">${CAPTURE_COPY.smallPrint}</p>` : ""}<p class="approved-capture-privacy"><a href="/privacy">Privacy Policy</a></p><p id="${key}-status" class="approved-capture-status" data-capture-status role="status" aria-live="polite" aria-atomic="true"></p><noscript><p>${CAPTURE_COPY.noScript}</p></noscript></form>`;
}

function noticeHtml(id: string): string {
  return `<p id="${escapeCaptureHtml(id)}-notice" class="approved-capture-notice"><strong>${CAPTURE_COPY.noticeHeading}</strong><span>${CAPTURE_COPY.notice}</span></p>`;
}

/** Exact approved copy; the planned offering is explicitly subordinate to save-only mode. */
export function agingChecklistCaptureHtml(id: string, source: string, relatedTitle?: string): string {
  if (!id.trim()) throw new Error("A unique capture id is required.");
  const key = escapeCaptureHtml(id);
  return `<section id="${key}" class="approved-capture approved-capture-checklist" aria-labelledby="${key}-heading"><div class="approved-capture-inner"><h2 id="${key}-heading">${CAPTURE_COPY.heading}</h2>${noticeHtml(id)}<p class="approved-capture-offering"><span class="approved-capture-planned">${CAPTURE_COPY.planned}</span> ${CAPTURE_COPY.line}</p>${relatedTitle ? `<p class="approved-capture-related">Related guide: ${escapeCaptureHtml(relatedTitle)}</p>` : ""}${captureFormHtml(id, source, "checklist")}</div></section>`;
}

export function footerNewsletterCaptureHtml(id = "approved-footer-capture", source = "footer"): string {
  if (!id.trim()) throw new Error("A unique capture id is required.");
  const key = escapeCaptureHtml(id);
  return `<div class="footer-column newsletter approved-capture approved-capture-footer" aria-labelledby="${key}-heading"><h3 id="${key}-heading">${CAPTURE_COPY.footerHeading}</h3>${noticeHtml(id)}<p class="approved-capture-offering"><span class="approved-capture-planned">${CAPTURE_COPY.planned}</span> ${CAPTURE_COPY.footerLine}</p>${captureFormHtml(id, source, "footer")}</div>`;
}

/** Replace only the newsletter column, including when the generator already uses new markup. */
export function replaceFooterNewsletterHtml(html: string, id: string): string {
  const opening = /<div\b[^>]*\bclass="[^"]*\bnewsletter\b[^"]*"[^>]*>/.exec(html);
  if (!opening) return html;
  const tags = /<div\b[^>]*>|<\/div\s*>/g;
  tags.lastIndex = opening.index;
  let depth = 0;
  let tag: RegExpExecArray | null;
  while ((tag = tags.exec(html))) {
    depth += /^<\/div/.test(tag[0]) ? -1 : 1;
    if (depth === 0) return html.slice(0, opening.index) + footerNewsletterCaptureHtml(id) + html.slice(tags.lastIndex);
  }
  return html;
}

export function enableApprovedCaptureForms(root: ParentNode): void {
  root.querySelectorAll<HTMLButtonElement>("form[data-approved-capture] button[data-capture-uninitialized]").forEach(button => {
    button.disabled = false;
    button.removeAttribute("data-capture-uninitialized");
  });
}

const pendingCaptureForms = new WeakSet<HTMLFormElement>();

/** Native event handler; static delegation ignores an event already handled by React's listener. */
export async function handleApprovedCaptureSubmit(event: Event): Promise<void> {
  const form = event.target;
  if (event.defaultPrevented || !(form instanceof HTMLFormElement) || !form.matches("form[data-approved-capture]")) return;
  event.preventDefault();
  if (pendingCaptureForms.has(form) || !form.reportValidity()) return;
  const email = form.querySelector<HTMLInputElement>('input[name="email"]');
  const button = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  const status = form.querySelector<HTMLElement>("[data-capture-status]");
  if (!email || !button || !status) return;
  const originalLabel = button.textContent;
  const originalDisabled = button.disabled;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  pendingCaptureForms.add(form);
  button.disabled = true;
  button.textContent = "Saving...";
  form.setAttribute("aria-busy", "true");
  status.textContent = "";
  status.removeAttribute("data-capture-result");
  try {
    const response = await fetch("/api/trpc/newsletter.subscribe", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ json: { email: email.value.trim(), source: (form.dataset.captureSource || "website").slice(0, 100) } }),
      signal: controller.signal,
    });
    const payload = await response.json();
    if (!response.ok || payload.error) {
      const apiError = payload.error?.json ?? payload.error;
      status.textContent = apiError?.message === CAPTURE_COPY.saveError ? CAPTURE_COPY.saveError : CAPTURE_COPY.unconfirmedError;
      status.dataset.captureResult = "error";
      return;
    }
    const result = payload.result?.data?.json ?? payload.result?.data;
    if (result?.success !== true || result?.saved !== true || result?.mode !== "save-only" || result?.emailSent !== false) throw new Error("Unconfirmed capture result");
    status.textContent = CAPTURE_COPY.success;
    status.dataset.captureResult = "saved";
    email.value = "";
  } catch {
    status.textContent = CAPTURE_COPY.unconfirmedError;
    status.dataset.captureResult = "error";
  } finally {
    clearTimeout(timeout);
    pendingCaptureForms.delete(form);
    button.disabled = originalDisabled;
    button.textContent = originalLabel;
    form.removeAttribute("aria-busy");
  }
}

/** Client-only initialization; no network calls occur until the visitor submits. */
export function initializeApprovedCapture(root: HTMLElement): () => void {
  if (!document.querySelector(`link[href="${APPROVED_CAPTURE_CSS}"]`)) {
    const stylesheet = document.createElement("link");
    stylesheet.rel = "stylesheet";
    stylesheet.href = APPROVED_CAPTURE_CSS;
    document.head.appendChild(stylesheet);
  }
  enableApprovedCaptureForms(root);
  root.addEventListener("submit", handleApprovedCaptureSubmit);
  return () => root.removeEventListener("submit", handleApprovedCaptureSubmit);
}
