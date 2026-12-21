import AudienceSafetyPage from "@/components/AudienceSafetyPage";

export default function PersonalSafetyApp() {
  return (
    <AudienceSafetyPage
      seoTitle="Family Safety and Health Monitoring Service for Everyday Life | MySentry"
      seoDescription="See how the MySentry family safety and health monitoring service brings Panic Alarms, Safety Checks, trusted contacts, supported device events, wellness context, and 24/7 professional monitoring included with paid plans into a practical personal-safety plan. Review setup requirements and limits."
      canonical="https://mysentry.ai/personal-safety-app"
      label="Family Safety and Health Service"
      h1="One Family Safety and Health Service for Everyday Life"
      h1Sub="Set up alerts, check-ins, and trusted contacts for the moments you handle alone."
      problem="A solo walk, a drive home, an older parent living independently, or a late shift may leave family members unsure how to help when the person cannot stop to explain what is happening."
      directAnswer="MySentry is a family safety and health monitoring service connecting supported health readings, consent-based Family GPS, Panic Alarms, Safety Checks, supported phone and smartwatch events, compatible Ring alert video, up to 5 trusted contacts and 24/7 professional monitoring included in all paid plans. Available features depend on supported devices, subscriptions, setup, permissions and connectivity. It does not replace emergency services or medical advice."
      bestFor={[
        "People who want a prepared alert plan for commuting, exercise, travel, or time alone",
        "Parents, adult children, and families planning how to look out for one another",
        "People who want personal safety alerts and supported wellness context through one family safety and health service",
      ]}
      notIdealFor={[
        "Replacing a direct call to 911 or local emergency services",
        "Diagnosing, predicting, treating, or preventing a medical condition",
        "Use without a supported device, required permissions, or an available connection",
      ]}
    />
  );
}
