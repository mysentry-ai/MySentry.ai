import { Link } from "wouter";
import { ArrowRight, Stethoscope, HardHat, ShoppingCart, Hotel, Home, GraduationCap, ShieldCheck } from "lucide-react";
import Layout from "@/components/Layout";
import SEO from "@/components/SEO";
import GetStartedSection from "@/components/GetStartedSection";

const industries = [
  {
    title: "Home Healthcare",
    description: "For in-home visits, review workflows that pair panic alerts, permitted location context, and response planning for care teams working alone.",
    href: "/industries/home-healthcare",
    icon: Stethoscope,
  },
  {
    title: "Construction",
    description: "For changing or hazardous job sites, review supported fall and crash signals alongside configured alerts and response planning.",
    href: "/industries/construction",
    icon: HardHat,
  },
  {
    title: "Retail",
    description: "For late shifts, closing tasks, and large stores, review discreet panic alerts with permitted video context for incident review.",
    href: "/industries/retail",
    icon: ShoppingCart,
  },
  {
    title: "Hospitality",
    description: "For hotel and event staff working alone in rooms, hallways, or remote areas, review alerts, check-ins, and response planning.",
    href: "/industries/hospitality",
    icon: Hotel,
  },
  {
    title: "Real Estate",
    description: "For property viewings and open houses, review silent panic alerts, permitted location context, and a response plan for agents working alone.",
    href: "/industries/real-estate",
    icon: Home,
  },
  {
    title: "Education",
    description: "For teachers and staff moving across campus or working after hours, review emergency alerts, scheduled check-ins, and response planning.",
    href: "/industries/education",
    icon: GraduationCap,
  },
  {
    title: "Security Guarding",
    description: "For patrols, lone shifts, and high-risk assignments, review configured alerts, check-ins, and response planning for security teams.",
    href: "/industries/security-guarding",
    icon: ShieldCheck,
  },
];

export default function IndustriesHub() {
  return (
    <Layout>
      <SEO />
      {/* Hero  -  title + subtitle + CTA only */}
      <section className="min-h-[calc(100vh-80px)] flex items-center bg-gradient-to-b from-[#e8f5e9] to-white">
        <div className="container max-w-6xl mx-auto px-4 py-16">
          <div className="text-center">
            <span className="text-primary font-bold tracking-widest uppercase text-sm mb-4 block">Industries</span>
            <h1 className="text-4xl md:text-[55px] leading-tight font-heading font-bold text-[#1a1a1a] mb-3 uppercase tracking-tighter">
              Industry Safety Solutions
            </h1>
            <p className="text-lg md:text-xl text-gray-600 max-w-2xl mx-auto mb-8">
              Review supplemental safety workflows for lone and mobile teams, with configured alerts, check-ins, permitted context, and response planning.
            </p>
            <a href="/pricing">
              <button className="bg-primary text-white font-bold px-8 py-4 rounded-full hover:bg-primary/90 transition-all inline-flex items-center gap-2">
                Book a Demo <ArrowRight className="w-4 h-4" />
              </button>
            </a>
          </div>
        </div>
      </section>

      {/* Industry Cards */}
      <section className="py-20 bg-white">
        <div className="container max-w-6xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {industries.map((ind) => (
              <Link key={ind.href} href={ind.href} onClick={() => window.scrollTo(0, 0)}>
                <div className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm hover:shadow-lg transition-all hover:-translate-y-1 cursor-pointer h-full">
                  <ind.icon className="w-10 h-10 text-primary mb-4" />
                  <h2 className="text-xl font-bold text-[#1a1a1a] mb-3">{ind.title}</h2>
                  <p className="text-gray-600 mb-4 leading-relaxed">{ind.description}</p>
                  <span className="inline-flex items-center text-primary font-bold text-sm">
                    Learn More <ArrowRight className="ml-1 w-4 h-4" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <GetStartedSection ctaText="Book a Demo" ctaLink="/contact" />
    </Layout>
  );
}
