/**
 * Challenge Training master integration registry.
 * This file is descriptive/validation metadata only. Frozen case engines remain
 * in their existing case-specific modules and are not recalibrated here.
 */
export const CHALLENGE_MASTER = {
  productVersion: "1.0",
  engineVersion: "1.0",
  scenarioVersion: "1.0",
  baseline: "CASES_A_D_FINAL_FROZEN",
  architecture: "ONE_ENGINE_DIFFERENT_MARKET_CONDITIONS",
  protectedModules: ["Practice", "Assessment"] as const,
  cases: {
    A: { status: "FINAL_FROZEN", stage: "Learn", route: "/challenge/a/play", base: "ESB", quarters: "Q2–Q3", competition: "FIXED" },
    B: { status: "FINAL_FROZEN", stage: "Grow", route: "/challenge/b/play", base: "ADB", quarters: "Q1–Q4", competition: "FIXED" },
    C: { status: "FINAL_FROZEN", stage: "Compete", route: "/challenge/c/play", base: "AYT", quarters: "Q1–Q4", competition: "REACTIVE" },
    D: { status: "FINAL_FROZEN", stage: "Recover", route: "/challenge/d/play", base: "SAW", quarters: "Q1–Q4", competition: "FIXED" },
  },
} as const;

export type ChallengeMasterCaseId = keyof typeof CHALLENGE_MASTER.cases;
