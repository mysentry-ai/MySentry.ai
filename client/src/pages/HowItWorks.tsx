import { useLayoutEffect, useRef } from "react";
import Layout from "@/components/Layout";
import SEO from "@/components/SEO";
import { HOW_IT_WORKS_V14_HTML } from "@shared/how-it-works-v14";
import { initializeHowItWorksV14 } from "./how-it-works-v14.controller";
import { initializeHowItWorksMobile } from "./how-it-works-mobile";
import "./how-it-works-v14.css";
import "./how-it-works-mobile.css";

// Stable, supplied markup: React must not replace nodes owned by the page-local controller.
const markup = { __html: HOW_IT_WORKS_V14_HTML };
export default function HowItWorks() {
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!root.current) return;
    const disposeMobile = initializeHowItWorksMobile(root.current);
    const disposePage = initializeHowItWorksV14(root.current);
    return () => {
      disposePage();
      disposeMobile();
    };
  }, []);
  return <Layout>
    <SEO title="How MySentry Works | MySentry" />
    <div ref={root} className="hiw-v14" dangerouslySetInnerHTML={markup} />
  </Layout>;
}
