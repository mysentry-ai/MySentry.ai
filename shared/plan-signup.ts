export type SignupPlanType = "individual" | "family";
export type SignupBillingCycle = "monthly" | "yearly";

export const PLAN_SIGNUP_UUIDS: Record<SignupPlanType, Record<SignupBillingCycle, string>> = {
  individual: {
    monthly: "550e8400-e29b-41d4-a716-446655440001",
    yearly: "550e8400-e29b-41d4-a716-446655440002",
  },
  family: {
    monthly: "550e8400-e29b-41d4-a716-446655440003",
    yearly: "550e8400-e29b-41d4-a716-446655440004",
  },
};

export function getPlanSignupUrl(plan: SignupPlanType, billing: SignupBillingCycle): string {
  return `https://dashboard.mysentry.ai/website-auth/create-account?plan=${PLAN_SIGNUP_UUIDS[plan][billing]}`;
}

// General trial CTAs use this destination; designated pricing cards keep their own plans.
export const FREE_TRIAL_SIGNUP_URL = getPlanSignupUrl("family", "monthly");
