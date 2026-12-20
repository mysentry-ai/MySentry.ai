export type CampaignAction = { label: string; href: string };
export type CampaignVisual = {
  src: string;
  alt: string;
  kind: "photo" | "mockup";
  width?: number;
  height?: number;
  caption?: string;
};
export type CampaignCard = {
  title: string;
  text: string;
  note?: string;
  image?: CampaignVisual;
  action?: CampaignAction;
  problemId?: string;
};
export type CampaignSection = {
  id: string;
  problemId?: string;
  kicker?: string;
  title: string;
  text?: string;
  note?: string;
  layout: "stories" | "split" | "steps" | "features" | "faq" | "closing";
  interaction?: "stories" | "features";
  demo?: "family-gps" | "response-flow" | "setup";
  tone?: "light" | "soft" | "deep";
  image?: CampaignVisual;
  cards?: CampaignCard[];
  faqs?: { question: string; answer: string }[];
  action?: CampaignAction;
  secondaryAction?: CampaignAction;
};
export type CampaignPageData = {
  id: string;
  route: string;
  audience: string;
  title: string;
  description: string;
  hero: {
    kicker: string;
    title: string;
    text: string;
    note?: string;
    image: CampaignVisual;
    mockup?: CampaignVisual;
    primaryAction: CampaignAction;
    secondaryAction?: CampaignAction;
    proof?: string[];
  };
  keyFeatures: string[];
  sections: CampaignSection[];
};
