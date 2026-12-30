import { useLayoutEffect, useRef } from "react";
import { Helmet } from "react-helmet-async";
import Layout from "@/components/Layout";
import SEO from "@/components/SEO";
import { SENIORS_V6_HTML } from "@shared/seniors-v6";
import { APPROVED_CAPTURE_CSS, APPROVED_CAPTURE_JS, initializeApprovedCapture } from "@shared/website-20261230/capture";
import { initializeSeniorsV6 } from "./seniors-v6.controller";
import "./seniors-v6.css";

const markup = { __html: SENIORS_V6_HTML };
export default function Seniors() {
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const element = root.current;
    if (!element) return;
    const cleanupCapture = initializeApprovedCapture(element);
    const cleanupPage = initializeSeniorsV6(element);
    return () => {
      cleanupCapture();
      cleanupPage();
    };
  }, []);
  return <Layout><SEO /><Helmet>
    <title>MySentry | Fall Detection &amp; Personal Safety for Independent Living</title>
    <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover" />
    <meta name="theme-color" content="#004F7B" />
    <link rel="stylesheet" href={APPROVED_CAPTURE_CSS} />
    <script defer src={APPROVED_CAPTURE_JS} />
  </Helmet><div ref={root} className="seniors-v6" data-campaign-page="seniors" dangerouslySetInnerHTML={markup} /></Layout>;
}
