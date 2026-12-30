import { useLayoutEffect, useMemo, useRef } from "react";
import { Helmet } from "react-helmet-async";
import ApprovedPublicPage from "@/components/ApprovedPublicPage";
import Layout from "@/components/Layout";
import SEO from "@/components/SEO";
import { initializeApprovedCapture } from "@shared/website-20261230/capture";
import guidesPage, {
  GUIDE_CONTENT,
  GUIDE_PAGE_HTML,
} from "@shared/website-20261230/guides";

/** The hub shares its ApprovedPage data and renderer with the public HTML shell. */
export default function Guides() {
  return <ApprovedPublicPage page={guidesPage} />;
}

/** All six guide routes use the same full body as the server-rendered registry. */
export function GuidePage({ path }: { path: string }) {
  const content = GUIDE_CONTENT[path];
  const html = GUIDE_PAGE_HTML[path];
  const root = useRef<HTMLDivElement>(null);
  const markup = useMemo(() => ({ __html: html }), [html]);
  useLayoutEffect(() => {
    if (root.current) return initializeApprovedCapture(root.current);
  }, [markup]);
  if (!content || !html) {
    throw new Error(`Unknown approved guide path: ${path}`);
  }
  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: content.faqs.map(faq => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: faq.answer },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "HowTo",
      name: content.h1,
      description: content.directAnswer,
      step: content.steps.map((step, index) => ({
        "@type": "HowToStep",
        position: index + 1,
        name: step.title,
        text: step.description,
      })),
    },
  ];
  return (
    <Layout>
      <SEO
        title={content.seoTitle}
        description={content.seoDescription}
        canonical={content.canonical}
        schema={schema}
      />
      <Helmet>
        <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover" />
        <meta name="theme-color" content="#004F7B" />
        <link rel="stylesheet" href="/approved-page-polish.20261230.css" />
      </Helmet>
      <div ref={root} dangerouslySetInnerHTML={markup} />
    </Layout>
  );
}
