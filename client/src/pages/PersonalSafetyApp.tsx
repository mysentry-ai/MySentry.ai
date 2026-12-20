import AudienceSafetyPage from "@/components/AudienceSafetyPage";

export default function PersonalSafetyApp() {
  return (
    <AudienceSafetyPage
      seoTitle="Personal Safety App for Everyday Life | MySentry"
      seoDescription="See how MySentry brings Panic Alarms, Safety Checks, trusted contacts, supported device events, and wellness context into a practical personal-safety plan. Review setup requirements and limits."
      canonical="https://mysentry.ai/personal-safety-app"
      label="Personal Safety App"
      h1="One Personal Safety Workflow for Everyday Life"
      h1Sub="Set up alerts, check-ins, and trusted contacts for the moments you handle alone."
      problem="A solo walk, a drive home, an older parent living independently, or a late shift may leave family members unsure how to help when the person cannot stop to explain what is happening."
      directAnswer="MySentry brings user-activated Panic Alarms, scheduled Safety Checks, supported phone and wearable events, wellness context, and up to 5 trusted contacts into one configured workflow for personal safety and family awareness."
      bestFor={[
        "People who want a prepared alert plan for commuting, exercise, travel, or time alone",
        "Parents, adult children, and families planning how to look out for one another",
        "People who want personal safety alerts and supported wellness context in one app",
      ]}
      notIdealFor={[
        "Replacing a direct call to 911 or local emergency services",
        "Diagnosing, predicting, treating, or preventing a medical condition",
        "Use without a supported device, required permissions, or an available connection",
      ]}
    />
  );
}
