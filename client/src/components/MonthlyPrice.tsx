import React, { Fragment } from "react";
import { REGULAR_MONTHLY, REGULAR_ANNUAL, ANNUAL_PRICES, MONTHLY_OFFER_DISPLAY_LABEL, type MonthlyPlan } from "@shared/monthly-pricing";
import { currentPlanPriceHtml } from "@shared/monthly-pricing-html";
import "../styles/monthly-offer.css";

function money(amount: number, precision: boolean): string {
  return "$" + amount.toLocaleString("en-US", { minimumFractionDigits: precision ? 2 : 0, maximumFractionDigits: precision ? 2 : 0 });
}

export function MonthlyPrice({ plan, licenses = 1, precision = false }: { plan: MonthlyPlan; licenses?: number; precision?: boolean }) {
  return <span className="mysentry-monthly-price" data-pricing-cycle="monthly">
    <span className="mysentry-current-price">{money(REGULAR_MONTHLY[plan] * licenses, precision)}</span>
  </span>;
}

export function AnnualPrice({ plan, licenses = 1, precision = false }: { plan: MonthlyPlan; licenses?: number; precision?: boolean }) {
  return <span className="mysentry-annual-price" data-pricing-cycle="yearly">
    <del className="mysentry-regular-price mysentry-annual-regular" aria-label={`Twelve months at the monthly price ${money(REGULAR_ANNUAL[plan] * licenses, precision)}`}>{money(REGULAR_ANNUAL[plan] * licenses, precision)}</del>{" "}
    <span className="mysentry-sale-price mysentry-annual-sale">{money(ANNUAL_PRICES[plan] * licenses, precision)}</span>
  </span>;
}

export function OfferLabel({ className = "" }: { className?: string }) {
  return <span className={`mysentry-offer-label ${className}`.trim()}>{MONTHLY_OFFER_DISPLAY_LABEL}</span>;
}

/** Fixed current marketing copy only; amount-only checkout helpers remain unchanged. */
export function CurrentPlanPrice({ plan }: { plan: MonthlyPlan }) {
  return <span dangerouslySetInnerHTML={{ __html: currentPlanPriceHtml(plan) }} />;
}

export function PricingOfferBanner({ className = "" }: { className?: string }) {
  return <div className={`mysentry-pricing-offer ${className}`.trim()} aria-label="Current plan prices and annual savings">
    <OfferLabel />
    <p><CurrentPlanPrice plan="individual" /></p>
    <p><CurrentPlanPrice plan="family" /></p>
    <a href="/pricing">View plans</a>
  </div>;
}

/** Normalize only explicitly annotated historical prices. Never parse unrelated content or HTML. */
export function OfferText({ text }: { text: string }) {
  const expression = /\$(10|20)\/month \(regular \$(15|30)\/month; 33% off until December 31\)|\$(120|240)\/year \(regular \$(144|288)\/year\)/g;
  const nodes = [];
  let start = 0;
  for (const match of Array.from(text.matchAll(expression))) {
    const index = match.index!;
    nodes.push(text.slice(start, index));
    nodes.push(match[3]
      ? <Fragment key={index}><AnnualPrice plan={match[3] === "120" ? "individual" : "family"} />/year (<OfferLabel />)</Fragment>
      : <Fragment key={index}><MonthlyPrice plan={match[1] === "10" ? "individual" : "family"} />/month</Fragment>);
    start = index + match[0].length;
  }
  nodes.push(text.slice(start));
  return <>{nodes}</>;
}
