import { FREE_TRIAL_SIGNUP_URL } from "../../../../shared/plan-signup";
import SEOPageTemplate from "@/components/SEOPageTemplate";

export default function FamilyConnectivity() {
  return (
    <SEOPageTemplate
      seoTitle="Family Safety Alerts and Trusted Contacts | MySentry"
      seoDescription="Learn how MySentry supports consent-based family safety alerts, up to 5 trusted contacts, and permission-controlled context sharing."
      canonical="https://mysentry.ai/features/family-connectivity"
      label="Feature"
      h1="Family Safety Without Continuous Surveillance"
      h1Sub="Prepare trusted contacts and share only the alert context you permit."
      heroDescription="MySentry helps parents, partners, and families supporting an independent loved one prepare for safety alerts with up to 5 trusted contacts. Contacts may receive only the alert context allowed by features, settings, and permissions. Family members do not receive continuous access to private wellness data."
      problem="Families need an agreed plan for a safety concern: who should be notified, what context they may receive, and how they will coordinate without hidden tracking or unrestricted access to private information."
      empathy="Staying connected should support independence and privacy, not replace them."
      steps={[
        { title: "Choose Trusted Contacts", description: "Invite up to 5 trusted contacts, confirm their information, and agree on each person's role in the alert plan." },
        { title: "Set Alert Permissions", description: "Choose which supported alerts and permitted context each contact may receive, so the plan matches the person's privacy preferences." },
        { title: "Use the Configured Workflow", description: "When a supported alert begins, MySentry may notify contacts with the permitted context available at that time." },
      ]}
      primaryCta={{ text: "Start Your 7-Day Free Trial", href: FREE_TRIAL_SIGNUP_URL }}
      secondaryCta={{ text: "Review Family Plans", href: "/pricing" }}
      directAnswer="MySentry Family Connectivity is an alert-based family safety feature for people who want a shared plan without continuous family surveillance. Users prepare up to 5 trusted contacts and control which alerts and permitted context each contact may receive. Contacts do not receive unrestricted access to private wellness data."
      howItWorks={[
        "Invite up to 5 trusted contacts and confirm their information.",
        "Review notification and context-sharing settings for each contact.",
        "When an alert begins, MySentry attempts to deliver the configured notification and available permitted context.",
        "Contacts may call, check in, or coordinate next steps using the information they receive.",
      ]}
      afterAlert={[
        "Configured contacts may receive the alert type and available permitted context.",
        "",
        "The configured alert workflow follows the user's settings and the applicable response process.",
        "",
      ]}
      bestFor={["Families supporting an independent loved one", "Parents preparing an alert plan for a family member who meets the service requirements", "Couples or relatives who want consent-based safety coordination"]}
      notIdealFor={["Tracking someone without their knowledge or consent", "Continuous access to another person's private wellness data", "Fleet, workforce, or covert location tracking"]}
      keyTakeaways={[
        "Configure up to 5 trusted contacts.",
        "Sharing is alert-based and permission-controlled.",
        "Contacts do not receive continuous access to private wellness data.",
      ]}
      faqs={[
        { question: "How many trusted contacts does MySentry support?", answer: "MySentry supports configuring up to 5 trusted contacts." },
        { question: "Do family members see my wellness data all the time?", answer: "No. MySentry does not describe continuous family access to private wellness data. Any sharing follows supported features, settings, permissions, and active workflows." },
        { question: "Does MySentry support secret tracking?", answer: "No. Family safety features should be used with the knowledge and consent of the people involved." },
        { question: "What happens if an alert cannot be delivered?", answer: "Use direct calls or local emergency services when needed." },
      ]}
      setupRequirements={{
        devices: "A currently supported smartphone and MySentry app for the account using the feature.",
        permissions: "",
        connectivity: "",
        limitations: "MySentry is not a covert tracking service.",
      }}
      proofBlocks={[
        { claim: "Up to 5 trusted contacts", detail: "A focused contact network may be prepared inside the app before an alert occurs." },
        { claim: "Privacy-aware coordination", detail: "Supported alert context follows user settings and permissions instead of continuous access to private wellness information." },
      ]}
      relatedLinks={[
        { text: "Emergency Contacts", href: "/features/emergency-contacts" },
        { text: "Safety Checks", href: "/features/safety-check-in-app" },
        { text: "Family Safety", href: "/families" },
        { text: "Compare Plans", href: "/pricing" },
      ]}
      heroImage="/manus-storage/family-connectivity_e54f4d24.png"
      heroImageAlt="MySentry Family Connectivity screen for trusted-contact coordination"
      heroImagePresentation="app-screen"
    />
  );
}
