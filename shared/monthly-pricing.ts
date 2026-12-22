/** Owner-authorized December 22, 2026 displayed monthly and annual offers. Ring billing is separate. */
export const REGULAR_MONTHLY = { individual: 15, family: 30 } as const;
export const PROMOTIONAL_MONTHLY = { individual: 10, family: 20 } as const;
export const REGULAR_ANNUAL = { individual: 144, family: 288 } as const;
export const ANNUAL_PRICES = { individual: 120, family: 240 } as const;
export const MONTHLY_OFFER_LABEL = "33% off until December 31";
export const MONTHLY_OFFER_DISPLAY_LABEL = `Monthly: ${MONTHLY_OFFER_LABEL}`;
export const MONTHLY_OFFER_YEAR = 2026;
export type MonthlyPlan = keyof typeof REGULAR_MONTHLY;
