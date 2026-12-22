import React, { Fragment } from "react";
import { REGULAR_MONTHLY, PROMOTIONAL_MONTHLY, MONTHLY_OFFER_LABEL, type MonthlyPlan } from "@shared/monthly-pricing";
import "../styles/monthly-offer.css";

function money(amount: number, precision: boolean): string {
  return "$" + amount.toLocaleString("en-US", { minimumFractionDigits: precision ? 2 : 0, maximumFractionDigits: precision ? 2 : 0 });
}

export function MonthlyPrice({ plan, licenses = 1, precision = false }: { plan: MonthlyPlan; licenses?: number; precision?: boolean }) {
  return <span className="mysentry-monthly-price">
    <del className="mysentry-regular-price" aria-label={`Regular price ${money(REGULAR_MONTHLY[plan] * licenses, precision)}`}>{money(REGULAR_MONTHLY[plan] * licenses, precision)}</del>{" "}
    <span className="mysentry-sale-price">{money(PROMOTIONAL_MONTHLY[plan] * licenses, precision)}</span>
  </span>;
}

export function OfferLabel({ className = "" }: { className?: string }) {
  return <span className={`mysentry-offer-label ${className}`.trim()}>{MONTHLY_OFFER_LABEL}</span>;
}

/** Only explicitly annotated pricing strings are rendered as offers. Never parse unrelated content or HTML. */
export function OfferText({ text }: { text: string }) {
  const expression = /\$(10|20)\/month \(regular \$(15|30)\/month; 33% off until December 31\)/g;
  const nodes = [];
  let start = 0;
  for (const match of Array.from(text.matchAll(expression))) {
    const index = match.index!;
    nodes.push(text.slice(start, index));
    nodes.push(<Fragment key={index}><MonthlyPrice plan={match[1] === "10" ? "individual" : "family"} />/month ({<OfferLabel />})</Fragment>);
    start = index + match[0].length;
  }
  nodes.push(text.slice(start));
  return <>{nodes}</>;
}
