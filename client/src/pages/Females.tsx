import Layout from "@/components/Layout";
import SEO from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { SectionHeading, BodyText, LabelText } from "@/components/ui/typography";
import HeroSection from "@/components/HeroSection";
import { Link } from "wouter";
import { Activity, ArrowRight, Car, CheckCircle2, Clock, Heart, MapPin, Shield, Users } from "lucide-react";
import ExpandableCarousel, { CarouselItem } from "@/components/ExpandableCarousel";
import { motion } from "framer-motion";
import "./women-health-first.css";

export default function Females() {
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
      title: "Family GPS with sharing choices",
      description: "Choose how to share permitted location with loved ones. Family GPS depends on permissions and connection, not constant surveillance.",
      image: "/images/family-hero-base.jpg",
      alt: "Parents and children smiling together while looking at a phone",
      href: "/guides/family-safety-without-constant-tracking",
      linkText: "Plan Family Sharing"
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
        />

        <section className="women-section women-health-section" aria-labelledby="women-health-heading">
          <div className="container">
            <div className="women-split">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                className="women-photo women-health-photo"
              >
                <img src="/images/hero-female-active.jpg" alt="Runner taking a moment to look at her smartwatch outdoors" width="612" height="408" loading="lazy" />
                <div className="women-photo-caption"><Heart aria-hidden="true" /> Start with your own wellbeing.</div>
              </motion.div>
              <div>
                <LabelText className="women-eyebrow">01 / Health first</LabelText>
                <SectionHeading id="women-health-heading">A moment for your health.<br /><span className="text-primary">Before the next thing.</span></SectionHeading>
                <BodyText>Before you head out for a run or settle in after work, use supported critical health readings for wellness awareness. A connected, supported wearable adds informational context to your day.</BodyText>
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
                  <div className="women-feature-image">
                    <img src={feature.image} alt={feature.alt} width="612" height="408" loading="lazy" />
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
                <li><CheckCircle2 aria-hidden="true" /><div><h3>Check your setup</h3><p>Download the app, confirm device and regional support, and review the permissions you want to allow.</p></div></li>
                <li><CheckCircle2 aria-hidden="true" /><div><h3>Choose your contacts</h3><p>Agree on a check-in and what your trusted contacts should do if they receive an alert.</p></div></li>
                <li><CheckCircle2 aria-hidden="true" /><div><h3>Prepare a local backup</h3><p>Check battery and connectivity. Keep a direct way to reach emergency services if the app or connection is unavailable.</p></div></li>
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
                <h2 id="women-plans-heading">Choose your plan.</h2>
                <div className="women-plan-options">
                  <div><h3>Individual</h3><p className="women-price">$15<span>/month</span></p><p>or $144/year</p><p>For you.</p></div>
                  <div><h3>Family</h3><p className="women-price">$30<span>/month</span></p><p>or $288/year</p><p>You plus up to 5 loved ones, 6 people total.</p></div>
                </div>
                <p className="women-plan-included"><CheckCircle2 aria-hidden="true" /> 24/7 professional monitoring included in all paid plans.</p>
                <p className="women-trial-note">7-day free trial. Cancel anytime.</p>
                <Link href="/download" className="women-trial-link"><Button className="women-trial-button">Start 7-Day Free Trial <ArrowRight aria-hidden="true" /></Button></Link>
                <Link href="/pricing#pricing-plans" className="women-plan-details">Compare plan details</Link>
                <p className="women-limit">Feature availability depends on supported devices, region, connectivity, and permissions. Ring's $4.99/month per device is a separate Ring offer, not MySentry app-plan pricing.</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
}
