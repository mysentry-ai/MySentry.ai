import { AnnualPrice, MonthlyPrice, OfferLabel, PricingOfferBanner } from "@/components/MonthlyPrice";
import Layout from "@/components/Layout";
import SEO from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { SectionHeading, BodyText, LabelText } from "@/components/ui/typography";
import HeroSection from "@/components/HeroSection";
import { Link } from "wouter";
import { Activity, ArrowRight, Car, CheckCircle2, Clock, Download, Heart, MapPin, Play, Shield, Users } from "lucide-react";
import ExpandableCarousel, { CarouselItem } from "@/components/ExpandableCarousel";
import { motion } from "framer-motion";
import { trackLeadEvent } from "@/lib/metaPixel";
import "./women-health-first.css";

export default function Females() {
  const everydayProblems = [
    {
      setting: "01 / On your run",
      title: "You feel unwell on a quiet path.",
      description: "If you need to stop, who knows you might need support?",
      image: "/images/challenge-female-jogging-night-800w.jpg",
      alt: "Woman pausing on an evening run and looking at her watch",
      width: 800,
      height: 1433,
    },
    {
      setting: "02 / After a late shift",
      title: "Work ends. The walk home is still ahead.",
      description: "Your colleagues have left, and you are heading out on your own.",
      image: "/homepage-v14.20261203/home-health-nurse-in-navy-scrubs-outside-a-residence.webp",
      alt: "Nurse in navy scrubs standing outside a residence",
      width: 720,
      height: 358,
    },
    {
      setting: "03 / On the ride home",
      title: "The route is unfamiliar.",
      description: "You want someone you trust to know your plan before you leave.",
      image: "/images/challenge-female-rideshare-800w.jpg",
      alt: "Woman in a car looking at her smartwatch",
      width: 800,
      height: 1433,
    },
  ];

  const femaleChallenges: CarouselItem[] = [
    {
      id: "jogging-safety",
      title: "Your morning run",
      subtitle: "Check your setup before you head out",
      description: "Connect a supported wearable for wellness awareness, check your battery and connection, and choose a trusted contact. Health readings are informational, not a diagnosis. Keep direct emergency options in your plan.",
      image: "/images/hero-female-active.jpg",
      icon: Activity,
      tag: "Health first",
      link: "/features/health-monitoring",
      ctaText: "Explore Health Features"
    },
    {
      id: "dating-safety",
      title: "Meeting someone new",
      subtitle: "Set a check-in before the first coffee",
      description: "Choose your contacts and configure a Safety Check before a date or meeting. If a check-in remains unresolved, notifications follow your configured alert process, subject to permissions and connection.",
      image: "/images/cdn/jwsBikltRBgQccmM.jpg",
      icon: Heart,
      tag: "Safety Check",
      link: "/features/safety-check-in-app",
      ctaText: "Plan a Safety Check"
    },
    {
      id: "rideshare-safety",
      title: "The ride home",
      subtitle: "Decide who to contact before you leave",
      description: "Plan a Safety Check for an unfamiliar route and keep supported Panic Alarm controls within reach. Share only the trip context you permit. Features depend on your device, settings, region, and connection.",
      image: "/images/cdn/qXCtvayqOUrsAGzG.jpg",
      icon: Car,
      tag: "Travel planning",
      link: "/how-it-works",
      ctaText: "See How It Works"
    },
    {
      id: "night-shift",
      title: "After a late shift",
      subtitle: "Make a plan for the walk to your car",
      description: "Set a Safety Check, confirm your contacts, and check your connection before leaving work. If you are a nurse, this is a plan for your own wellbeing and family, not a way to monitor patients or access their health data.",
      image: "/images/hero-female-active.jpg",
      icon: Clock,
      tag: "Your wellbeing",
      link: "/guides/night-shift-nurse-safety-checklist",
      ctaText: "Read the Shift Checklist"
    }
  ];

  const features = [
    {
      number: "02",
      icon: Shield,
      title: "Panic Alarm when you need to speak up",
      description: "Use a supported, configured control to start an alert if a situation feels wrong. Delivery depends on permissions and connectivity.",
      image: "/images/females-hero.jpg",
      alt: "A person pressing an SOS control on a smartwatch",
      href: "/features/panic-button-app",
      linkText: "Explore Panic Alarm"
    },
    {
      number: "03",
      icon: Car,
      title: "Fall and crash detection on supported devices",
      description: "Supported device signals may start an alert. Detection depends on the device, setup, and connection and can miss an incident.",
      image: "/images/cdn/qXCtvayqOUrsAGzG.jpg",
      alt: "Woman wearing a seat belt and checking her watch inside a car",
      href: "/guides/wearable-fall-detection-limitations",
      linkText: "Read Detection Limits"
    },
    {
      number: "04",
      icon: MapPin,
      title: "Family GPS for familiar places",
      description: "On the Family Plan, your Admin creates zones and assigns members. See available locations and detected arrivals or departures. Phone permissions and connectivity apply; GPS does not start emergency monitoring.",
      image: "/family-gps-homezone-960.cd859cea37e9.webp",
      alt: "Supplied Family GPS mockup showing saved zones and an example arrival alert; addresses redacted",
      href: "/features/family-gps",
      linkText: "Explore Family GPS"
    }
  ];

  const responseSteps = [
    { title: "Alert", description: "You start an alert, or a supported device signal may trigger one." },
    { title: "Safety check", description: "The configured process checks whether you need help." },
    { title: "Trusted contacts notified", description: "Your chosen contacts receive notifications through that process." },
    { title: "Professional support", description: "A monitoring professional can review available alert details and help coordinate emergency assistance when appropriate." }
  ];

  return (
    <Layout>
      <SEO />
      <div className="women-health-first">
        <HeroSection
          className="women-hero"
          label="Your health. Your plans. Your people."
          title={<>Out on your own.<br /><span className="text-gray-600">Not without backup.</span></>}
          subtitle="A morning run, a late shift, a ride home. Start with supported critical health readings and wellness awareness, with personal alerts and trusted contacts in the same app."
          imageSrc="/images/hero-female-active.jpg"
          imageAlt="Woman smiling as she checks her smartwatch after a run"
          ctaText="Start 7-Day Free Trial"
          ctaLink="/download"
        >
          <div className="flex flex-col sm:flex-row gap-4">
            <Link href="/download" onClick={trackLeadEvent} className="bg-primary text-white hover:bg-primary/90 font-bold uppercase tracking-wider rounded-full px-10 h-16 text-lg transition-all hover:scale-105 shadow-xl flex items-center justify-center">
              Start 7-Day Free Trial
            </Link>
          </div>
          <PricingOfferBanner className="mt-6" />
        </HeroSection>

        <section className="women-section women-problems" aria-labelledby="women-problems-heading">
          <div className="container">
            <div className="women-section-heading">
              <LabelText className="women-eyebrow">The moments between your plans</LabelText>
              <SectionHeading id="women-problems-heading">When you are the only one there.</SectionHeading>
            </div>
            <div className="women-problem-grid">
              {everydayProblems.map((problem) => (
                <article className="women-problem-card" key={problem.setting}>
                  <img src={problem.image} alt={problem.alt} width={problem.width} height={problem.height} loading="lazy" />
                  <div className="women-problem-copy">
                    <p className="women-problem-setting">{problem.setting}</p>
                    <h3>{problem.title}</h3>
                    <p>{problem.description}</p>
                  </div>
                </article>
              ))}
            </div>
            <p className="women-empathy">You have enough to think about. A check-in plan should fit around your day.</p>
            <a className="women-text-link" href="#women-health-heading">Start with your wellbeing <ArrowRight aria-hidden="true" /></a>
          </div>
        </section>

        <section className="women-section women-health-section" aria-labelledby="women-health-heading">
          <div className="container">
            <div className="women-split">
              <motion.figure
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                className="women-photo women-health-photo women-product-visual"
              >
                <img src="/images/app-home.png" alt="Supplied MySentry product mockup showing trusted contacts, Panic, family connectivity and health monitoring" width="558" height="1074" loading="lazy" />
                <figcaption>Supplied product mockup<span>Illustrative interface. Features and layout may vary.</span></figcaption>
              </motion.figure>
              <div>
                <LabelText className="women-eyebrow">01 / Health first</LabelText>
                <SectionHeading id="women-health-heading">A moment for your health.<br /><span className="text-primary">Before the next thing.</span></SectionHeading>
                <BodyText>MySentry brings supported critical health readings, personal alerts, trusted contacts and 24/7 professional monitoring into one connected service. Start with your wellbeing before your next run, shift, or ride home.</BodyText>
                <ul className="women-product-points">
                  <li><Heart aria-hidden="true" /><span>Review supported readings for wellness awareness.</span></li>
                  <li><Shield aria-hidden="true" /><span>Keep supported Panic controls within reach.</span></li>
                  <li><Users aria-hidden="true" /><span>Choose the people in your check-in plan.</span></li>
                </ul>
                <p className="women-limit">Available readings depend on your device, region, settings, permissions, and connection. Private wellness information remains restricted. MySentry does not diagnose conditions or replace medical advice. If you feel unwell, seek appropriate care rather than relying on an app reading.</p>
                <Link href="/features/health-monitoring" className="women-text-link">See supported health features <ArrowRight aria-hidden="true" /></Link>
              </div>
            </div>

            <div className="women-feature-grid">
              {features.map((feature, index) => (
                <motion.article
                  key={feature.number}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="women-feature-card"
                >
                  <div className={`women-feature-image${feature.href === "/features/family-gps" ? " women-gps-image" : ""}`}>
                    <img src={feature.image} alt={feature.alt} width={feature.href === "/features/family-gps" ? 960 : 612} height={feature.href === "/features/family-gps" ? 1144 : 408} loading="lazy" decoding="async" />
                    {feature.href === "/features/family-gps" && <small>Supplied app mockup. Example account; addresses redacted.</small>}
                    <span className="women-feature-number"><feature.icon aria-hidden="true" /> {feature.number}</span>
                  </div>
                  <div className="women-feature-copy">
                    <h3>{feature.title}</h3>
                    <p>{feature.description}</p>
                    <Link href={feature.href} className="women-text-link">{feature.linkText}<ArrowRight aria-hidden="true" /></Link>
                  </div>
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        <section className="women-section women-scenarios" aria-labelledby="women-scenarios-heading">
          <div className="container">
            <div className="women-section-heading">
              <LabelText className="women-eyebrow">For the day you already have planned</LabelText>
              <SectionHeading id="women-scenarios-heading">Keep the run. Make the meeting.<br />Plan the check-in.</SectionHeading>
              <BodyText>Choose the setup for your next outing. These examples supplement your own judgment, local support, and direct emergency options.</BodyText>
            </div>
            <ExpandableCarousel items={femaleChallenges} />
          </div>
        </section>

        <section className="women-section women-video" aria-labelledby="women-video-heading">
          <div className="container women-split">
            <div>
              <LabelText className="women-eyebrow">MySentry explainer</LabelText>
              <SectionHeading id="women-video-heading">See the app and alert process.</SectionHeading>
              <BodyText>A general overview from MySentry's official YouTube channel, not a testimonial or a women-specific case study.</BodyText>
              <p className="women-limit">Feature availability depends on your supported device, setup, permissions, region, and connection. The video opens on YouTube only when you choose to watch.</p>
            </div>
            <a
              className="women-video-link"
              href="https://www.youtube.com/watch?v=7eT5sQQgsm8"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Watch the MySentry explainer on YouTube, opens in a new tab"
            >
              <img src="https://i.ytimg.com/vi/7eT5sQQgsm8/hqdefault.jpg" alt="Thumbnail of the official MySentry explainer" width="480" height="360" loading="lazy" />
              <span className="women-video-play"><Play aria-hidden="true" fill="currentColor" /></span>
              <span className="women-video-caption">Watch the MySentry explainer <ArrowRight aria-hidden="true" /><small>YouTube · Opens in a new tab</small></span>
            </a>
          </div>
        </section>

        <section className="women-section women-response" aria-labelledby="women-response-heading">
          <div className="container women-split">
            <div className="women-photo women-response-photo">
              <img src="/images/family-hero-base.jpg" alt="A family sharing a relaxed moment together at home" width="612" height="408" loading="lazy" />
              <div className="women-photo-caption"><Users aria-hidden="true" /> Choose the people in your plan.</div>
            </div>
            <div>
              <LabelText className="women-eyebrow">What happens after an alert</LabelText>
              <SectionHeading id="women-response-heading">A check-in.<br />Then the next right step.</SectionHeading>
              <p className="women-response-intro">24/7 professional monitoring is included in all paid plans. Here is the alert process, subject to your setup and available connection.</p>
              <ol className="women-response-steps">
                {responseSteps.map((step, index) => (
                  <li key={step.title}>
                    <span className="women-step-number">{index + 1}</span>
                    <div><h3>{step.title}</h3><p>{step.description}</p></div>
                  </li>
                ))}
              </ol>
              <p className="women-limit">An alert does not guarantee detection, delivery, contact, dispatch, or arrival. MySentry does not replace emergency services or medical advice. In an emergency, call 911 or local emergency services directly if safe and able.</p>
            </div>
          </div>
        </section>

        <section className="women-section women-setup" aria-labelledby="women-setup-heading">
          <div className="container women-split">
            <div>
              <LabelText className="women-eyebrow">Before you head out</LabelText>
              <SectionHeading id="women-setup-heading">Make a plan you can use.</SectionHeading>
              <ol className="women-setup-steps">
                <li><span className="women-setup-number">1</span><Download aria-hidden="true" /><div><h3>Get MySentry</h3><p>Download the app. Confirm device and regional support, then review the permissions you want to allow.</p><Link href="/download" className="women-text-link">Get the app <ArrowRight aria-hidden="true" /></Link></div></li>
                <li><span className="women-setup-number">2</span><Users aria-hidden="true" /><div><h3>Choose your contacts</h3><p>Agree on a check-in and what your trusted contacts should do if they receive an alert.</p></div></li>
                <li><span className="women-setup-number">3</span><Activity aria-hidden="true" /><div><h3>Check before you go</h3><p>Review supported readings, set your Safety Check, and check battery and connectivity. Keep a direct way to reach emergency services if the app is unavailable.</p></div></li>
              </ol>
              <Link href="/how-it-works" className="women-text-link">Read the setup guide <ArrowRight aria-hidden="true" /></Link>
            </div>
            <div className="women-photo women-setup-photo">
              <img src="/images/hero-female-active.jpg" alt="Woman outdoors checking her watch during a run" width="612" height="408" loading="lazy" />
              <div className="women-photo-caption"><Activity aria-hidden="true" /> Your next outing, with a plan.</div>
            </div>
          </div>
        </section>

        <section className="women-section women-plans" aria-labelledby="women-plans-heading">
          <div className="container">
            <div className="women-plan-panel">
              <div className="women-plan-photo">
                <img src="/images/family-hero-base.jpg" alt="Family smiling together on a sofa" width="612" height="408" loading="lazy" />
              </div>
              <div className="women-plan-content">
                <LabelText className="women-eyebrow">For you, or you and your people</LabelText>
                <h2 id="women-plans-heading">Your next outing, with a plan.</h2>
                <div className="women-plan-options">
                  <div><h3>Individual</h3><p className="women-price"><MonthlyPrice plan="individual" /><span>/month</span></p><p>or <AnnualPrice plan="individual" />/year</p><p>For you.</p></div>
                  <div><h3>Family</h3><p className="women-price"><MonthlyPrice plan="family" /><span>/month</span></p><p>or <AnnualPrice plan="family" />/year</p><p>You plus up to 5 loved ones, 6 people total.</p></div>
                </div>
                <p className="women-plan-included"><CheckCircle2 aria-hidden="true" /> 24/7 professional monitoring included in all paid plans.</p>
                <p className="women-trial-note"><OfferLabel />. 7-day free trial. Cancel anytime.</p>
                <Link href="/download" className="women-trial-link"><Button className="women-trial-button">Start 7-Day Free Trial <ArrowRight aria-hidden="true" /></Button></Link>
                <Link href="/pricing#pricing-plans" className="women-plan-details">Compare plan details</Link>
                <p className="women-limit">Feature availability depends on supported devices, region, connectivity, and permissions. Ring's $4.99/month per device is a separate Ring offer, not MySentry service-plan pricing.</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
}
