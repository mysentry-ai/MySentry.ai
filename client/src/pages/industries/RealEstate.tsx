import IndustrySafetyPage from "@/components/IndustrySafetyPage";

export default function RealEstate() {
  return (
    <IndustrySafetyPage
      industry="Real Estate"
      canonical="https://mysentry.ai/industries/real-estate"
      seoDescription="A supplemental safety service for real-estate teams planning configured alerts and Safety Checks for agents at listings, vacant properties, and between showings."
      audienceExamples={[
        "Independent agents meeting new clients at listings",
        "Leasing staff and property managers visiting vacant properties",
        "Brokerages documenting a consistent safety workflow for field teams",
      ]}
      risks="Real-estate professionals may meet new people alone, enter vacant properties, and travel between listings. Teams may plan agreed check-ins and an alert path for those moments, subject to supported devices, permissions, and connectivity."
      heroImage="/images/cdn/hero-real-estate-dAoBKmzF88UvcCt9qLwiSC.webp"
    />
  );
}
