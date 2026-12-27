import { useLayoutEffect, useRef } from "react";
import { useLocation } from "wouter";
import {
  PUBLIC_HEADER_HTML,
  PUBLIC_BANNER_HTML,
} from "./public-shell/publicShellMarkup";
import { initializePublicNavigation } from "./public-shell/initializePublicNavigation";
import "./public-shell/publicShell.css";

// React must not replace these DOM nodes during a parent scroll-state update.
const headerMarkup = { __html: PUBLIC_HEADER_HTML + PUBLIC_BANNER_HTML };

export default function Navbar() {
  const root = useRef<HTMLDivElement>(null);
  const [location] = useLocation();
  useLayoutEffect(() => {
    const shell = root.current;
    if (!shell) return;
    const dispose = initializePublicNavigation(shell);
    const header = shell.querySelector<HTMLElement>(".site-header")!;
    const banner = shell.querySelector<HTMLElement>(".topbar")!;
    const measure = () => {
      const headerHeight = header.getBoundingClientRect().height;
      shell.style.setProperty(
        "--public-header-height",
        `${headerHeight}px`
      );
      // Existing heroes reserve the previous header height. Add only the new
      // logo's extra clearance, preserving the original page spacing below it.
      const previousHeaderHeight = window.matchMedia("(max-width: 740px)").matches
        ? 74
        : window.matchMedia("(max-width: 1279px)").matches ? 78 : 93;
      const logoHeightDelta = Math.max(0, headerHeight - previousHeaderHeight);
      shell.style.height = `${banner.getBoundingClientRect().height + logoHeightDelta}px`;
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(header);
    observer.observe(banner);
    return () => {
      observer.disconnect();
      dispose();
    };
  }, [location]);
  return (
    <div
      className="public-shell public-shell-header"
      ref={root}
      dangerouslySetInnerHTML={headerMarkup}
    />
  );
}
