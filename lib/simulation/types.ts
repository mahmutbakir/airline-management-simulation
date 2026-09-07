export type BusinessModel = 'LCC'|'FSC';
export type BaseCode = 'IST'|'SAW'|'ESB'|'ADB'|'AYT';
export type GameMode = 'practice'|'assessment';

export type Tail = {
  reg:string;
  type:string;
  availableQuarter:number;
  leaseStartQuarter:number;
  returnQuarter?:number;
};

export type RouteDecision = {
  destination:string;
  domestic:boolean;
  tail:string;
  frequency:number;
  economyFare:number;
  businessFare?:number;
  ancillary?:'Low'|'Medium'|'High';
  serviceLevel?:'Basic'|'Standard'|'Premium';
  cabinMode?:'economy'|'balanced'|'premium'|'custom';
  customC?:number;
  customY?:number;
  status:'active'|'suspended';
};

export type OperationsState = {
  scheduleBuffer:'Lean'|'Balanced'|'High';
  crewReserve:'Lean'|'Standard'|'High';
  maintenance:'Cost-focused'|'Balanced'|'Reliability-focused';
};

export type RouteResult = {
  destination:string;
  passengers:number;
  capacity:number;
  loadFactor:number;
  businessLoadFactor?:number;
  economyLoadFactor?:number;
  revenue:number;
  directCost:number;
  allocatedFixedCost:number;
  contribution:number;
  operatingResult:number;
  belf:number;
  unservedDemand:number;
  rask:number;
  cask:number;
  totalCask?:number;
  yield?:number;
  expectedLoadFactor?:number;
  marketDemand?:number;
  costBreakdown?:{
    fuel:number;
    crew:number;
    airport:number;
    atc:number;
    maintenance:number;
    service:number;
    allocatedLease:number;
    allocatedFleetComplexity:number;
  };
};

export type QuarterResult = {
  quarter:number;
  eventName:string;
  revenue:number;
  operatingCost:number;
  operatingProfit:number;
  cash:number;
  costBreakdown?:{
    fuel:number;
    crew:number;
    airport:number;
    atc:number;
    maintenance:number;
    service:number;
    aircraftLease:number;
    fleetComplexity:number;
  };
  passengers:number;
  ask:number;
  loadFactor:number;
  cask:number;
  totalCask?:number;
  rask:number;
  yield?:number;
  otp:number;
  cancellationRate:number;
  customerScore:number;
  brandScore:number;
  strategicFit:number;
  financialScore:number;
  commercialScore:number;
  operationsScore:number;
  resilienceScore:number;
  finalQuarterScore:number;
  emergencyFinancingUsed:boolean;
  routeResults:RouteResult[];
  routeDecisions?:Record<string,RouteDecision>;
  modelBenefitPct?:number;
  serviceDemandEffectPct?:number;
  premiumFareEffectPct?:number;
  cashStatus?:'Healthy'|'Caution'|'Critical';
  cashMessage?:string;
  decisionFeedback?:{
    good:string[];
    bad:string[];
  };
};

export type JournalEntry = {
  quarter:number;
  mainDecision:string;
  reflection:string;
};

export type GameState = {
  airlineName:string;
  businessModel:BusinessModel|null;
  base:BaseCode|null;
  quarter:number;
  cash:number;
  tails:Tail[];
  routes:Record<string,RouteDecision>;
  operations:OperationsState;
  currentTab:'domestic'|'international';
  setupComplete:boolean;
  brandScore:number;
  customerScore:number;
  emergencyFinancingCount:number;
  results:QuarterResult[];
  journals:JournalEntry[];
  finalScore?:number;
  eventOrder?:string[];
};

export const initialGameState:GameState={
  airlineName:'', businessModel:null, base:null, quarter:1, cash:50_000_000,
  tails:[], routes:{}, currentTab:'domestic', setupComplete:false,
  operations:{scheduleBuffer:'Balanced',crewReserve:'Standard',maintenance:'Balanced'},
  brandScore:50, customerScore:70, emergencyFinancingCount:0, results:[], journals:[]
};
