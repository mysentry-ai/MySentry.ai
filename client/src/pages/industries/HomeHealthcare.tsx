import IndustrySafetyPage from "@/components/IndustrySafetyPage";

export default function HomeHealthcare() {
  return (
    <IndustrySafetyPage
      industry="Home Healthcare"
      canonical="https://mysentry.ai/industries/home-healthcare"
      seoDescription="MySentry supports home healthcare teams in configuring Panic Alarms and Safety Checks for solo visits, sharing permitted alert context with agreed contacts, and planning the next step when a worker is out of sight."
      audienceExamples={[
        "Home health aides visiting clients in private homes",
        "Visiting nurses and therapy teams traveling between appointments",
        "Hospice and in-home care teams working without an on-site colleague",
      ]}
      risks="During solo home visits, nurses work out of sight of colleagues. Household conditions sometimes change during a visit. Some routes between appointments cross weak-signal areas. Before rollout, agree on worker consent, agency contacts, escalation responsibilities, and a separate backup procedure."
      heroImage="/images/cdn/hero-home-healthcare-FyAFPcaaseQ5VKXwe2ieTZ.webp"
    />
  );
}
