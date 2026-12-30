import { useId, useLayoutEffect, useMemo, useRef } from "react";
import { trackLeadEvent } from "@/lib/metaPixel";
import { initializeApprovedCapture, replaceFooterNewsletterHtml } from "@shared/website-20261230/capture";
import { PUBLIC_FOOTER_HTML } from "./public-shell/publicShellMarkup";
import "./public-shell/publicShell.css";

export default function Footer() {
  const generatedId = useId();
  const root = useRef<HTMLDivElement>(null);
  // Preserve the shared footer shell, entered email and status on ordinary rerenders.
  const footerMarkup = useMemo(() => ({ __html: replaceFooterNewsletterHtml(PUBLIC_FOOTER_HTML, `approved-footer-${generatedId}`) }), [generatedId]);
  useLayoutEffect(() => {
    const shell = root.current;
    if (!shell) return;
    const year = shell.querySelector<HTMLElement>("#year");
    if (year) year.textContent = String(new Date().getFullYear());
    const cleanupCapture = initializeApprovedCapture(shell);
    const trackContact = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.closest('a[href="/contact"]')) trackLeadEvent();
    };
    shell.addEventListener("click", trackContact);
    return () => {
      cleanupCapture();
      shell.removeEventListener("click", trackContact);
    };
  }, [footerMarkup]);
  return <div className="public-shell public-shell-footer" ref={root} dangerouslySetInnerHTML={footerMarkup} />;
}
