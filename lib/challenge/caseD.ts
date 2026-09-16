export type CaseDRoute = {
  id:string; destination:string; archetype:string; distanceKm:number; blockHours:number;
  startingFare:number; startingRt:number; referenceFare:number; referenceRt:number;
  annualMarket:number; competitor:string; competitorFare:number; competitorRt:number;
};

export const CASE_D = {
  id:"D" as const,
  title:"Airline Turnaround",
  base:"SAW",
  quarters:[1,2,3,4] as const,
  businessModel:"LCC" as const,
  competition:"FIXED" as const,
  openingCash:12_000_000,
  openingOtp:0.72,
  openingCompletion:0.968,
  startingOperations:{buffer:"Lean",crewReserve:"Lean",maintenance:"Cost-focused"} as const,
  fleet:[
    {tail:"TC-SMA",type:"B737-800",condition:68},
    {tail:"TC-SMB",type:"B737-800",condition:71},
    {tail:"TC-SMC",type:"B737-800",condition:73},
    {tail:"TC-SMD",type:"B737-800",condition:69},
    {tail:"TC-SME",type:"B737-800",condition:76},
    {tail:"TC-SMF",type:"B737-800",condition:72},
  ],
  fleetRules:{min:4,max:7,maxAdditional:1,type:"B737-800",transitionDelayQuarters:1},
  routes:[
    {id:"SAW-AYT",destination:"AYT",archetype:"Dense Domestic",distanceKm:460,blockHours:1.20,startingFare:63,startingRt:35,referenceFare:62,referenceRt:35,annualMarket:1_350_000,competitor:"Ares Air",competitorFare:61,competitorRt:42},
    {id:"SAW-ADB",destination:"ADB",archetype:"Dense Domestic",distanceKm:340,blockHours:1.10,startingFare:59,startingRt:28,referenceFare:59,referenceRt:28,annualMarket:1_000_000,competitor:"Ares Air",competitorFare:58,competitorRt:35},
    {id:"SAW-TZX",destination:"TZX",archetype:"Regional/VFR",distanceKm:880,blockHours:1.45,startingFare:78,startingRt:21,referenceFare:80,referenceRt:14,annualMarket:522_000,competitor:"Boreas Airlines",competitorFare:81,competitorRt:14},
    {id:"SAW-GZT",destination:"GZT",archetype:"Regional/VFR",distanceKm:850,blockHours:1.45,startingFare:74,startingRt:28,referenceFare:75,referenceRt:21,annualMarket:906_000,competitor:"Astraea Airways",competitorFare:76,competitorRt:21},
    {id:"SAW-VIE",destination:"VIE",archetype:"European Leisure/VFR",distanceKm:1280,blockHours:2.25,startingFare:119,startingRt:14,referenceFare:123,referenceRt:10,annualMarket:372_000,competitor:"Astraea Airways",competitorFare:126,competitorRt:10},
  ] as CaseDRoute[],
} as const;

export const CASE_D_FREEZE = "FINAL_FROZEN_V1_0" as const;
