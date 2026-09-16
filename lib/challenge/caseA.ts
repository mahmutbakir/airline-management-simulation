export type CaseAAircraftId = "A320NEO" | "B738";
export type CaseABusinessModel = "LCC" | "FSC";

export const CASE_A = {
  id: "A" as const,
  title: "Foundations of Airline Economics",
  base: "ESB · Ankara Esenboğa",
  periods: ["Q2", "Q3"] as const,
  startingCashEur: 35_000_000,
  fleetSize: 6,
  startingCondition: 88,
  initialOtp: 85,
  initialCompletion: 99.0,
  competitionMode: "FIXED" as const,
  defaultOperations: {
    scheduleBuffer: "Balanced",
    crewReserve: "Standard",
    maintenance: "Balanced",
  },
};

export const CASE_A_AIRCRAFT = [
  {
    id: "A320NEO" as const,
    name: "Airbus A320neo",
    allYSeats: 186,
    fscDefault: "20C / 150Y",
    fuelKgPerHour: 2150,
    maintenanceEurPerHour: 610,
    crewEurPerHour: 540,
    annualFixedCostEur: 4_300_000,
    turnaroundMin: 35,
    teaching: "Higher fixed commitment with stronger fuel efficiency. Case A lets you compare this against the lower-fixed-cost B737-800 without introducing mixed-fleet optimisation.",
  },
  {
    id: "B738" as const,
    name: "Boeing 737-800",
    allYSeats: 189,
    fscDefault: "20C / 153Y",
    fuelKgPerHour: 2450,
    maintenanceEurPerHour: 690,
    crewEurPerHour: 540,
    annualFixedCostEur: 3_000_000,
    turnaroundMin: 35,
    teaching: "Lower fixed commitment but higher fuel and maintenance burden. Case A uses it as the alternative standard narrow-body.",
  },
] as const;

export const CASE_A_MARKETS = [
  { destination:"AYT", city:"Antalya", archetype:"Leisure Domestic", annualMarket:760000, referenceFare:64, referenceFrequency:14, competitor:"Ares Air", competitorFare:63, competitorFrequency:16, blockTimeHours:1.10 },
  { destination:"ADB", city:"İzmir", archetype:"Leisure Domestic", annualMarket:620000, referenceFare:67, referenceFrequency:12, competitor:"Boreas Airlines", competitorFare:68, competitorFrequency:14, blockTimeHours:1.10 },
  { destination:"TZX", city:"Trabzon", archetype:"Regional / VFR", annualMarket:410000, referenceFare:76, referenceFrequency:10, competitor:"Boreas Airlines", competitorFare:77, competitorFrequency:8, blockTimeHours:1.45 },
  { destination:"GZT", city:"Gaziantep", archetype:"Regional / VFR", annualMarket:360000, referenceFare:72, referenceFrequency:10, competitor:"Ares Air", competitorFare:71, competitorFrequency:8, blockTimeHours:1.45 },
  { destination:"SAW", city:"Istanbul Sabiha Gökçen", archetype:"Dense Domestic", annualMarket:1200000, referenceFare:61, referenceFrequency:28, competitor:"Ares Air", competitorFare:60, competitorFrequency:32, blockTimeHours:1.05 },
  { destination:"VIE", city:"Vienna", archetype:"Mixed / Business", annualMarket:310000, referenceFare:128, referenceFrequency:7, competitor:"Astraea Airways", competitorFare:131, competitorFrequency:7, blockTimeHours:2.25 },
  { destination:"BER", city:"Berlin", archetype:"European Leisure / VFR", annualMarket:280000, referenceFare:136, referenceFrequency:5, competitor:"Astraea Airways", competitorFare:138, competitorFrequency:5, blockTimeHours:3.00 },
  { destination:"DUS", city:"Düsseldorf", archetype:"European Leisure / VFR", annualMarket:300000, referenceFare:142, referenceFrequency:5, competitor:"Boreas Airlines", competitorFare:144, competitorFrequency:5, blockTimeHours:3.45 },
] as const;
