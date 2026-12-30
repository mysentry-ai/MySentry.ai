import { useLayoutEffect, useRef } from "react";
import { Helmet } from "react-helmet-async";
import Layout from "@/components/Layout";
import SEO from "@/components/SEO";
import { FAMILY_V4_HTML } from "@shared/family-v4";
import { APPROVED_CAPTURE_CSS, APPROVED_CAPTURE_JS, initializeApprovedCapture } from "@shared/website-20261230/capture";
import { initializeFamilyV4 } from "./family-v4.controller";
import "./family-v4.css";

const markup = { __html: FAMILY_V4_HTML };
export default function Families() {
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const element = root.current;
    if (!element) return;
    const cleanupCapture = initializeApprovedCapture(element);
    const cleanupPage = initializeFamilyV4(element);
    return () => {
      cleanupCapture();
      cleanupPage();
    };
  }, []);
  return <Layout><SEO /><Helmet>
    <title>MySentry Family Safety | Family GPS, Safety Check &amp; Emergency Support</title>
    <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover" />
    <meta name="theme-color" content="#004F7B" />
    <link rel="stylesheet" href={APPROVED_CAPTURE_CSS} />
    <script defer src={APPROVED_CAPTURE_JS} />
  </Helmet><div ref={root} className="family-v4" data-campaign-page="families" dangerouslySetInnerHTML={markup} /></Layout>;
}
