import {
  Activity,
  BellRing,
  CheckCircle2,
  ExternalLink,
  HeartPulse,
  MapPin,
  Mic2,
  Radio,
  ShieldCheck,
  Smartphone,
  Users,
  Video,
} from "lucide-react";
import { Link } from "wouter";
import Layout from "@/components/Layout";
import SEO from "@/components/SEO";

type WearableKind = "apple" | "samsung";

type ComparisonConfig = {
  deviceName: string;
  shortName: string;
  canonical: string;
  title: string;
  description: string;
  label: string;
  heroQuestion: string;
  heroAnswer: string;
  nativeSummary: string;
  nativeFacts: string[];
  nativeLimits: string[];
  mySentryDetail: string;
  mySentryFacts: string[];
  flowStart: string;
  nativeSourceLabel: string;
  nativeSourceHref: string;
  setupSourceLabel: string;
  setupSourceHref: string;
  comparisonRows: Array<{ topic: string; watch: string; mysentry: string }>;
  faqs: Array<{ question: string; answer: string }>;
};

const appleConfig: ComparisonConfig = {
  deviceName: "Apple Watch",
  shortName: "Apple Watch",
  canonical: "https://mysentry.ai/compare/apple-watch-fall-detection-vs-mysentry",
  title: "Apple Watch Fall Detection vs MySentry",
  description:
    "Compare Apple Watch native safety features with MySentry family alerts, configured ways to ask for help, wellness context, and permitted incident details.",
  label: "Apple Watch plus MySentry",
  heroQuestion: "Your Apple Watch detects some falls. Who helps coordinate what happens next?",
  heroAnswer:
    "Keep Apple's native safety features on. MySentry connects supported watch events, configured ways to ask for help, your people, and permitted context in one safety workflow.",
  nativeSummary:
    "Apple Watch already provides useful safety tools. Apple documents Fall Detection alerts after detected hard falls, emergency-service calls, and notifications to Medical ID emergency contacts after its immobility sequence when calling requirements are met. The wearer also has Emergency SOS through the side button.",
  nativeFacts: [
    "Apple documents detection of some hard falls and emergency calls after its no-response sequence. Automatic fall calling requires Wrist Detection and the documented settings and connection.",
    "Emergency SOS calls local emergency services and notifies Medical ID emergency contacts with location when Apple's calling and connection requirements are met.",
    "Apple's native Fall Detection is for adults 18 or older. Its compatible models do not establish MySentry feature compatibility.",
  ],
  nativeLimits: [
    "Apple states that Apple Watch cannot detect all falls and that some high-impact activity may be detected as a fall.",
    "Automatic emergency calling requires the documented watch settings and an available supported satellite, cellular, or Wi-Fi Calling connection.",
    "A non-cellular Apple Watch may need its paired iPhone nearby for emergency calling.",
  ],
  mySentryDetail:
    "On a supported Apple Watch and iPhone setup, MySentry receives supported Apple fall outcomes and starts its configured Panic Alarm workflow. The service analyzes supported wellness readings against a personal baseline, gives the wearer several ways to ask for help, and connects the event to family and permitted incident context.",
  mySentryFacts: [
    "A configured voice command triggers the MySentry Panic Alarm on supported devices when assistant settings, permissions, device state, and connectivity support voice activation, even when the wearer cannot reach the phone or watch.",
    "MySentry analyzes supported wellness readings against a personal baseline. A concern may continue a configured alert workflow when confirmation conditions are met.",
    "During an active online Panic Alarm, MySentry shares live location, phone battery level, and permitted phone audio or video when enabled on the supported setup.",
    "Configured family members and responders receive MySentry alerts on supported iOS or Android phones with the required permissions and connectivity.",
    "When professional monitoring is active, the 24/7 team reviews permitted alert context. Any escalation to emergency services, including 911, follows verification and the applicable response process.",
  ],
  flowStart: "MySentry receives a supported Apple fall outcome on a configured watch and phone setup, or the user starts MySentry by watch, phone, shake, supported button action, or configured voice command.",
  nativeSourceLabel: "Apple Support: Use Fall Detection with Apple Watch",
  nativeSourceHref: "https://support.apple.com/en-us/108896",
  setupSourceLabel: "Apple Support: Use Emergency SOS on your Apple Watch",
  setupSourceHref: "https://support.apple.com/en-us/108374",
  comparisonRows: [
    {
      topic: "Fall signal",
      watch: "Apple provides the native Fall Detection engine and its documented emergency sequence.",
      mysentry: "With a supported Apple Watch and iPhone setup, MySentry receives supported Apple fall outcomes and connects them to the configured Panic Alarm workflow.",
    },
    {
      topic: "Ways to ask for help",
      watch: "The wearer uses Apple's fall alert or starts Emergency SOS from the watch under Apple's documented settings and connection requirements.",
      mysentry: "The wearer starts MySentry through supported watch and phone controls, phone shake, supported button actions, or a configured voice command, with the required device settings, permissions, and connectivity.",
    },
    {
      topic: "Wellness signals",
      watch: "Apple Health records supported watch health information for permitted apps and services.",
      mysentry: "MySentry analyzes supported wellness readings against a personal baseline. A concern may continue a configured alert workflow when confirmation conditions are met. This is informational wellness context, not diagnosis.",
    },
    {
      topic: "Family network",
      watch: "Apple notifies Medical ID emergency contacts after an emergency call when its documented requirements are met.",
      mysentry: "Add iOS and Android family members on supported phones to one MySentry safety workflow. Configured responders receive alerts and authorized context when permissions and connectivity support it.",
    },
    {
      topic: "Incident context",
      watch: "Apple shares location with emergency services and emergency contacts during native emergency flows under its documented setup and connection requirements.",
      mysentry: "During an active online Panic Alarm, MySentry shares live location, phone battery level, and permitted phone audio or video when enabled on the supported setup.",
    },
    {
      topic: "Professional response",
      watch: "Apple's native features call emergency services directly under Apple's documented conditions.",
      mysentry: "When professional monitoring is active, the 24/7 team reviews permitted context from online Panic Alarms. Any emergency-service escalation follows verification and the applicable response process. Delivery and response are not guaranteed.",
    },
  ],
  faqs: [
    {
      question: "Why add MySentry if Apple Watch already has Fall Detection and Emergency SOS?",
      answer:
        "Apple Watch provides the fall signal and native emergency actions. MySentry connects supported events, configured voice panic, supported wellness analysis, mixed-device family alerts, and permitted live context in one service. When professional monitoring is active, the 24/7 team reviews permitted alert context; any emergency-service escalation follows verification and the applicable response process.",
    },
    {
      question: "How do I trigger MySentry if I cannot reach my phone or watch?",
      answer:
        "Use a configured voice command to trigger the MySentry Panic Alarm on a supported setup when your hands are occupied or a device is out of reach. Voice activation depends on the supported assistant, device state, permissions, connectivity, and setup.",
    },
    {
      question: "Does MySentry support Android family members when the wearer uses an iPhone and Apple Watch?",
      answer:
        "Yes. Add family members and responders using supported iOS or Android phones. With a supported Apple Watch and iPhone setup, the wearer's configured family members receive MySentry alerts and authorized context when permissions and connectivity support it.",
    },
    {
      question: "Does MySentry professional monitoring contact 911?",
      answer:
        "Online Panic Alarms may reach MySentry's 24/7 professional monitoring team through the configured workflow. Any escalation to emergency services, including 911, follows verification and the applicable response process. Contact and response depend on the event, context received, account setup, connectivity, region, and service availability. Dispatch and arrival are not guaranteed.",
    },
    {
      question: "Does Apple Watch detect every fall?",
      answer:
        "No. Apple says some falls go undetected and high-impact activity sometimes triggers a false alert. Follow Apple's cancellation instructions for native alerts. Check permissions, battery, and connections, and keep a backup way to call local emergency services. MySentry cancellation steps depend on the supported workflow.",
    },
  ],
};

const samsungConfig: ComparisonConfig = {
  deviceName: "Samsung Galaxy Watch",
  shortName: "Samsung Galaxy Watch",
  canonical: "https://mysentry.ai/compare/samsung-galaxy-watch-vs-mysentry",
  title: "Samsung Galaxy Watch vs MySentry",
  description:
    "See how MySentry works with Samsung Galaxy Watch for additional ways to ask for help, informational wellness context, family alerts, permitted live context, and professional review.",
  label: "Samsung Galaxy Watch plus MySentry",
  heroQuestion: "Your Galaxy Watch has SOS. Who keeps the whole safety plan connected?",
  heroAnswer:
    "Keep Samsung's native safety features on. MySentry adds configured ways to ask for help, informational wellness context, family alerts, and permitted incident context around supported watch events.",
  nativeSummary:
    "Samsung Galaxy Watch already provides useful safety tools. Samsung documents hard-fall detection, SOS messages, assigned emergency contacts, location sharing, and configured emergency calls on supported models. Settings vary by watch, phone, provider, software, and location.",
  nativeFacts: [
    "Samsung documents notifications to assigned emergency contacts after a detected hard fall on supported Galaxy Watch models with fall detection and contacts configured.",
    "Samsung documents Emergency SOS, emergency calls, medical information, and location sharing settings, with options depending on the watch, phone, provider, software, and location.",
    "Start SOS through supported watch controls with Samsung's documented setup and connection in place. Enable hard-fall detection in Galaxy Wearable with the watch connected, and select contacts and calling options.",
  ],
  nativeLimits: [
    "Samsung says high-impact activities sometimes register as a fall.",
    "Fall detection must be enabled and requires a supported watch, current software, emergency contacts, and the documented connection or service setup.",
    "Samsung states that the device, Samsung Health, and related software are not intended to diagnose, cure, mitigate, treat, or prevent disease or other conditions.",
  ],
  mySentryDetail:
    "On a supported Samsung Galaxy Watch and Android setup, MySentry uses supported Samsung Health APIs and wearable signals in configured fall and wellness workflows. It gives the wearer additional ways to ask for help, sends alerts to configured family members and responders, and shares permitted incident context during an active online Panic Alarm when enabled on the supported setup. The 24/7 team reviews permitted alert context under the applicable service setup.",
  mySentryFacts: [
    "A configured voice command triggers the MySentry Panic Alarm on supported devices when assistant settings, permissions, device state, and connectivity support voice activation, even when the wearer cannot reach the phone or watch.",
    "MySentry analyzes supported wellness readings against a personal baseline. A concern may continue a configured alert workflow when confirmation conditions are met.",
    "During an active online Panic Alarm, MySentry shares live location, phone battery level, and permitted phone audio or video when enabled on the supported setup.",
    "Configured family members and responders receive MySentry alerts on supported iOS or Android phones with the required permissions and connectivity.",
    "When professional monitoring is active, the 24/7 team reviews permitted alert context. Any escalation to emergency services, including 911, follows verification and the applicable response process.",
  ],
  flowStart: "A supported Samsung fall event meets configured post-impact checks, a wellness event meets confirmation conditions, or the user starts MySentry by watch, phone, shake, supported button action, or configured voice command.",
  nativeSourceLabel: "Samsung Support: Use the Detect fall feature on your Samsung smart watch",
  nativeSourceHref: "https://www.samsung.com/us/support/answer/ANS10003423/",
  setupSourceLabel: "Samsung Support: Use your Samsung smart watch in an emergency situation",
  setupSourceHref: "https://www.samsung.com/us/support/answer/ANS10002904/",
  comparisonRows: [
    {
      topic: "Fall signal",
      watch: "Samsung provides native hard-fall settings on supported watch models.",
      mysentry: "On supported Samsung configurations, MySentry uses watch motion signals and connects an event to its configured Panic Alarm workflow when post-impact checks are met.",
    },
    {
      topic: "Ways to ask for help",
      watch: "The wearer starts Samsung's configured SOS request from supported watch controls with the documented connection in place.",
      mysentry: "The wearer starts MySentry through supported watch and phone controls, phone shake, supported button actions, or a configured voice command, with the required device settings, permissions, and connectivity.",
    },
    {
      topic: "Wellness signals",
      watch: "Samsung Health and supported watch sensors collect available wellness readings.",
      mysentry: "MySentry analyzes supported wellness readings against a personal baseline. A concern may continue a configured alert workflow when confirmation conditions are met. This is informational wellness context, not diagnosis.",
    },
    {
      topic: "Family network",
      watch: "Samsung notifies assigned emergency contacts through configured native SOS and fall settings on supported watch and phone setups.",
      mysentry: "Add iOS and Android family members on supported phones to one MySentry safety workflow. Configured responders receive alerts and authorized context when permissions and connectivity support it.",
    },
    {
      topic: "Incident context",
      watch: "Samsung sends location and configured SOS information to assigned contacts on supported setups with the documented connection in place.",
      mysentry: "During an active online Panic Alarm, MySentry shares live location, phone battery level, and permitted phone audio or video when enabled on the supported setup.",
    },
    {
      topic: "Professional response",
      watch: "Samsung's native settings place a configured emergency call or contact assigned people under the model's documented setup and connection requirements.",
      mysentry: "The 24/7 team reviews permitted context from online Panic Alarms under the applicable service setup. Any emergency-service escalation follows verification and the applicable response process. Delivery and response are not guaranteed.",
    },
  ],
  faqs: [
    {
      question: "Why add MySentry if Galaxy Watch already has fall detection and SOS?",
      answer:
        "Galaxy Watch provides native fall and SOS tools. MySentry adds configured voice panic, supported wellness analysis, mixed-device family alerts, and permitted live context to the same safety workflow. The 24/7 team reviews permitted alert context under the applicable service setup; any emergency-service escalation follows verification and the applicable response process.",
    },
    {
      question: "How do I trigger MySentry if I cannot reach my phone or watch?",
      answer:
        "Use a configured voice command to trigger the MySentry Panic Alarm on a supported setup when your hands are occupied or a device is out of reach. Voice activation depends on the supported assistant, device state, permissions, connectivity, and setup.",
    },
    {
      question: "Does MySentry support iPhone family members when the wearer uses Android and Galaxy Watch?",
      answer:
        "Yes. Add family members and responders using supported iOS or Android phones. With a supported Samsung Galaxy Watch and Android phone setup, the wearer's configured family members receive MySentry alerts and authorized context when permissions and connectivity support it.",
    },
    {
      question: "Does MySentry professional monitoring contact 911?",
      answer:
        "Online Panic Alarms may be reviewed by MySentry's 24/7 team under the applicable service setup. Any escalation to emergency services, including 911, follows verification and the applicable response process. Contact and response depend on the event, context received, account setup, connectivity, region, and service availability. Dispatch and arrival are not guaranteed.",
    },
    {
      question: "Does Samsung Galaxy Watch detect every fall?",
      answer:
        "No system detects every fall. Samsung notes that high-impact activity sometimes triggers a false alert. Follow Samsung's model-specific cancellation instructions for native SOS. Check permissions, battery, and connections, and keep a backup way to call local emergency services. MySentry cancellation steps depend on the supported workflow.",
    },
  ],
};

const responseSteps = [
  { icon: BellRing, title: "A signal starts the workflow", detail: "" },
  { icon: ShieldCheck, title: "MySentry opens the Panic Alarm workflow", detail: "Choose to confirm safety or ask for help through the supported controls, or let the configured no-response workflow continue." },
  { icon: MapPin, title: "The event carries useful context", detail: "During an online Panic Alarm on a supported setup, MySentry shares live location, phone battery level, and permitted phone audio or video when enabled." },
  { icon: Users, title: "Who receives configured alerts", detail: "Configured contacts receive alerts with the required permissions and connectivity. The 24/7 team reviews permitted context received through the active professional monitoring workflow." },
  { icon: Radio, title: "Emergency escalation follows verification", detail: "Any escalation to emergency services, including 911, follows verification and the applicable response process. Dispatch and arrival are not guaranteed." },
];

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="mt-5 space-y-3">
      {items.map(item => (
        <li key={item} className="flex gap-3 text-[#1f2937]">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#0b6848]" aria-hidden="true" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export default function WearableSafetyComparison({ kind }: { kind: WearableKind }) {
  const config = kind === "apple" ? appleConfig : samsungConfig;
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: config.faqs.map(faq => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };

  return (
    <Layout>
      <SEO title={config.title} description={config.description} canonical={config.canonical} schema={faqSchema} />
      <main className="bg-[#f8fbfa] pb-24 pt-32 text-[#0f172a]">
        <section className="container max-w-6xl">
          <div className="overflow-hidden rounded-[2rem] border border-[#0b6848]/15 bg-white shadow-sm">
            <div className="grid gap-10 px-7 py-10 md:px-12 md:py-14 lg:grid-cols-[1.3fr_0.7fr] lg:items-end">
              <div>
                <p className="text-sm font-bold uppercase tracking-[0.16em] text-[#007bc2]">{config.label}</p>
                <h1 className="mt-4 max-w-4xl text-4xl font-bold leading-[1.08] text-[#0b2f4f] md:text-6xl">{config.heroQuestion}</h1>
                <p className="mt-6 max-w-3xl text-lg leading-relaxed text-[#334155]">{config.heroAnswer}</p>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <a href="#comparison" className="inline-flex items-center justify-center rounded-xl bg-[#0b6848] px-6 py-3 font-bold text-white transition-colors hover:bg-[#084f38] focus:outline-none focus:ring-2 focus:ring-[#007bc2] focus:ring-offset-2">
                    See what MySentry adds
                  </a>
                  <Link href="/pricing#pricing-plans" className="inline-flex items-center justify-center rounded-xl border-2 border-[#007bc2] bg-white px-6 py-3 font-bold text-[#005f91] transition-colors hover:bg-[#e8f5fb] focus:outline-none focus:ring-2 focus:ring-[#007bc2] focus:ring-offset-2">
                    Review plans and eligibility
                  </Link>
                </div>
              </div>
              <aside className="rounded-3xl border border-[#007bc2]/20 bg-[#e8f5fb] p-6">
                <ShieldCheck className="h-8 w-8 text-[#007bc2]" aria-hidden="true" />
                <h2 className="mt-4 text-xl font-bold text-[#0b2f4f]">Keep the watch. Give your people a clearer next step.</h2>
                <p className="mt-3 text-sm leading-relaxed text-[#334155]">{config.shortName} provides wrist-based safety features. MySentry adds configured ways to ask for help, connects your chosen responders, and shares permitted phone context during an active online Panic Alarm when the supported setup allows it.</p>
              </aside>
            </div>
          </div>
        </section>

        <section className="container mt-12 max-w-6xl">
          <div className="grid gap-6 lg:grid-cols-2">
            <article className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm md:p-8">
              <p className="text-sm font-bold uppercase tracking-[0.14em] text-[#007bc2]">Start with the watch</p>
              <h2 className="mt-3 text-3xl font-bold text-[#0b2f4f]">What {config.shortName} already does</h2>
              <p className="mt-5 leading-relaxed text-[#334155]">{config.nativeSummary}</p>
              <BulletList items={config.nativeFacts} />
              <a href={config.nativeSourceHref} target="_blank" rel="noreferrer" className="mt-6 inline-flex items-center gap-2 font-bold text-[#005f91] underline decoration-2 underline-offset-4 hover:text-[#0b6848]">
                {config.nativeSourceLabel} <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </article>

            <article className="rounded-3xl border border-[#0b6848]/20 bg-[#edf8f1] p-7 md:p-8">
              <p className="text-sm font-bold uppercase tracking-[0.14em] text-[#0b6848]">Connect the wider safety plan</p>
              <h2 className="mt-3 text-3xl font-bold text-[#0b2f4f]">What MySentry adds</h2>
              <p className="mt-5 leading-relaxed text-[#1f2937]">{config.mySentryDetail}</p>
              <BulletList items={config.mySentryFacts} />
              <Link href={`/integrations/${kind === "apple" ? "apple-watch" : "samsung-galaxy-watch"}`} className="mt-6 inline-flex items-center gap-2 font-bold text-[#0b6848] underline decoration-2 underline-offset-4 hover:text-[#005f91]">
                Review MySentry {config.shortName} setup <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </Link>
            </article>
          </div>
        </section>

        <section className="container mt-12 max-w-6xl">
          <div className="rounded-3xl bg-[#0b2f4f] p-7 text-white md:p-10">
            <p className="text-sm font-bold uppercase tracking-[0.14em] text-[#b7edff]">What happens after a signal or request for help</p>
            <h2 className="mt-3 max-w-3xl text-3xl font-bold text-white">Supported signals follow your configured workflow.</h2>
            <div className="mt-8 grid gap-4 lg:grid-cols-5">
              {responseSteps.map((step, index) => {
                const Icon = step.icon;
                const detail = index === 0 ? config.flowStart : step.detail;
                return (
                  <article key={step.title} className="rounded-2xl border border-white/15 bg-white/10 p-5">
                    <div className="flex items-center justify-between gap-3">
                      <Icon className="h-6 w-6 text-[#b7edff]" aria-hidden="true" />
                      <span className="text-sm font-bold text-[#b7edff]">0{index + 1}</span>
                    </div>
                    <h3 className="mt-4 text-lg font-bold text-white">{step.title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#e5edf5]">{detail}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section id="comparison" className="container mt-12 max-w-6xl scroll-mt-28">
          <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm md:p-10">
            <p className="text-sm font-bold uppercase tracking-[0.14em] text-[#007bc2]">Side-by-side guide</p>
            <h2 className="mt-3 text-3xl font-bold text-[#0b2f4f]">Why use MySentry with {config.shortName}?</h2>
            <p className="mt-4 max-w-3xl leading-relaxed text-[#334155]">MySentry brings supported watch events and wellness analysis, your chosen responders, and permitted phone context into one workflow. Prepare who should receive an alert and what information they may review during an active online Panic Alarm.</p>
            <div className="mt-7 overflow-x-auto rounded-2xl border border-slate-200">
              <table className="min-w-[760px] w-full border-collapse text-left">
                <thead className="bg-[#0b2f4f] text-white">
                  <tr>
                    <th className="px-5 py-4 text-sm font-bold">Safety need</th>
                    <th className="px-5 py-4 text-sm font-bold">{config.shortName}</th>
                    <th className="px-5 py-4 text-sm font-bold">Connected with MySentry</th>
                  </tr>
                </thead>
                <tbody>
                  {config.comparisonRows.map((row, index) => (
                    <tr key={row.topic} className={index % 2 === 0 ? "bg-white" : "bg-[#f8fbfa]"}>
                      <th scope="row" className="border-t border-slate-200 px-5 py-5 align-top text-sm font-bold text-[#0b2f4f]">{row.topic}</th>
                      <td className="border-t border-slate-200 px-5 py-5 align-top text-sm leading-relaxed text-[#334155]">{row.watch}</td>
                      <td className="border-t border-slate-200 px-5 py-5 align-top text-sm leading-relaxed text-[#334155]">{row.mysentry}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="container mt-12 max-w-6xl">
          <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
            <article className="rounded-3xl bg-[#0b6848] p-7 text-white md:p-8">
              <Smartphone className="h-8 w-8 text-[#d9f5e4]" aria-hidden="true" />
              <p className="mt-5 text-sm font-bold uppercase tracking-[0.14em] text-[#d9f5e4]">One family, different devices</p>
              <h2 className="mt-3 text-3xl font-bold text-white">Family members use supported iOS and Android phones</h2>
              <p className="mt-5 leading-relaxed text-white">The wearer needs a supported Apple Watch and iPhone or Galaxy Watch and Android setup. Responders use supported iOS or Android phones. Confirm each person's device, permissions, and plan; mixed-device family use does not mean every watch-phone pairing works.</p>
            </article>
            <article className="rounded-3xl border border-slate-200 bg-white p-7 md:p-8">
              <p className="text-sm font-bold uppercase tracking-[0.14em] text-[#007bc2]">Another way to ask for help</p>
              <h2 className="mt-3 text-3xl font-bold text-[#0b2f4f]">Ask for help without waiting for a fall signal</h2>
              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                {[
                  { icon: Mic2, title: "Voice-enabled panic", text: "Use a configured voice command when the phone or watch is out of reach." },
                  { icon: HeartPulse, title: "Wellness analysis", text: "Supported readings provide informational context. A concern may continue an alert workflow when confirmation conditions are met; this is not diagnosis." },
                  { icon: Video, title: "Permitted live context", text: "Share live location and permitted phone audio or video during an active online Panic Alarm when enabled on the supported setup." },
                  { icon: Activity, title: "Professional monitoring", text: "When an alert reaches professional monitoring, the 24/7 team reviews permitted context. Any emergency escalation follows verification and the applicable response process." },
                ].map(({ icon: Icon, title, text }) => (
                  <div key={title} className="rounded-2xl bg-[#f1f7f4] p-5">
                    <Icon className="h-6 w-6 text-[#0b6848]" aria-hidden="true" />
                    <h3 className="mt-3 font-bold text-[#0b2f4f]">{title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#334155]">{text}</p>
                  </div>
                ))}
              </div>
            </article>
          </div>
        </section>

        <section className="container mt-12 max-w-6xl">
          <div className="rounded-3xl border border-[#d4e6dc] bg-white p-7 md:p-10">
            <div className="max-w-3xl">
              <p className="text-sm font-bold uppercase tracking-[0.14em] text-[#007bc2]">Set up the people and permissions before you need them</p>
              <h2 className="mt-3 text-3xl font-bold text-[#0b2f4f]">Four steps to make the setup usable</h2>
            </div>
            <ol className="mt-7 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
              {[
                ["1", "Turn on the watch's native safety features", `Follow ${config.shortName}'s current instructions for fall detection, SOS, emergency contacts, and calling options.`],
                ["2", "Set up MySentry on the supported devices", "Install MySentry on the supported phone and watch, then enable the features you want to use."],
                ["3", "Choose the people who should receive alerts", "Choose family members and responders, confirm their roles, and agree on the information they may receive."],
                ["4", "Check permissions, connections, and the response setup", "Confirm permissions, battery, connections, and monitoring eligibility. Ask for an approved non-emergency test procedure before activating an alert."],
              ].map(([number, title, text]) => (
                <li key={number} className="rounded-2xl border border-slate-200 bg-[#f8fbfa] p-5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0b6848] font-bold text-white">{number}</span>
                  <h3 className="mt-4 font-bold text-[#0b2f4f]">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#334155]">{text}</p>
                </li>
              ))}
            </ol>
            <p className="mt-7 border-l-4 border-[#007bc2] pl-5 text-sm leading-relaxed text-[#475569]">Features depend on supported devices, app state, permissions, battery, connections, plan, region, and service availability. Detection, delivery, and response are not guaranteed. Call 911 or local emergency services directly when safe and able.</p>
          </div>
        </section>

        <section className="container mt-12 max-w-6xl">
          <div className="rounded-3xl border border-slate-200 bg-white p-7 md:p-10">
            <p className="text-sm font-bold uppercase tracking-[0.14em] text-[#007bc2]">Common questions</p>
            <h2 className="mt-3 text-3xl font-bold text-[#0b2f4f]">{config.shortName} and MySentry FAQs</h2>
            <div className="mt-6 divide-y divide-slate-200">
              {config.faqs.map(faq => (
                <details key={faq.question} className="group py-5">
                  <summary className="cursor-pointer list-none pr-8 text-lg font-bold text-[#0b2f4f] marker:content-none">{faq.question}</summary>
                  <p className="mt-3 max-w-4xl leading-relaxed text-[#334155]">{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="container mt-12 max-w-6xl">
          <div className="rounded-3xl border border-[#007bc2]/20 bg-[#e8f5fb] p-7 md:p-8">
            <h2 className="text-xl font-bold text-[#0b2f4f]">Sources and setup checks</h2>
            <p className="mt-3 max-w-4xl text-sm leading-relaxed text-[#334155]">Watch features and MySentry compatibility depend on current device and software support. Read the current manufacturer instructions and confirm your MySentry device, region, and service setup before enrolling.</p>
            <div className="mt-5 flex flex-col gap-3 text-sm sm:flex-row sm:flex-wrap sm:gap-x-6">
              <a href={config.nativeSourceHref} target="_blank" rel="noreferrer" className="font-bold text-[#005f91] underline decoration-2 underline-offset-4 hover:text-[#0b6848]">[1] {config.nativeSourceLabel}</a>
              <a href={config.setupSourceHref} target="_blank" rel="noreferrer" className="font-bold text-[#005f91] underline decoration-2 underline-offset-4 hover:text-[#0b6848]">[2] {config.setupSourceLabel}</a>
              <Link href={`/integrations/${kind === "apple" ? "apple-watch" : "samsung-galaxy-watch"}`} className="font-bold text-[#005f91] underline decoration-2 underline-offset-4 hover:text-[#0b6848]">[3] MySentry {config.shortName} setup</Link>
            </div>
          </div>
        </section>
      </main>
    </Layout>
  );
}
