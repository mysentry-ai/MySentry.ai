/** Owner-authorized standard subscription prices. Ring billing is separate. */
export const REGULAR_MONTHLY = { individual: 15, family: 30 } as const;
export const ANNUAL_DISCOUNT = 0.2;
export const REGULAR_ANNUAL = {
  individual: REGULAR_MONTHLY.individual * 12,
  family: REGULAR_MONTHLY.family * 12,
} as const;
export const ANNUAL_PRICES = {
  individual: REGULAR_ANNUAL.individual * (1 - ANNUAL_DISCOUNT),
  family: REGULAR_ANNUAL.family * (1 - ANNUAL_DISCOUNT),
} as const;
// Compatibility exports for existing consumers. There is no monthly promotion.
export const PROMOTIONAL_MONTHLY = REGULAR_MONTHLY;
export const MONTHLY_OFFER_LABEL = "Save 20% with annual billing";
export const MONTHLY_OFFER_DISPLAY_LABEL = MONTHLY_OFFER_LABEL;
export const MONTHLY_OFFER_YEAR = 2027;
export type MonthlyPlan = keyof typeof REGULAR_MONTHLY;
