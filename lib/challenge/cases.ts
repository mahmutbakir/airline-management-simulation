export type ChallengeCaseId = "A" | "B" | "C" | "D";

export type ChallengeCaseSummary = {
  id: ChallengeCaseId;
  title: string;
  subtitle: string;
  base: string;
  quarters: number;
  focus: string;
  competition: string;
  businessModel: string;
  description: string;
  learning: string[];
};

// Challenge-only UI registry. This file is intentionally separate from
// lib/simulation so Practice and Assessment behavior remains untouched.
export const CHALLENGE_CASES: readonly ChallengeCaseSummary[] = [
  {
    id: "A",
    title: "Foundations of Airline Economics",
    subtitle: "Learn",
    base: "ESB · Ankara Esenboğa",
    quarters: 2,
    focus: "Route economics, fare, frequency and basic costs",
    competition: "Fixed competition",
    businessModel: "Your decision · LCC or FSC",
    description: "Build a commercially viable airline operation by balancing demand, pricing, frequency, capacity, aircraft utilisation and operating economics.",
    learning: ["Demand and market selection", "Fare and frequency trade-offs", "Capacity and utilisation", "RASK, CASK and route economics"],
  },
  {
    id: "B",
    title: "Fleet & Network Strategy",
    subtitle: "Grow",
    base: "ADB · İzmir Adnan Menderes",
    quarters: 4,
    focus: "Fleet, gauge, utilisation and network allocation",
    competition: "Fixed competition",
    businessModel: "Your decision · LCC or FSC",
    description: "Manage growth by matching aircraft, capacity and network choices to market opportunities while maintaining a viable cost structure.",
    learning: ["Fleet and gauge decisions", "Network portfolio design", "Capacity allocation", "Growth and cost discipline"],
  },
  {
    id: "C",
    title: "Competitive Strategy",
    subtitle: "Compete",
    base: "AYT · Antalya",
    quarters: 4,
    focus: "Fare, frequency, market share and competitor response",
    competition: "Reactive competition",
    businessModel: "Predetermined · LCC",
    description: "Compete in a dynamic leisure market where rival airlines respond to your commercial and capacity decisions across successive quarters.",
    learning: ["Competitive positioning", "Fare and frequency response", "Market-share dynamics", "Commercial discipline under rivalry"],
  },
  {
    id: "D",
    title: "Airline Turnaround",
    subtitle: "Recover",
    base: "SAW · Istanbul Sabiha Gökçen",
    quarters: 4,
    focus: "Liquidity, operations and financial recovery",
    competition: "Fixed competition",
    businessModel: "Predetermined · LCC",
    description: "Take control of an airline under pressure and restore operational and financial health without relying on artificial case-specific economics.",
    learning: ["Turnaround diagnosis", "Cash and cost discipline", "Operational recovery", "Multi-quarter strategic trade-offs"],
  },
] as const;

export function getChallengeCase(id: string) {
  return CHALLENGE_CASES.find((item) => item.id === id.toUpperCase());
}
