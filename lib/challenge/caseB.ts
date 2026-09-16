export type CaseBBusinessModel = 'LCC'|'FSC';
export type CaseBAircraftId = 'A319'|'A320NEO'|'B738'|'A321NEO';

export const CASE_B = {
  id:'B' as const,
  title:'Fleet & Network Strategy',
  base:'ADB · İzmir Adnan Menderes',
  periods:['Q1','Q2','Q3','Q4'] as const,
  startingCashEur:45_000_000,
  startingOtp:83,
  startingCompletion:98.8,
  competitionMode:'FIXED' as const,
  minFleet:4,
  maxFleet:8,
  transitionCostPerAircraftEur:150_000,
  maxAdditionsPerWindow:2,
  transitionDelayQuarters:1,
  familyComplexityAnnualEur:500_000,
  defaultOperations:{scheduleBuffer:'Balanced',crewReserve:'Standard',maintenance:'Balanced'},
};

export const CASE_B_AIRCRAFT = [
  {id:'A319' as const,name:'Airbus A319',family:'AIRBUS_NB',allYSeats:144,fuelKgPerHour:2250,maintenanceEurPerHour:760,crewEurPerHour:520,annualFixedCostEur:2_400_000,turnaroundMin:35,rangeKm:6900,teaching:'Lower capacity limits exposure when demand is uncertain, but seat-level costs can be higher.'},
  {id:'A320NEO' as const,name:'Airbus A320neo',family:'AIRBUS_NB',allYSeats:186,fuelKgPerHour:2150,maintenanceEurPerHour:610,crewEurPerHour:540,annualFixedCostEur:4_300_000,turnaroundMin:35,rangeKm:6300,teaching:'Higher fixed commitment with strong variable efficiency. Its economics improve when utilisation is high.'},
  {id:'B738' as const,name:'Boeing 737-800',family:'BOEING_737',allYSeats:189,fuelKgPerHour:2450,maintenanceEurPerHour:690,crewEurPerHour:540,annualFixedCostEur:3_000_000,turnaroundMin:35,rangeKm:5600,teaching:'Lower fixed commitment than the A320neo, but with higher fuel and maintenance burden.'},
  {id:'A321NEO' as const,name:'Airbus A321neo',family:'AIRBUS_NB',allYSeats:230,fuelKgPerHour:2500,maintenanceEurPerHour:680,crewEurPerHour:590,annualFixedCostEur:5_000_000,turnaroundMin:40,rangeKm:7400,teaching:'High capacity can lower seat cost when demand supports it, but oversupply becomes expensive.'},
] as const;

export const CASE_B_STARTING_FLEET = [
  {tail:'TC-SAA',aircraftId:'A319' as const,condition:82},
  {tail:'TC-SAB',aircraftId:'A319' as const,condition:84},
  {tail:'TC-SAC',aircraftId:'A320NEO' as const,condition:88},
  {tail:'TC-SAD',aircraftId:'A320NEO' as const,condition:87},
  {tail:'TC-SAE',aircraftId:'B738' as const,condition:84},
  {tail:'TC-SAF',aircraftId:'B738' as const,condition:85},
] as const;

export const CASE_B_MARKETS = [
  {destination:'AYT',city:'Antalya',archetype:'Leisure Domestic',annualMarket:690000,referenceFare:58,referenceFrequency:14,distanceKm:360,blockTimeHours:1.05,startingActive:true,startingFare:59,startingFrequency:12},
  {destination:'SAW',city:'Istanbul Sabiha Gökçen',archetype:'Dense Domestic',annualMarket:1150000,referenceFare:57,referenceFrequency:28,distanceKm:340,blockTimeHours:1.10,startingActive:true,startingFare:58,startingFrequency:24},
  {destination:'IST',city:'Istanbul Airport',archetype:'Mixed / Business',annualMarket:920000,referenceFare:69,referenceFrequency:21,distanceKm:360,blockTimeHours:1.15,startingActive:true,startingFare:70,startingFrequency:18},
  {destination:'ESB',city:'Ankara',archetype:'Mixed / Business',annualMarket:610000,referenceFare:65,referenceFrequency:14,distanceKm:545,blockTimeHours:1.20,startingActive:true,startingFare:65,startingFrequency:12},
  {destination:'TZX',city:'Trabzon',archetype:'Regional / VFR',annualMarket:330000,referenceFare:82,referenceFrequency:8,distanceKm:1110,blockTimeHours:1.75,startingActive:false,startingFare:82,startingFrequency:0},
  {destination:'GZT',city:'Gaziantep',archetype:'Regional / VFR',annualMarket:285000,referenceFare:77,referenceFrequency:7,distanceKm:910,blockTimeHours:1.55,startingActive:false,startingFare:77,startingFrequency:0},
  {destination:'VIE',city:'Vienna',archetype:'Mixed / Business',annualMarket:290000,referenceFare:126,referenceFrequency:7,distanceKm:1390,blockTimeHours:2.35,startingActive:false,startingFare:126,startingFrequency:0},
  {destination:'BER',city:'Berlin',archetype:'European Leisure / VFR',annualMarket:315000,referenceFare:139,referenceFrequency:5,distanceKm:1900,blockTimeHours:2.90,startingActive:true,startingFare:140,startingFrequency:5},
  {destination:'AMS',city:'Amsterdam',archetype:'Mixed / Business',annualMarket:245000,referenceFare:151,referenceFrequency:4,distanceKm:2320,blockTimeHours:3.35,startingActive:false,startingFare:151,startingFrequency:0},
  {destination:'DUS',city:'Düsseldorf',archetype:'European Leisure / VFR',annualMarket:355000,referenceFare:145,referenceFrequency:5,distanceKm:2150,blockTimeHours:3.15,startingActive:false,startingFare:145,startingFrequency:0},
] as const;

export type CaseBFleetOrderAction = 'ADD'|'REMOVE';
export type CaseBFleetOrder = { action: CaseBFleetOrderAction; aircraftId: CaseBAircraftId; tail?: string };
export const CASE_B_RESTRUCTURING = {
  minFleet: 4,
  maxFleet: 8,
  maxNetAddsFromStart: 2,
  maxAdditionsPerWindow: 2,
  transitionCostPerAircraftEur: 150_000,
  effectiveNextQuarter: true,
  lastOrderQuarter: 'Q3' as const,
};
