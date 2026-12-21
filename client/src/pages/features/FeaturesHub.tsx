import { PUBLIC_FEATURES } from "@shared/public-feature-catalog";

import SEO from "@/components/SEO";
import Layout from "@/components/Layout";
import HeroSection from "@/components/HeroSection";
import GetStartedSection from "@/components/GetStartedSection";
import { motion } from "framer-motion";
import { Link } from "wouter";
import {
  ShieldCheck,
  Activity,
  HeartPulse,
  Users,
  Video,
  Phone,
  Car,
  PersonStanding,
  ArrowRight,
  MapPin,
  PhoneCall,
  Route,
} from "lucide-react";

const featurePresentation = [
  [HeartPulse, "bg-green-100", "text-green-700"],
  [MapPin, "bg-cyan-100", "text-cyan-700"],
  [ShieldCheck, "bg-blue-100", "text-blue-700"],
  [PersonStanding, "bg-orange-100", "text-orange-700"],
  [Car, "bg-red-100", "text-red-700"],
  [Phone, "bg-purple-100", "text-purple-700"],
  [Video, "bg-indigo-100", "text-indigo-700"],
  [HeartPulse, "bg-green-100", "text-green-700"],
  [Activity, "bg-amber-100", "text-amber-700"],
] as const;
const features = [
  ...PUBLIC_FEATURES.map((feature, index) => ({
    ...feature,
    icon: featurePresentation[index][0],
    color: featurePresentation[index][1],
    iconColor: featurePresentation[index][2],
  })),
  {
    title: "Emergency Contacts",
    description: "Add up to 5 trusted contacts who may receive permitted alert context, such as available location or status, when a safety workflow starts.",
    href: "/features/emergency-contacts",
    icon: Users,
    color: "bg-teal-100",
    iconColor: "text-teal-600",
  },
  {
    title: "Automated Call",
    description: "Schedule a realistic fake incoming call to help you exit any uncomfortable or unsafe situation, discreetly and without confrontation.",
    href: "/features/automated-call",
    icon: PhoneCall,
    color: "bg-rose-100",
    iconColor: "text-rose-600",
  },
];

export default function FeaturesHub() {
  return (
    <Layout>
      <SEO />

      {/* Hero Section */}
      <HeroSection
        label="Family safety and health monitoring service"
        title={<>Your Family Safety &amp; Health Service,<br/><span className="text-primary">Connected.</span></>}
        imageSrc="/images/features-hero-800w.jpg"
        imageAlt="MySentry safety features overview"
      />

      {/* Features Grid */}
      <section className="py-24 bg-white relative overflow-hidden">
        <div className="container max-w-7xl mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-primary font-bold tracking-widest uppercase text-sm mb-4 block">
              Tools for the way your family stays connected
            </span>
            <h2 className="text-4xl md:text-5xl font-heading font-bold uppercase tracking-tight mb-6 text-[#1a1a1a]">
              Health, Safety & Family
            </h2>
            <p className="text-xl text-gray-600 leading-relaxed">
              Choose MySentry alerts, check-ins, wellness context, and family updates. Each needs supported devices, permissions, connectivity, and service.
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-2">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Link
                  href={feature.href}
                  className="block group"
                  onClick={() => { if (!feature.href.includes('#')) window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                >
                  <div className="p-8 rounded-[2rem] bg-gray-50 border border-gray-100 hover:shadow-xl hover:border-gray-200 transition-all duration-300 h-full">
                    <div className="flex items-start gap-6">
                      <div className={`h-14 w-14 rounded-2xl ${feature.color} flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform duration-300`}>
                        <feature.icon className={`h-7 w-7 ${feature.iconColor}`} />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-[#1a1a1a] mb-2 group-hover:text-primary transition-colors">
                          {feature.title}
                        </h3>
                        <p className="text-gray-600 leading-relaxed mb-4">
                          {feature.description}
                        </p>
                        <span className="inline-flex items-center text-primary font-semibold text-sm group-hover:gap-3 gap-2 transition-all">
                          Learn More <ArrowRight className="h-4 w-4" />
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How They Work Together */}
      <section className="py-24 bg-[#e8f5e9] relative overflow-hidden">
        <div className="container max-w-7xl mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-primary font-bold tracking-widest uppercase text-sm mb-4 block">
              From alert to informed next steps
            </span>
            <h2 className="text-4xl md:text-5xl font-heading font-bold uppercase tracking-tight mb-6 text-[#1a1a1a]">
              One workflow for getting the right context to the right people
            </h2>
            <p className="text-xl text-gray-600 leading-relaxed">
              When a supported alert starts, MySentry organizes the context you permit, trusted-contact notifications, and professional review in one workflow. Each step depends on your settings, permissions, device, connection, and service conditions.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-md transition-all"
            >
              <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mb-6">
                <ShieldCheck className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-2xl font-bold text-[#1a1a1a] mb-4">Start</h3>
              <p className="text-gray-600 leading-relaxed">
                A user starts a Panic Alarm, while supported devices may identify fall-like or crash-like events and begin a check-in.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.15 }}
              className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-md transition-all"
            >
              <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mb-6">
                <Video className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-2xl font-bold text-[#1a1a1a] mb-4">Review</h3>
              <p className="text-gray-600 leading-relaxed">
                The monitoring team may review the context you permit, including available location, audio, or video, when the feature and connection support it.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-md transition-all"
            >
              <div className="w-16 h-16 bg-purple-100 rounded-2xl flex items-center justify-center mb-6">
                <Phone className="h-8 w-8 text-purple-600" />
              </div>
              <h3 className="text-2xl font-bold text-[#1a1a1a] mb-4">Coordinate</h3>
              <p className="text-gray-600 leading-relaxed">
                Agents may attempt contact, notify trusted contacts, or coordinate with emergency services when appropriate. Response and arrival are not guaranteed.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <GetStartedSection
        sub
        ctaText="Review Plans and Eligibility"
      />
    </Layout>
  );
}
