import { useState } from "react";
import CampaignPage from "@/components/campaign/CampaignPage";
import EmployerDemoModal from "@/components/EmployerDemoModal";
import { trackLeadEvent } from "@/lib/metaPixel";
import page from "@/data/campaign/employers";
export default function Employers() {
  const [isDemoModalOpen, setIsDemoModalOpen] = useState(false);
  return <CampaignPage page={page} onDemoRequest={() => { trackLeadEvent(); setIsDemoModalOpen(true); }}>
    <EmployerDemoModal isOpen={isDemoModalOpen} onClose={() => setIsDemoModalOpen(false)} incidentAlertCopy />
  </CampaignPage>;
}
