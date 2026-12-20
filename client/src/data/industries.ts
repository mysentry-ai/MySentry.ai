import { LucideIcon, Stethoscope, Building2, Briefcase, Gamepad2, Wifi, ShoppingBag, Home, Clapperboard, GraduationCap, Landmark, Banknote } from "lucide-react";

export interface IndustryContent {
  id: string;
  title: string;
  icon: LucideIcon;
  peace: {
    problems: string[];
    empathy: string;
    answer: string;
    change: string;
    endResult: string;
  };
  image: string;
}

export const industries: IndustryContent[] = [
  {
    id: "home-healthcare",
    title: "Home Healthcare",
    icon: Stethoscope,
    peace: {
      problems: [
        "Nurses entering strangers' homes alone with zero backup.",
        "Unpredictable patient behavior or aggressive family members.",
        "Medical emergencies happening to staff in remote locations."
      ],
      empathy: "We know the anxiety of sending your staff into unpredictable environments where help feels miles away.",
      answer: "During home visits, MySentry links supported Panic Alarm and Safety Checks with chosen contacts in one connected service. When the service is available and activated for the configured setup, 24/7 professional monitoring agents review permitted alert context and coordinate next steps.",
      change: "Confirm device setup, permissions, and connectivity, then agree who reviews visit alerts, confirms details, and handles follow-up, including direct local emergency calls.",
      endResult: "A care team with a shared alert plan, not a guarantee of protection."
    },
    image: "/images/industries/home-healthcare.jpg"
  },
  {
    id: "healthcare-pharma",
    title: "Healthcare & Pharma",
    icon: Building2,
    peace: {
      problems: [
        "Rising aggression from patients and visitors in ERs and wards.",
        "Staff working late shifts in large, empty parking structures.",
        "High-stress environments leading to unmonitored health incidents."
      ],
      empathy: "It's unacceptable that those who care for others often fear for their own physical safety at work.",
      answer: "Supported staff alerts share permitted location details with chosen contacts, subject to device setup and connectivity. After service activation, professional monitoring agents review alert context when the service is available.",
      change: "Agree the staff alert pathway alongside hospital security and existing emergency procedures.",
      endResult: "Clear review and escalation roles; response timing is not guaranteed."
    },
    image: "/images/industries/healthcare-pharma.jpg"
  },
  {
    id: "business-ops",
    title: "Business Operations",
    icon: Briefcase,
    peace: {
      problems: [
        "Lone workers in warehouses invisible when accidents happen.",
        "Late-night office staff leaving buildings unescorted.",
        "Health emergencies (heart attack, stroke) going unnoticed."
      ],
      empathy: "You worry that if an employee falls or has a medical emergency, no one will know until it's too late.",
      answer: "For lone workers, MySentry supports alerts from supported fall signals and Panic Alarm, subject to device setup and connectivity; detection and dispatch are not guaranteed.",
      change: "Plan alert review, permissions, and weak-signal backups before staff use the service.",
      endResult: "An agreed workforce alert plan that supports, not replaces, site safety procedures."
    },
    image: "/images/industries/business-ops.jpg"
  },
  {
    id: "gaming-entertainment",
    title: "Gaming & Entertainment",
    icon: Gamepad2,
    peace: {
      problems: [
        "Intoxicated patrons creating volatile situations.",
        "Loud environments where radio calls go unheard.",
        "Cash handling staff targeted for theft or coercion."
      ],
      empathy: "Managing large crowds shouldn't mean accepting abuse or physical threats as 'part of the job'.",
      answer: "When staff need help, Panic Alarm on a supported, configured device alerts chosen contacts, subject to connectivity. Professional monitoring is available for an activated configured service, where provided.",
      change: "Confirm alert review, permitted context, and venue escalation roles before rollout.",
      endResult: "Staff know the alert process and local backup options; response is not guaranteed."
    },
    image: "/images/industries/gaming.jpg"
  },
  {
    id: "tech-telecom",
    title: "Tech & Telecom",
    icon: Wifi,
    peace: {
      problems: [
        "Field techs working in remote towers miles from help.",
        "High-voltage or height-related accident risks.",
        "Driving fatigue leading to vehicle accidents."
      ],
      empathy: "The isolation of field work creates a dangerous gap between an accident and medical attention.",
      answer: "During supported field-work alerts, MySentry shares permitted location and wellness context, subject to device setup and connectivity; wellness signals are reviewed without diagnosis.",
      change: "Agree remote-site contacts, alert review, and backups for weak or missing connectivity.",
      endResult: "A planned alert pathway for field work; continuous connection and safety are not guaranteed."
    },
    image: "/images/industries/telecom.jpg"
  },
  {
    id: "retail-hospitality",
    title: "Retail & Hospitality",
    icon: ShoppingBag,
    peace: {
      problems: [
        "Frontline staff facing verbal and physical harassment.",
        "Opening and closing stores alone at vulnerable hours.",
        "Theft interventions turning violent unexpectedly."
      ],
      empathy: "Your team shouldn't have to choose between providing great service and protecting themselves.",
      answer: "Panic Alarm on a supported, configured device shares permitted alert details with chosen contacts, subject to connectivity. Professional monitoring is available for an activated configured service, where provided.",
      change: "Set opening, closing, and escalation procedures before staff rely on an alert.",
      endResult: "A practical alert pathway alongside store safety procedures and local emergency options."
    },
    image: "/images/industries/retail.jpg"
  },
  {
    id: "real-estate",
    title: "Real Estate",
    icon: Home,
    peace: {
      problems: [
        "Meeting absolute strangers in empty properties.",
        "Showings in secluded or dead-zone areas.",
        "Predictable patterns making agents easy targets."
      ],
      empathy: "The 'open house' shouldn't be a gamble with your personal safety.",
      answer: "For property showings, MySentry supports Safety Checks on supported, configured devices, subject to connectivity; alert delivery and response are not guaranteed.",
      change: "Choose contacts, review permissions and signal coverage, and agree showing check-ins.",
      endResult: "A clearer showing plan without a promise of safety or emergency arrival."
    },
    image: "/images/industries/real-estate.jpg"
  },
  {
    id: "media-creative",
    title: "Media & Creative",
    icon: Clapperboard,
    peace: {
      problems: [
        "Journalists covering protests or volatile events.",
        "Crews carrying expensive gear in high-crime areas.",
        "Irregular hours in unfamiliar locations."
      ],
      empathy: "Chasing the story shouldn't mean becoming the story due to a safety incident.",
      answer: "During assignments, supported alerts share permitted context with chosen contacts, subject to device setup and connectivity. Professional monitoring is available for an activated configured service, where provided.",
      change: "Plan assignment contacts, check-ins, and disconnected-area backups before travel.",
      endResult: "A shared alert plan that supplements assignment safety and local emergency options."
    },
    image: "/images/industries/media.jpg"
  },
  {
    id: "education",
    title: "Education",
    icon: GraduationCap,
    peace: {
      problems: [
        "Active threat scenarios requiring prompt lockdown.",
        "Medical emergencies in classrooms or sports fields.",
        "Staff facing aggression from students or parents."
      ],
      empathy: "Educators are there to teach, not to be first responders without support.",
      answer: "Staff alerts on supported, configured devices notify chosen contacts, subject to connectivity. Professional monitoring is available for an activated configured service, where provided; direct police routing is not promised.",
      change: "Confirm approved users, consent, alert reviewers, and campus emergency responsibilities.",
      endResult: "Clear staff alert roles alongside campus emergency procedures, not a safety guarantee."
    },
    image: "/images/industries/education.jpg"
  },
  {
    id: "government",
    title: "Government",
    icon: Landmark,
    peace: {
      problems: [
        "Field workers entering unregulated environments.",
        "Public counters facing agitated citizens.",
        "Privacy concerns limiting safety tool options."
      ],
      empathy: "Serving the public shouldn't come at the cost of personal security.",
      answer: "For field and counter staff, Panic Alarm on supported, configured devices shares permitted alert details, subject to connectivity. Confirm privacy and security needs before rollout.",
      change: "Agree consent, data access, alert reviewers, and escalation responsibilities.",
      endResult: "A reviewed staff alert pathway; compliance and personal safety are not guaranteed."
    },
    image: "/images/industries/government.jpg"
  },
  {
    id: "banking",
    title: "Banking & Finance",
    icon: Banknote,
    peace: {
      problems: [
        "High-value target for armed robbery.",
        "Coercion of staff for access to assets.",
        "Opening/closing procedures with high vulnerability."
      ],
      empathy: "The responsibility of handling assets brings a constant, underlying threat of violence.",
      answer: "For branch staff, Panic Alarm on supported, configured devices alerts chosen contacts, subject to connectivity. When the service is available and activated for the configured setup, professional monitoring agents review permitted alert context.",
      change: "Agree alert review and direct local emergency backup alongside branch security procedures; escalation to 911 follows verification and the applicable response process, without guaranteed dispatch or arrival.",
      endResult: "A staff alert plan that does not replace security controls or local emergency calls."
    },
    image: "/images/industries/banking.jpg"
  }
];
