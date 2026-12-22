import { Helmet } from "react-helmet-async";
import Layout from "@/components/Layout";
import SEO from "@/components/SEO";
import { FAMILY_GPS_FEATURE_HTML, FAMILY_GPS_FAQS } from "@shared/family-gps";
import "./family-gps-page.css";

const markup = { __html: FAMILY_GPS_FEATURE_HTML };
const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAMILY_GPS_FAQS.map(faq => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: { "@type": "Answer", text: faq.answer },
  })),
};

export default function FamilyGps() {
  return <Layout><SEO /><Helmet>
    <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover" />
    <meta name="theme-color" content="#004F7B" />
    <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
  </Helmet><div dangerouslySetInnerHTML={markup} /></Layout>;
}
