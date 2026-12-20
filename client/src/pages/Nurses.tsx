import { useLayoutEffect, useRef } from "react";
import { Helmet } from "react-helmet-async";
import Layout from "@/components/Layout";
import SEO from "@/components/SEO";
import { NURSES_V15_HTML } from "@shared/nurses-v15";
import { initializeNursesV15 } from "./nurses-v15.controller";
import "./nurses-v15.css";

const markup = { __html: NURSES_V15_HTML };
export default function Nurses() {
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (root.current) return initializeNursesV15(root.current);
  }, []);
  return <Layout>
    <SEO />
    <Helmet>
      <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover" />
    </Helmet>
    <div ref={root} className="nurses-v15" data-campaign-page="nurses" dangerouslySetInnerHTML={markup} />
  </Layout>;
}
