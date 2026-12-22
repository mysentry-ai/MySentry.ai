import { MonthlyPrice, AnnualPrice, OfferLabel } from "@/components/MonthlyPrice";
import YearEndOffer from "@/components/YearEndOffer";
import { REGULAR_ANNUAL, ANNUAL_PRICES, PROMOTIONAL_MONTHLY } from "@shared/monthly-pricing";
import { useState, useCallback, useMemo, useEffect, useRef } from "react";
import { User, Users, Shield, HeartPulse, Calendar, CalendarCheck, Building2, Check, X, Loader2 } from "lucide-react";
import Layout from "@/components/Layout";
import SEO from "@/components/SEO";
import EmployerDemoModal from "@/components/EmployerDemoModal";
import { getSignupUrl, getEnterpriseSignupUrl, type PlanType, type BillingCycle, type EnterpriseCoverage } from "@/const";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { trackLeadEvent } from "@/lib/metaPixel";

/* ─── Pricing Data ─── */
const PRICING = {
  individual_monthly: PROMOTIONAL_MONTHLY.individual,
  family_monthly: PROMOTIONAL_MONTHLY.family,
  // Confirmed annual displayed prices, independent of the monthly promotion.
  individual_yearly: ANNUAL_PRICES.individual,
  family_yearly: ANNUAL_PRICES.family,
};

const FEATURES_B2C = [
  "Critical Health Readings & Alerts on Supported Devices",
  "Family GPS on the Family Plan",
  "Panic Alarm by Voice, Watch Tap or Phone",
  "Supported-Device Fall Detection",
  "Supported-Device Crash Detection",
  "24/7 Professional Monitoring & Emergency Response Coordination",
  "Alert Video Context, With Permission",
  "Wellness Signals From Compatible Devices",
  "Safety Checks",
  "5 Emergency Contacts for Alerts",
  "Automated Call (Optional)",
];

const FEATURES_B2B = [
  "Essential Safety for Supported, Configured Devices",
  "Permitted Incident Context",
  "Dedicated Account Manager",
  "Configurable Rollout Support",
  "User-Activated SOS Alerts",
  "Supported-Device Detection",
  "Professional Alert Review",
  "Trusted Contact Workflows",
  "Employee and Family Options",
  "Contact Us for Device and Regional Eligibility",
];

const QUICK_EMPLOYEE_COUNTS = [10, 50, 100, 500];

/* ─── Types ─── */
type Mode = "b2c" | "b2b";
type Coverage = "individual" | "family";
type Billing = "monthly" | "yearly";

/* ─── Helpers ─── */
function formatMoney(amount: number): string {
  return "$" + amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/* ─── Custom Quote Modal ─── */
function CustomQuoteModal({ isOpen, onClose, defaultEmployees }: { isOpen: boolean; onClose: () => void; defaultEmployees: number }) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [scheduleDemo, setScheduleDemo] = useState(true);
  const [formData, setFormData] = useState({
    company: "",
    employees: String(defaultEmployees),
    email: "",
    requirements: "",
  });

  // Use the existing demo request mutation for quote submissions
  const quoteMutation = trpc.demo.request.useMutation({
    onSuccess: () => {
      setIsSubmitting(false);
      setIsSuccess(true);
    },
    onError: (error) => {
      setIsSubmitting(false);
      toast.error(error.message || "Failed to submit quote request. Please try again.");
    },
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    quoteMutation.mutate({
      name: formData.company,
      email: formData.email,
      company: formData.company,
      companySize: formData.employees,
      useCase: "employer-quote",
      message: `${formData.requirements ? formData.requirements + "\n\n" : ""}${scheduleDemo ? "[Requested live product demo]" : ""}`,
    });
  };

  const handleClose = () => {
    onClose();
    setTimeout(() => {
      setIsSuccess(false);
      setFormData({ company: "", employees: String(defaultEmployees), email: "", requirements: "" });
      setScheduleDemo(true);
    }, 300);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent showCloseButton={false} className="pricing-quote-dialog block sm:max-w-[520px] p-0 gap-0 bg-white border-0 shadow-2xl rounded-2xl overflow-y-auto overscroll-contain">
        <style>{`
          .pricing-quote-dialog { max-height: calc(100vh - 32px); max-height: calc(100dvh - 32px); }
        `}</style>
        <div className="sticky top-0 z-10 h-0">
          <button
            onClick={handleClose}
            className="absolute top-4 right-4 rounded-xs bg-white text-[#94A3B8] hover:text-[#0F172A] transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        {isSuccess ? (
          <div className="flex flex-col items-center justify-center py-16 px-8 text-center space-y-4">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
              <Check className="h-8 w-8 text-green-600" />
            </div>
            <h3 className="text-2xl font-bold text-[#0F172A]">Quote Request Received!</h3>
            <p className="text-[#64748B] max-w-xs">Our enterprise safety team will reach out shortly with a tailored package for your organization.</p>
            <button
              onClick={handleClose}
              className="mt-4 px-8 py-3 bg-[#0F172A] text-white rounded-xl font-bold hover:bg-[#1E293B] transition-colors"
            >
              Close
            </button>
          </div>
        ) : (
          <div className="p-8">
            {/* Title */}
            <h2 className="text-2xl font-bold text-[#0F172A] mb-2">Get a Custom Quote</h2>
            <p className="text-[#64748B] text-sm mb-8">
              Fill out the form below and our team will build a tailored package for your organization.
            </p>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Company Name */}
              <div>
                <Label htmlFor="quote-company" className="text-[#0F172A] font-bold text-sm mb-2 block">
                  Company Name
                </Label>
                <Input
                  id="quote-company"
                  name="company"
                  placeholder="Acme Corporation"
                  required
                  value={formData.company}
                  onChange={handleChange}
                  className="h-12 bg-white border-2 border-black text-[#0F172A] placeholder:text-[#94A3B8] rounded-xl focus:border-black focus:ring-black"
                />
              </div>

              {/* Number of Employees + Work Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="quote-employees" className="text-[#0F172A] font-bold text-sm mb-2 block">
                    Number of Employees
                  </Label>
                  <Input
                    id="quote-employees"
                    name="employees"
                    type="number"
                    min={1}
                    placeholder="5"
                    required
                    value={formData.employees}
                    onChange={handleChange}
                    className="h-12 bg-white border-2 border-black text-[#0F172A] placeholder:text-[#94A3B8] rounded-xl focus:border-black focus:ring-black"
                  />
                </div>
                <div>
                  <Label htmlFor="quote-email" className="text-[#0F172A] font-bold text-sm mb-2 block">
                    Work Email
                  </Label>
                  <Input
                    id="quote-email"
                    name="email"
                    type="email"
                    placeholder="name@company.com"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className="h-12 bg-white border-2 border-black text-[#0F172A] placeholder:text-[#94A3B8] rounded-xl focus:border-black focus:ring-black"
                  />
                </div>
              </div>

              {/* Specific Safety Requirements */}
              <div>
                <Label htmlFor="quote-requirements" className="text-[#0F172A] font-bold text-sm mb-2 block">
                  Other requirements (Optional)
                </Label>
                <Textarea
                  id="quote-requirements"
                  name="requirements"
                  placeholder="E.g., We need hardware integrations..."
                  value={formData.requirements}
                  onChange={handleChange}
                  className="min-h-[100px] bg-white border-2 border-black text-[#0F172A] placeholder:text-[#94A3B8] rounded-xl focus:border-black focus:ring-black resize-none"
                />
              </div>

              {/* Schedule Demo Checkbox */}
              <div className="flex items-start gap-3">
                <Checkbox
                  id="quote-demo"
                  checked={scheduleDemo}
                  onCheckedChange={(checked) => setScheduleDemo(checked === true)}
                  className="mt-0.5 data-[state=checked]:bg-[#22C55E] data-[state=checked]:border-[#22C55E]"
                />
                <label htmlFor="quote-demo" className="text-sm text-[#334155] leading-snug cursor-pointer">
                  I would like to schedule a live service demo with an expert.
                </label>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-4 bg-[#0F172A] text-white rounded-xl text-base font-bold cursor-pointer transition-all hover:bg-[#1E293B] disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  "Request Quote"
                )}
              </button>
            </form>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

/* ─── Main Component ─── */
export default function Pricing() {
  const [mode, setMode] = useState<Mode>("b2c");
  const [coverage, setCoverage] = useState<Coverage>("individual");
  const [billing, setBilling] = useState<Billing>("monthly");
  const [licenses, setLicenses] = useState(2);
  const [isDemoModalOpen, setIsDemoModalOpen] = useState(false);
  const [isQuoteModalOpen, setIsQuoteModalOpen] = useState(false);
  const summaryRef = useRef<HTMLDivElement>(null);
  const [summaryFitsViewport, setSummaryFitsViewport] = useState(true);

  useEffect(() => {
    const summary = summaryRef.current;
    if (!summary) return;
    const measure = () => {
      const inset = parseFloat(getComputedStyle(summary).top) || 0;
      // Tall plan states scroll naturally instead of trapping a CTA below the viewport.
      setSummaryFitsViewport(summary.offsetHeight <= window.innerHeight - inset - 16);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(summary);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  /* Derived pricing: same logic for B2C (1 license) and B2B (N licenses) */
  const calculated = useMemo(() => {
    const numLicenses = mode === "b2b" ? licenses : 1;

    if (billing === "monthly") {
      // December monthly offer: Individual = 10 × licenses, Family = 20 × licenses.
      const perLicense = coverage === "individual" ? PRICING.individual_monthly : PRICING.family_monthly;
      const total = perLicense * numLicenses;
      return {
        displayPrice: total,
        cycleLabel: "Billed monthly",
        savings: 0,
        costPerUser: mode === "b2b" ? formatMoney(perLicense) + " / user / mo" : null,
      };
    } else {
      // Annual: confirmed per-license price multiplied by the selected licenses.
      const yearlyPerLicense = coverage === "individual" ? PRICING.individual_yearly : PRICING.family_yearly;
      const total = yearlyPerLicense * numLicenses;
      const monthlyEquiv = total / 12;
      const savings = REGULAR_ANNUAL[coverage] * numLicenses - total;
      return {
        displayPrice: total,
        cycleLabel: `Billed annually (${formatMoney(monthlyEquiv)}/mo)`,
        savings,
        costPerUser: mode === "b2b" ? formatMoney(yearlyPerLicense / 12) + " / user / mo" : null,
      };
    }
  }, [mode, coverage, billing, licenses]);

  const features = mode === "b2b" ? FEATURES_B2B : FEATURES_B2C;

  const summaryTitle = useMemo(() => {
    if (mode === "b2b") {
      return coverage === "individual" ? "For Employers (Individual)" : "For Employers (Family)";
    }
    return coverage === "individual" ? "For Individuals" : "For Families";
  }, [mode, coverage]);

  const planBadge = mode === "b2b" ? "Essential Safety for Employers" : "Essential Safety";

  /* CTA handler */
  const handleCheckout = useCallback(() => {
    trackLeadEvent(); // Track Lead event for Meta Pixel
    if (mode === "b2c") {
      const planType: PlanType = coverage;
      const billingCycle: BillingCycle = billing === "yearly" ? "yearly" : "monthly";
      const url = getSignupUrl(planType, billingCycle);
      window.open(url, "_blank");
    } else {
      // Enterprise checkout: map coverage + billing to correct UUID, inject dynamic licences
      const enterpriseCoverage: EnterpriseCoverage =
        coverage === "family" ? "employees_families" : "employees_only";
      const billingCycle: BillingCycle = billing === "yearly" ? "yearly" : "monthly";
      const url = getEnterpriseSignupUrl(enterpriseCoverage, billingCycle, licenses);
      window.open(url, "_blank");
    }
  }, [mode, coverage, billing, licenses]);

  /* License slider handler  -  minimum is 2 for Enterprise plans */
  const handleSliderChange = useCallback((val: number) => {
    const clamped = Math.max(2, Math.min(10000, val));
    setLicenses(clamped);
  }, []);

  const handleInputChange = useCallback((val: string) => {
    const num = parseInt(val, 10);
    if (!isNaN(num)) {
      handleSliderChange(num);
    }
  }, [handleSliderChange]);

  /* Step numbering */
  const planStepNum = 2;
  const licensesStepNum = mode === "b2b" ? 3 : -1;
  const billingStepNum = mode === "b2b" ? 4 : 3;

  return (
    <Layout>
      <SEO />

      {/* Hero  -  title + subtitle + toggle */}
      <section className="pricing-hero text-center pt-28 md:pt-32 pb-10 px-5">
        <YearEndOffer />
        <h1 className="text-3xl md:text-[55px] font-extrabold text-[#0F172A] uppercase tracking-tight mb-3 leading-tight">
          Health first. One safety plan for your people.
        </h1>
        <p className="text-lg md:text-xl text-[#475569] font-medium max-w-[600px] mx-auto mb-8">
          24/7 professional monitoring included in all paid plans. 7-day free trial, cancel anytime.
        </p>
        <a href="/download" className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#004F7B] text-white font-bold px-6 py-3 mb-7">Start 7-Day Free Trial</a>
        <img src="/homepage-v14.20261203/family-relaxing-together-at-home.webp" alt="Family spending time together at home" width="720" height="358" decoding="async" className="w-full max-w-[720px] mx-auto rounded-3xl mb-8 object-cover" />

        {/* B2C / B2B Toggle - white background */}
        <div className="inline-flex bg-white p-1.5 rounded-full shadow-[0_2px_8px_rgba(0,0,0,0.08)] border border-[#E2E8F0]">
          <button
            onClick={() => setMode("b2c")}
            className={cn(
              "flex items-center gap-2 px-6 md:px-8 py-3 rounded-full text-sm md:text-[15px] font-bold transition-all duration-300",
              mode === "b2c"
                ? "bg-[#004F7B] text-white shadow-[0_4px_10px_rgba(0,79,123,0.24)]"
                : "bg-transparent text-[#64748B] hover:text-[#0F172A]"
            )}
          >
            <User className="w-4 h-4" />
            Personal Plans
          </button>
          <button
            onClick={() => setMode("b2b")}
            className={cn(
              "flex items-center gap-2 px-6 md:px-8 py-3 rounded-full text-sm md:text-[15px] font-bold transition-all duration-300",
              mode === "b2b"
                ? "bg-[#004F7B] text-white shadow-[0_4px_10px_rgba(0,79,123,0.24)]"
                : "bg-transparent text-[#64748B] hover:text-[#0F172A]"
            )}
          >
            <Building2 className="w-4 h-4" />
            Enterprise Plans
          </button>
        </div>
      </section>

      {/* ─── Main Layout: Configurator + Summary ─── */}
      <section className="pricing-layout max-w-[1200px] mx-auto px-6 pb-24">
        <style>{`
          .pricing-layout { --pricing-fixed-header-height: 93px; }
          @media (max-width: 1279px) { .pricing-layout { --pricing-fixed-header-height: 78px; } }
          @media (max-width: 740px) { .pricing-layout { --pricing-fixed-header-height: 74px; } }
        `}</style>
        <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-10 items-start">

          {/* ─── LEFT: Configurator ─── */}
          <div className="flex flex-col gap-8">

            {/* Step 1: Coverage Type */}
            <StepBlock stepNum={1} title="Who is this plan for?">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <SelectCard
                  active={coverage === "individual"}
                  onClick={() => setCoverage("individual")}
                  icon={<User className="w-6 h-6 text-[#2E7D6F]" />}
                  title={mode === "b2b" ? "Employees Only" : "Just Me"}
                  description={mode === "b2b" ? "Covers your employees" : "Coverage for a single user."}
                />
                <SelectCard
                  active={coverage === "family"}
                  onClick={() => setCoverage("family")}
                  icon={<Users className="w-6 h-6 text-[#2E7D6F]" />}
                  title={mode === "b2b" ? "Employees + Families" : "My Family"}
                  description={mode === "b2b" ? "Each employee plus up to 5 loved ones, 6 people total per Family plan" : "You plus up to 5 loved ones, 6 people total."}
                />
              </div>
            </StepBlock>

            {/* Step 2: Plan Type */}
            <StepBlock id="pricing-plans" stepNum={planStepNum} title="Select your plan">
              <div className="grid grid-cols-1 gap-4">
                <SelectCard
                  active
                  icon={<Shield className="w-6 h-6 text-[#2E7D6F]" />}
                  title={mode === "b2b" ? "Essential Safety for Employers" : "Essential Safety"}
                  description="Critical health readings first, then panic, supported-device fall and crash alerts, and Family GPS on the Family plan. Supported devices, setup, permissions, connectivity and region determine feature availability."
                  badge={<span className="absolute -top-2.5 right-4 bg-[#2E7D6F] text-white text-[11px] font-bold px-2.5 py-1 rounded-full">Most Popular</span>}
                />
              </div>
            </StepBlock>

            {/* Step 3 (B2B only): Number of Employees */}
            {mode === "b2b" && (
              <StepBlock stepNum={licensesStepNum} title="Number of Employees">
                <div className="mt-2">
                  <div className="flex justify-between items-center mb-5">
                    <span className="text-[15px] font-semibold text-[#64748B]">Drag to adjust or type number:</span>
                  <input
                    type="number"
                    value={licenses}
                    min={2}
                    max={10000}
                    onChange={(e) => handleInputChange(e.target.value)}
                    className="w-[90px] px-3 py-2.5 text-lg font-bold border-2 border-[#E2E8F0] rounded-xl text-center text-[#0F172A] outline-none transition-colors focus:border-[#6ad990]"
                  />
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={500}
                    value={Math.min(licenses, 500)}
                    onChange={(e) => handleSliderChange(parseInt(e.target.value, 10))}
                    className="w-full accent-[#6ad990] h-2 rounded-full appearance-none cursor-pointer mb-6"
                    style={{
                      background: `linear-gradient(to right, #6ad990 ${((Math.min(licenses, 500) - 2) / 498) * 100}%, #E2E8F0 ${((Math.min(licenses, 500) - 2) / 498) * 100}%)`,
                    }}
                  />
                  <div className="flex gap-2 flex-wrap">
                    {QUICK_EMPLOYEE_COUNTS.map((count) => (
                      <button
                        key={count}
                        onClick={() => setLicenses(count)}
                        className="bg-[#F1F5F9] border border-transparent px-4 py-2 rounded-full text-[13px] font-semibold text-[#475569] cursor-pointer transition-all hover:bg-white hover:border-[#004F7B] hover:text-[#004F7B]"
                      >
                        {count}{count === 500 ? "+" : ""}
                      </button>
                    ))}
                  </div>
                </div>
              </StepBlock>
            )}

            {/* Step 3/4: Billing Duration */}
            <StepBlock stepNum={billingStepNum} title="Select Billing Duration">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <SelectCard
                  active={billing === "monthly"}
                  onClick={() => setBilling("monthly")}
                  icon={<Calendar className="w-6 h-6 text-[#2E7D6F]" />}
                  title="Monthly"
                  description="Pay as you go, cancel anytime."
                />
                <SelectCard
                  active={billing === "yearly"}
                  onClick={() => setBilling("yearly")}
                  icon={<CalendarCheck className="w-6 h-6 text-[#2E7D6F]" />}
                  title="Yearly"
                  description="Discounted yearly price, billed annually."
                />
              </div>
            </StepBlock>
          </div>

          {/* ─── RIGHT: Sticky Summary ─── */}
          <div ref={summaryRef} className={cn("lg:top-[calc(var(--public-fixed-header-height,var(--pricing-fixed-header-height))+16px)]", summaryFitsViewport && "lg:sticky")}>
            <div className="bg-white rounded-3xl p-8 shadow-[0_20px_40px_rgba(0,0,0,0.08)] border border-black/5">
              {/* Header */}
              <div className="flex justify-between items-center text-xs uppercase tracking-widest font-extrabold text-[#2E7D6F] mb-6">
                <span>{summaryTitle}</span>
                <span className="bg-[#F4FBF7] text-[#0F172A] px-2.5 py-1 rounded-lg text-xs font-extrabold">{planBadge}</span>
              </div>

              {/* Price */}
              <div className="mb-6">
                <div className={cn("font-extrabold text-[#0F172A] leading-none tracking-tighter", mode === "b2b" && calculated.displayPrice >= 10000 ? "text-[32px] md:text-[48px]" : "text-5xl md:text-[56px]")}>
                  {billing === "monthly" ? <MonthlyPrice plan={coverage} licenses={mode === "b2b" ? licenses : 1} precision /> : <AnnualPrice plan={coverage} licenses={mode === "b2b" ? licenses : 1} precision />}
                </div>
                {calculated.costPerUser && (
                  <div className="text-sm font-bold text-[#255044] mt-1">{calculated.costPerUser}</div>
                )}
                <div className="text-[15px] text-[#64748B] font-medium mt-2">{calculated.cycleLabel}</div>
                {billing === "monthly" && <OfferLabel className="block mt-2 text-[#004F7B]" />}
              </div>

              {/* Features */}
              <div className="py-6 border-t border-b border-[#E2E8F0] flex flex-col gap-3 mb-6">
                {features.map((feat, i) => (
                  <div key={i} className="flex items-start gap-3 text-sm font-medium text-[#334155]">
                    {feat === "Family GPS on the Family Plan" && coverage === "individual" ? <X className="w-4 h-4 text-[#64748B] mt-0.5 shrink-0" /> : <Check className="w-4 h-4 text-[#255044] mt-0.5 shrink-0" />}
                    {feat === "Family GPS on the Family Plan" ? <a className="underline underline-offset-4" href="/features/family-gps">{coverage === "family" ? "Family GPS included with the Family Plan" : "Family GPS requires the Family Plan"}</a> : <span>{feat}</span>}
                  </div>
                ))}
              </div>

              {/* Savings Row */}
              {billing === "yearly" && calculated.savings > 0 && (
                <div className="flex justify-between gap-3 text-[15px] font-bold text-[#166534] bg-[#DCFCE7] px-4 py-3 rounded-xl mb-6">
                  <span>Reduction from original yearly price</span>
                  <span className="shrink-0">{formatMoney(calculated.savings)}</span>
                </div>
              )}

              {/* CTA Buttons */}
              {mode === "b2c" && (
                <p className="pricing-summary-offer mb-4 text-sm text-[#475569]">
                  {billing === "monthly" ? <OfferLabel /> : "Discounted yearly price, billed annually."}
                  <span className="block mt-1">7-day free trial, cancel anytime.</span>
                </p>
              )}
              <button
                onClick={handleCheckout}
                className="w-full py-4.5 bg-[#004F7B] text-white border-none rounded-xl text-base font-bold cursor-pointer transition-all shadow-[0_4px_15px_rgba(0,79,123,0.24)] hover:translate-y-[-2px] hover:bg-[#003A5B] hover:shadow-[0_8px_20px_rgba(0,79,123,0.3)] flex justify-center items-center gap-2.5"
              >
                {mode === "b2c" ? "Choose this plan" : "Proceed with Payment"}
              </button>

              {mode === "b2b" && (
                <button
                  onClick={() => setIsQuoteModalOpen(true)}
                  className="w-full py-4 bg-transparent text-[#0F172A] border-2 border-[#E2E8F0] rounded-xl text-[15px] font-bold cursor-pointer transition-all mt-3 hover:border-[#0F172A] hover:bg-[#F8FAFC]"
                >
                  Customized Quotation
                </button>
              )}
              <p className="mt-5 text-xs leading-relaxed text-[#64748B]">
                24/7 professional monitoring is included in all paid plans. Features depend on supported devices, setup, permissions, connectivity, region, and third-party services. Escalation to 911 follows verification and the applicable response process. Delivery, escalation, dispatch, and arrival are not guaranteed. MySentry does not replace emergency services or medical advice. In an emergency, call 911 or local emergency services directly.
              </p>
            </div>
          </div>
        </div>
      </section>

      {mode === "b2c" && (
        <section id="pricing-plan-offers" className="pricing-offer-context max-w-[1200px] mx-auto px-6 pb-16" aria-labelledby="personal-plan-offers">
          <div className="text-center mb-8">
            <h2 id="personal-plan-offers" className="text-3xl font-bold text-[#0F172A]">Individual and Family plans</h2>
            <OfferLabel className="block mt-3 text-[#004F7B]" />
            <p className="mt-3 text-[#475569]">24/7 professional monitoring included in all paid plans. 7-day free trial, cancel anytime.</p>
          </div>

          <div className="pricing-plan-offers grid gap-6 md:grid-cols-2">
            {(["individual", "family"] as const).map((plan) => (
              <article key={plan} className="rounded-3xl border border-[#E2E8F0] bg-white p-6 md:p-8">
                <h3 className="text-2xl font-bold text-[#0F172A]">{plan === "individual" ? "Individual" : "Family"}</h3>
                <p className="mt-2 text-[#475569]">{plan === "individual" ? "Coverage for one person." : "You plus up to 5 loved ones, 6 people total."}</p>
                <div className="mt-6 space-y-4">
                  <div>
                    <p className="text-sm font-bold text-[#475569]">Monthly</p>
                    <p className="mt-1 text-2xl font-bold text-[#0F172A]"><MonthlyPrice plan={plan} /><span className="text-base font-medium">/month</span></p>
                    <OfferLabel className="block mt-1 text-[#004F7B]" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#475569]">Yearly</p>
                    <p className="mt-1 text-2xl font-bold text-[#0F172A]"><AnnualPrice plan={plan} /><span className="text-base font-medium">/year</span></p>
                    <p className="mt-1 text-sm text-[#475569]">Discounted yearly price, billed annually.</p>
                  </div>
                </div>
                <ul className="mt-6 space-y-3 text-sm text-[#334155]">
                  <li>Critical health readings and alerts on supported devices.</li>
                  <li>24/7 professional monitoring included.</li>
                  <li><a className="underline underline-offset-4" href="/features/family-gps">{plan === "family" ? "Family GPS included with the Family Plan." : "Family GPS requires the Family Plan."}</a></li>
                </ul>
                <p className="mt-5 text-xs text-[#64748B]">Features depend on supported devices, setup, permissions, connectivity and region.</p>
                <a href="/download" className="mt-6 inline-flex min-h-12 items-center justify-center rounded-xl bg-[#004F7B] px-6 py-3 font-bold text-white">Start 7-Day Free Trial</a>
              </article>
            ))}
          </div>

          <div id="pricing-offer-comparison" className="mt-12" aria-labelledby="personal-plan-comparison">
            <h2 id="personal-plan-comparison" className="text-2xl font-bold text-[#0F172A] mb-5">Compare personal plans</h2>
            <div className="offer-table-wrap overflow-x-auto rounded-2xl border border-[#E2E8F0]">
              <table className="w-full min-w-[560px] text-left text-sm text-[#334155]">
                <caption className="sr-only">Individual and Family monthly and yearly prices and included features</caption>
                <thead className="bg-[#F4FBF7] text-[#0F172A]">
                  <tr><th scope="col" className="p-4">Price or feature</th><th scope="col" className="p-4">Individual</th><th scope="col" className="p-4">Family</th></tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  <tr><th scope="row" className="p-4 font-semibold">Monthly price</th><td className="p-4"><MonthlyPrice plan="individual" />/month</td><td className="p-4"><MonthlyPrice plan="family" />/month</td></tr>
                  <tr><th scope="row" className="p-4 font-semibold">Yearly price</th><td className="p-4"><AnnualPrice plan="individual" />/year</td><td className="p-4"><AnnualPrice plan="family" />/year</td></tr>
                  <tr><th scope="row" className="p-4 font-semibold">People covered</th><td className="p-4">1 person</td><td className="p-4">You plus up to 5 loved ones, 6 people total</td></tr>
                  <tr><th scope="row" className="p-4 font-semibold">Critical health readings and alerts on supported devices</th><td className="p-4">Included</td><td className="p-4">Included</td></tr>
                  <tr><th scope="row" className="p-4 font-semibold">24/7 professional monitoring</th><td className="p-4">Included</td><td className="p-4">Included</td></tr>
                  <tr><th scope="row" className="p-4 font-semibold">Family GPS</th><td className="p-4">Not included</td><td className="p-4">Included with the Family Plan</td></tr>
                  <tr><th scope="row" className="p-4 font-semibold">Free trial</th><td className="p-4">7 days, cancel anytime</td><td className="p-4">7 days, cancel anytime</td></tr>
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-sm text-[#475569]"><OfferLabel />. Yearly prices are discounted and billed annually. Feature availability depends on supported devices, setup, permissions, connectivity and region.</p>
          </div>

          <div id="pricing-offer-faq" className="mt-12" aria-labelledby="personal-offer-faq">
            <h2 id="personal-offer-faq" className="text-2xl font-bold text-[#0F172A] mb-5">Plan and offer questions</h2>
            <div className="space-y-3">
              <details className="rounded-xl border border-[#E2E8F0] p-5">
                <summary className="min-h-11 cursor-pointer font-bold text-[#0F172A]">What are the monthly and yearly prices?</summary>
                <div className="mt-3 space-y-2 text-[#334155]">
                  <p>Individual: <MonthlyPrice plan="individual" />/month or <AnnualPrice plan="individual" />/year.</p>
                  <p>Family: <MonthlyPrice plan="family" />/month or <AnnualPrice plan="family" />/year.</p>
                  <p><OfferLabel />. Yearly prices are discounted and billed annually.</p>
                </div>
              </details>
              <details className="rounded-xl border border-[#E2E8F0] p-5">
                <summary className="min-h-11 cursor-pointer font-bold text-[#0F172A]">Is there a free trial?</summary>
                <p className="mt-3 text-[#334155]">7-day free trial, cancel anytime. 24/7 professional monitoring included in all paid plans.</p>
              </details>
              <details className="rounded-xl border border-[#E2E8F0] p-5">
                <summary className="min-h-11 cursor-pointer font-bold text-[#0F172A]">What is included in both paid plans?</summary>
                <p className="mt-3 text-[#334155]">Critical health readings and alerts on supported devices and 24/7 professional monitoring are included in all paid plans. Features depend on supported devices, setup, permissions, connectivity and region.</p>
              </details>
              <details className="rounded-xl border border-[#E2E8F0] p-5">
                <summary className="min-h-11 cursor-pointer font-bold text-[#0F172A]">Who does the Family Plan cover?</summary>
                <p className="mt-3 text-[#334155]">You plus up to 5 loved ones, 6 people total. Family GPS is included only with the Family Plan.</p>
              </details>
            </div>
          </div>

          <div id="pricing-offer-cta" className="mt-12 rounded-3xl bg-[#F4FBF7] border border-[#c4dfd0] p-7 md:p-10 text-center" aria-labelledby="personal-plan-trial">
            <h2 id="personal-plan-trial" className="text-2xl font-bold text-[#0F172A]">Start your 7-day free trial</h2>
            <OfferLabel className="block mt-3 text-[#004F7B]" />
            <p className="mt-3 text-[#334155]">Individual: <MonthlyPrice plan="individual" />/month or <AnnualPrice plan="individual" />/year.</p>
            <p className="mt-2 text-[#334155]">Family: <MonthlyPrice plan="family" />/month or <AnnualPrice plan="family" />/year.</p>
            <p className="mt-3 text-[#475569]">24/7 professional monitoring included in all paid plans. 7-day free trial, cancel anytime.</p>
            <a href="/download" className="mt-6 inline-flex min-h-12 items-center justify-center rounded-xl bg-[#004F7B] px-6 py-3 font-bold text-white">Start 7-Day Free Trial</a>
          </div>
        </section>
      )}

      <section className="max-w-[1200px] mx-auto px-6 pb-16" aria-label="Separate Ring offer">
        <div className="rounded-3xl bg-[#F4FBF7] border border-[#c4dfd0] p-7 md:p-10 grid md:grid-cols-[1fr_auto] items-center gap-6">
          <div><p className="text-sm font-bold text-[#004F7B]">SEPARATE RING OFFER</p><h2 className="text-2xl font-bold text-[#0F172A] mt-2">Ring: $4.99/month per device</h2><p className="text-[#334155] mt-3">Ring enrollment and billing are separate from Individual and Family service plans.</p></div>
          <a className="rounded-xl bg-[#004F7B] text-white px-6 py-4 font-bold text-center" href="https://ring.com/appstore/mysentry?q=mysen">Explore Ring offer</a>
        </div>
      </section>

      <section className="container py-10" aria-labelledby="pricing-gps-faq"><h2 id="pricing-gps-faq" className="text-2xl font-bold text-[#004F7B] mb-5">Family GPS and your plan</h2><details className="rounded-xl border p-5"><summary className="min-h-11 cursor-pointer font-bold">Which plan includes Family GPS?</summary><p className="mt-4 text-[#334155]">Family GPS requires the Family Plan, for you plus up to 5 loved ones, 6 people total. Only the Family Admin manages shared zones and assignments. An assigned child's available location is shared automatically, subject to phone permissions and connectivity. Detected place crossings do not activate Panic, emergency dispatch, monitoring or Ring cameras.</p><a className="inline-block py-3 text-[#004F7B] font-bold underline" href="/features/family-gps">See Family GPS setup and permissions ↗</a></details></section>

      {/* Demo Modal (for "Get Offer") */}
      <EmployerDemoModal
        isOpen={isDemoModalOpen}
        onClose={() => setIsDemoModalOpen(false)}
        planName={planBadge}
      />

      {/* Custom Quote Modal (for "Customized Quotation") */}
      <CustomQuoteModal
        isOpen={isQuoteModalOpen}
        onClose={() => setIsQuoteModalOpen(false)}
        defaultEmployees={licenses}
      />
    </Layout>
  );
}

/* ─── Sub-components ─── */

function StepBlock({ stepNum, title, children, id }: { stepNum: number; title: string; children: React.ReactNode; id?: string }) {
  return (
    <div id={id} className="scroll-mt-28 bg-white rounded-3xl p-8 shadow-[0_10px_30px_rgba(0,0,0,0.03)] border border-white/50">
      <h2 className="text-lg font-bold text-[#0F172A] mb-6 flex items-center gap-3">
        <span className="bg-[#DCFCE7] text-[#2E7D6F] w-7 h-7 rounded-full flex items-center justify-center text-sm font-extrabold">
          {stepNum}
        </span>
        {title}
      </h2>
      {children}
    </div>
  );
}

interface SelectCardProps {
  active?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  icon: React.ReactNode;
  title: string;
  description: string;
  badge?: React.ReactNode;
  titleClassName?: string;
}

function SelectCard({ active = false, disabled = false, onClick, icon, title, description, badge, titleClassName }: SelectCardProps) {
  return (
    <div
      onClick={disabled ? undefined : onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick && !disabled ? 0 : undefined}
      aria-pressed={onClick ? active : undefined}
      aria-disabled={disabled || undefined}
      onKeyDown={onClick && !disabled ? (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onClick();
        }
      } : undefined}
      className={cn(
        "relative border-2 rounded-2xl p-5 transition-all text-left",
        disabled
          ? "opacity-60 cursor-not-allowed bg-[#F8FAFC] border-[#E2E8F0]"
          : active
            ? "border-[#6ad990] bg-[#DCFCE7] cursor-pointer"
            : "border-[#E2E8F0] bg-white cursor-pointer hover:border-[#A7F3D0]"
      )}
    >
      {badge}
      <div className="mb-3">{icon}</div>
      <div className={cn("text-base font-bold text-[#0F172A] mb-1", titleClassName)}>{title}</div>
      <div className="text-[13px] text-[#64748B] leading-snug">{description}</div>
    </div>
  );
}
