import { useMemo } from "react";
import { Helmet } from "react-helmet-async";
import Layout from "./Layout";
import SEO from "./SEO";
import { renderApprovedPage, type ApprovedPage } from "@shared/website-20261230/template";

export default function ApprovedPublicPage({ page }: { page: ApprovedPage }) {
  const markup = useMemo(() => ({ __html: renderApprovedPage(page) }), [page]);
  return <Layout><SEO /><Helmet><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover" /><meta name="theme-color" content="#004F7B" /><link rel="stylesheet" href="/approved-page-polish.20261230.css" /></Helmet><div dangerouslySetInnerHTML={markup} /></Layout>;
}
