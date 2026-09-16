export type CaseCAircraftId='A320NEO'|'A321NEO';
export type CaseCCompetitorId='ASTRAEA'|'ARES'|'BOREAS';
export type CaseCImportance='LOW'|'MEDIUM'|'HIGH';

export const CASE_C={id:'C' as const,title:'Competitive Strategy',base:'AYT · Antalya',periods:['Q1','Q2','Q3','Q4'] as const,businessModel:'LCC' as const,competitionMode:'REACTIVE' as const,startingCashEur:40_000_000,startingOtp:82,startingCompletion:98.8,minFleet:6,maxFleet:6,fleetChangeAllowed:false,networkExpansionAllowed:true,defaultOperations:{scheduleBuffer:'Balanced',crewReserve:'Standard',maintenance:'Balanced'}};

export const CASE_C_AIRCRAFT={
 A320NEO:{id:'A320NEO' as const,name:'Airbus A320neo',seats:186,fuelKgPerHour:2150,maintenanceEurPerHour:610,crewEurPerHour:540,annualFixedCostEur:4_300_000,turnaroundMin:35},
 A321NEO:{id:'A321NEO' as const,name:'Airbus A321neo',seats:230,fuelKgPerHour:2500,maintenanceEurPerHour:680,crewEurPerHour:590,annualFixedCostEur:5_000_000,turnaroundMin:40},
};
export const CASE_C_STARTING_FLEET=[
 {tail:'TC-SCA',aircraftId:'A320NEO' as const,condition:86},{tail:'TC-SCB',aircraftId:'A320NEO' as const,condition:85},{tail:'TC-SCC',aircraftId:'A320NEO' as const,condition:87},{tail:'TC-SCD',aircraftId:'A320NEO' as const,condition:84},{tail:'TC-SCE',aircraftId:'A321NEO' as const,condition:86},{tail:'TC-SCF',aircraftId:'A321NEO' as const,condition:85},
] as const;

export const CASE_C_MARKETS=[
 {destination:'SAW',city:'Istanbul Sabiha Gökçen',archetype:'Dense Domestic',annualMarket:1_450_000,referenceFare:64,referenceFrequency:35,distanceKm:460,blockTimeHours:1.20,startingActive:true,startingFare:63,startingFrequency:28},
 {destination:'IST',city:'Istanbul Airport',archetype:'Mixed / Business',annualMarket:1_100_000,referenceFare:75,referenceFrequency:28,distanceKm:480,blockTimeHours:1.25,startingActive:true,startingFare:74,startingFrequency:21},
 {destination:'ADB',city:'Izmir',archetype:'Leisure Domestic',annualMarket:690_000,referenceFare:61,referenceFrequency:14,distanceKm:360,blockTimeHours:1.05,startingActive:true,startingFare:60,startingFrequency:14},
 {destination:'ESB',city:'Ankara',archetype:'Mixed / Business',annualMarket:650_000,referenceFare:66,referenceFrequency:14,distanceKm:405,blockTimeHours:1.10,startingActive:false,startingFare:66,startingFrequency:0},
 {destination:'VIE',city:'Vienna',archetype:'European Leisure / VFR',annualMarket:420_000,referenceFare:132,referenceFrequency:7,distanceKm:1700,blockTimeHours:2.55,startingActive:false,startingFare:132,startingFrequency:0},
 {destination:'BER',city:'Berlin',archetype:'European Leisure / VFR',annualMarket:620_000,referenceFare:143,referenceFrequency:10,distanceKm:2200,blockTimeHours:3.20,startingActive:true,startingFare:142,startingFrequency:7},
 {destination:'AMS',city:'Amsterdam',archetype:'European Leisure / VFR',annualMarket:470_000,referenceFare:154,referenceFrequency:7,distanceKm:2650,blockTimeHours:3.65,startingActive:false,startingFare:154,startingFrequency:0},
 {destination:'DUS',city:'Düsseldorf',archetype:'European Leisure / VFR',annualMarket:720_000,referenceFare:148,referenceFrequency:12,distanceKm:2480,blockTimeHours:3.40,startingActive:true,startingFare:147,startingFrequency:10},
] as const;

export const CASE_C_COMPETITORS=[
 {route:'SAW',id:'ARES' as const,name:'Ares Air',fare:62,frequency:35,importance:'HIGH' as const},{route:'SAW',id:'ASTRAEA' as const,name:'Astraea Airways',fare:66,frequency:28,importance:'MEDIUM' as const},
 {route:'IST',id:'ASTRAEA' as const,name:'Astraea Airways',fare:77,frequency:28,importance:'HIGH' as const},
 {route:'ADB',id:'ARES' as const,name:'Ares Air',fare:60,frequency:14,importance:'MEDIUM' as const},
 {route:'ESB',id:'BOREAS' as const,name:'Boreas Airlines',fare:67,frequency:14,importance:'MEDIUM' as const},
 {route:'VIE',id:'ASTRAEA' as const,name:'Astraea Airways',fare:134,frequency:7,importance:'MEDIUM' as const},
 {route:'BER',id:'ARES' as const,name:'Ares Air',fare:141,frequency:10,importance:'HIGH' as const},{route:'BER',id:'BOREAS' as const,name:'Boreas Airlines',fare:147,frequency:7,importance:'LOW' as const},
 {route:'AMS',id:'ASTRAEA' as const,name:'Astraea Airways',fare:157,frequency:7,importance:'MEDIUM' as const},
 {route:'DUS',id:'BOREAS' as const,name:'Boreas Airlines',fare:149,frequency:12,importance:'HIGH' as const},{route:'DUS',id:'ASTRAEA' as const,name:'Astraea Airways',fare:154,frequency:7,importance:'MEDIUM' as const},
] as const;

export const CASE_C_PERSONALITIES={
 ASTRAEA:{name:'Astraea Airways',label:'Disciplined',description:'Responds selectively, protects yield and defends strategically important markets.'},
 ARES:{name:'Ares Air',label:'Aggressive',description:'Responds strongly to major fare reductions and capacity expansion and can sustain pressure.'},
 BOREAS:{name:'Boreas Airlines',label:'Adaptive',description:'Especially likely to exploit capacity gaps, route withdrawals and pricing opportunities.'},
} as const;

// FINAL FROZEN: Case C passed lifecycle, competitor-behavior, and strategy-matrix audits.
// Do not recalibrate or alter Case C behavior except to correct a reproducible defect.
export const CASE_C_FREEZE={status:'FINAL_FROZEN' as const,version:'1.0',scope:'CHALLENGE_CASE_C_ONLY' as const};
