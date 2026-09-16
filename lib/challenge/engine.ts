import { CASE_A, CASE_A_AIRCRAFT, CASE_A_MARKETS, type CaseAAircraftId, type CaseABusinessModel } from './caseA';

export type ScheduleBuffer = 'Lean'|'Balanced'|'High';
export type CrewReserve = 'Lean'|'Standard'|'High';
export type Maintenance = 'Cost-focused'|'Balanced'|'Reliability-focused';
export type Ancillary = 'Low'|'Medium'|'High';
export type CaseARoutePlan = {active:boolean;fare:number;assignments:number[]};

const WEEKS=13, FUEL_EUR_KG=.78, OUTSIDE_UTILITY=-.50;
const FOI_ANNUAL_BASE=2_000_000, FOI_ANNUAL_PER_AIRCRAFT=550_000;
const CORPORATE_ANNUAL_BASE=2_200_000, CORPORATE_ANNUAL_PER_AIRCRAFT=150_000;
const ANCILLARY={Low:11,Medium:14,High:17} as const;
const ANC_UTILITY={Low:.03,Medium:0,High:-.05} as const;
const RESERVE_CREW_PER_AIRCRAFT={Lean:0,Standard:35_000,High:85_000} as const;
const CREW_OTP={Lean:-2,Standard:0,High:2} as const;
const BUFFER_OTP={Lean:-3,Balanced:0,High:2} as const;
const BUFFER_WEEKLY={Lean:87.7,Balanced:83.1,High:77.3} as const;
const MAINT_MULT={'Cost-focused':.88,Balanced:1,'Reliability-focused':1.12} as const;
const MAINT_COND={'Cost-focused':-3,Balanced:0,'Reliability-focused':2} as const;
const MAINT_COMPLETION={'Cost-focused':-.3,Balanced:0,'Reliability-focused':.2} as const;
const AIRPORT:Record<string,{pax:number;movement:number}>={ESB:{pax:6,movement:250},AYT:{pax:7,movement:275},ADB:{pax:6.5,movement:250},TZX:{pax:5.5,movement:225},GZT:{pax:5.5,movement:225},SAW:{pax:9.5,movement:375},VIE:{pax:13.5,movement:475},BER:{pax:14,movement:500},DUS:{pax:13,movement:475}};
const DIST:Record<string,number>={AYT:405,ADB:520,TZX:595,GZT:530,SAW:350,VIE:1600,BER:2040,DUS:2370};
const ARCH:Record<string,{bp:number;bf:number;season:number;premium:number;lcc:number;fsc:number}>={
 'Leisure Domestic':{bp:-2.6,bf:.45,season:.24,premium:.05,lcc:.05,fsc:0},
 'Dense Domestic':{bp:-1.9,bf:.70,season:.25,premium:.08,lcc:.03,fsc:.03},
 'Regional / VFR':{bp:-1.9,bf:.40,season:.25,premium:.04,lcc:.02,fsc:.02},
 'Mixed / Business':{bp:-1.5,bf:.80,season:.26,premium:.12,lcc:-.03,fsc:.08},
 'European Leisure / VFR':{bp:-2.3,bf:.30,season:.26,premium:.07,lcc:.04,fsc:.02},
};
const COMP_FREQ:Record<'Q2'|'Q3',Record<string,number>>={
 Q2:{AYT:16,ADB:14,TZX:8,GZT:8,SAW:32,VIE:7,BER:5,DUS:5},
 Q3:{AYT:21,ADB:16,TZX:10,GZT:9,SAW:30,VIE:7,BER:7,DUS:7},
};
const Q3_SEASON:Record<string,number>={'Leisure Domestic':.32,'Dense Domestic':.24,'Regional / VFR':.27,'Mixed / Business':.25,'European Leisure / VFR':.34};
const clamp=(n:number,a:number,b:number)=>Math.min(b,Math.max(a,n));
const relUtility=(otp:number)=>clamp(.02*(otp-82),-.25,.20);
const pressureEffect=(p:number)=>p<=85?0:p<=92?-1:p<=97?-3:-6;

export type CaseARouteResult={destination:string;fare:number;frequency:number;marketShare:number;quarterMarket:number;desiredPax:number;carriedPax:number;spill:number;loadFactor:number|null;revenue:number;directCost:number;contribution:number;rask:number|null;directCask:number|null;completedAsk:number;rpk:number};
export type CaseAQuarterResult={quarter:'Q2'|'Q3';otp:number;completion:number;openingCash:number;closingCash:number;revenue:number;operatingCost:number;operatingProfit:number;operatingMargin:number|null;loadFactor:number|null;rask:number|null;cask:number|null;completedAsk:number;rpk:number;fixedAircraftCost:number;reserveCrewCost:number;flightOperationsInfrastructureCost:number;corporateCost:number;networkSupportCost:number;routes:CaseARouteResult[];tailConditionClose:number[];maxSchedulePressure:number;financialStatus:'Profitable'|'Loss-making'|'Financially unsustainable'};

export type CaseAQuarterInput={aircraftId:CaseAAircraftId;businessModel:CaseABusinessModel;plans:Record<string,CaseARoutePlan>;buffer:ScheduleBuffer;crewReserve:CrewReserve;maintenance:Maintenance;ancillary:Ancillary;openingCash?:number;openingConditions?:number[];perceivedOtp?:number};

function processCaseAQuarter(quarter:'Q2'|'Q3',input:CaseAQuarterInput):CaseAQuarterResult{
 const aircraft=CASE_A_AIRCRAFT.find(a=>a.id===input.aircraftId)!;
 const conditions=input.openingConditions??Array(6).fill(CASE_A.startingCondition);
 const tailUsage=Array.from({length:6},(_,t)=>CASE_A_MARKETS.reduce((s,m)=>s+(input.plans[m.destination]?.active?(input.plans[m.destination].assignments[t]||0)*2*(m.blockTimeHours+aircraft.turnaroundMin/60):0),0));
 const pressure=Math.max(...tailUsage.map(x=>100*x/BUFFER_WEEKLY[input.buffer]));
 const avgCond=conditions.reduce((a,b)=>a+b,0)/conditions.length;
 const otp=clamp(85+BUFFER_OTP[input.buffer]+CREW_OTP[input.crewReserve]+.2*(avgCond-85)+pressureEffect(pressure),60,96);
 const completion=clamp(99.2-.12*Math.max(0,80-avgCond)-.08*Math.max(0,pressure-90)+MAINT_COMPLETION[input.maintenance],94,99.8)/100;
 const perceivedOtp=input.perceivedOtp??CASE_A.initialOtp;
 const seatsTotal=input.businessModel==='LCC'?aircraft.allYSeats:(input.aircraftId==='A320NEO'?170:173);
 const cSeats=input.businessModel==='FSC'?20:0;
 const ySeats=input.businessModel==='LCC'?aircraft.allYSeats:(input.aircraftId==='A320NEO'?150:153);
 const routes:CaseARouteResult[]=[];
 for(const m of CASE_A_MARKETS){
  const p=input.plans[m.destination]; const freq=p?.active?p.assignments.reduce((a,b)=>a+b,0):0; if(!p?.active||freq<=0) continue;
  const a=ARCH[m.archetype]; const compFreq=COMP_FREQ[quarter][m.destination]??m.competitorFrequency;
  const studentU=a.bp*Math.log(p.fare/m.referenceFare)+a.bf*Math.log((freq+1)/(m.referenceFrequency+1))+(input.businessModel==='LCC'?a.lcc:a.fsc)+ANC_UTILITY[input.ancillary]+relUtility(perceivedOtp);
  const compU=a.bp*Math.log(m.competitorFare/m.referenceFare)+a.bf*Math.log((compFreq+1)/(m.referenceFrequency+1))+relUtility(85);
  const es=Math.exp(studentU),ec=Math.exp(compU),eo=Math.exp(OUTSIDE_UTILITY); const share=es/(es+ec+eo);
  const season=quarter==='Q2'?a.season:Q3_SEASON[m.archetype]; const quarterMarket=m.annualMarket*season; const desired=quarterMarket*share;
  const scheduledSectors=freq*2*WEEKS; const completedSectors=scheduledSectors*completion;
  const cCapacity=cSeats*completedSectors, yCapacity=ySeats*completedSectors;
  let carriedC=0,carriedY=0,downgraded=0;
  if(input.businessModel==='FSC'){
   const desiredC=desired*a.premium,desiredY=desired-desiredC; carriedC=Math.min(desiredC,cCapacity); carriedY=Math.min(desiredY,yCapacity); downgraded=Math.min(Math.max(0,desiredC-carriedC),Math.max(0,yCapacity-carriedY));
  } else carriedY=Math.min(desired,yCapacity);
  const carried=carriedC+carriedY+downgraded; const spill=Math.max(0,desired-carried); const available=seatsTotal*completedSectors;
  const paxRevenue=carriedY*p.fare+downgraded*p.fare+carriedC*p.fare*1.75; const ancillaryRevenue=carried*ANCILLARY[input.ancillary]; const revenue=paxRevenue+ancillaryRevenue;
  const completedBlock=completedSectors*m.blockTimeHours; const fuel=completedBlock*aircraft.fuelKgPerHour*FUEL_EUR_KG; const crew=completedBlock*aircraft.crewEurPerHour; const maint=completedBlock*aircraft.maintenanceEurPerHour*MAINT_MULT[input.maintenance];
  const ap=AIRPORT[m.destination]; const distance=DIST[m.destination]; const movement=completedSectors*(AIRPORT.ESB.movement+ap.movement); const international=['VIE','BER','DUS'].includes(m.destination); const passengerAirport=carried*(AIRPORT.ESB.pax+ap.pax+(international?5:0)); const atc=completedSectors*(250+.55*distance); const handling=completedSectors*(international?220:120); const service=carried*(international?12:9); const premiumService=carriedC*(international?20:12);
  const scheduledSeats=seatsTotal*scheduledSectors; const cancelledExposure=Math.max(0,scheduledSeats-available)*(desired/Math.max(scheduledSeats,1)); const disruption=cancelledExposure*35;
  const direct=fuel+crew+maint+movement+passengerAirport+atc+handling+service+premiumService+disruption; const ask=available*distance; const rpk=carried*distance;
  routes.push({destination:m.destination,fare:p.fare,frequency:freq,marketShare:share,quarterMarket,desiredPax:desired,carriedPax:carried,spill,loadFactor:available>0?carried/available:null,revenue,directCost:direct,contribution:revenue-direct,rask:ask>0?revenue/ask:null,directCask:ask>0?direct/ask:null,completedAsk:ask,rpk});
 }
 const revenue=routes.reduce((s,r)=>s+r.revenue,0), direct=routes.reduce((s,r)=>s+r.directCost,0), ask=routes.reduce((s,r)=>s+r.completedAsk,0),rpk=routes.reduce((s,r)=>s+r.rpk,0);
 const fixedAircraftCost=6*aircraft.annualFixedCostEur/4, reserveCrewCost=6*RESERVE_CREW_PER_AIRCRAFT[input.crewReserve], flightOperationsInfrastructureCost=(FOI_ANNUAL_BASE+FOI_ANNUAL_PER_AIRCRAFT*6)/4, corporateCost=(CORPORATE_ANNUAL_BASE+CORPORATE_ANNUAL_PER_AIRCRAFT*6)/4, networkSupportCost=routes.length*60000, operatingCost=direct+fixedAircraftCost+reserveCrewCost+flightOperationsInfrastructureCost+corporateCost+networkSupportCost, operatingProfit=revenue-operatingCost, openingCash=input.openingCash??CASE_A.startingCashEur, closingCash=openingCash+operatingProfit;
 const tailConditionClose=conditions.map((c,i)=>clamp(c+MAINT_COND[input.maintenance]-Math.min(3,2*((tailUsage[i]*WEEKS)/(900))),0,100));
 return {quarter,otp,completion:completion*100,openingCash,closingCash,revenue,operatingCost,operatingProfit,operatingMargin:revenue?operatingProfit/revenue:null,loadFactor:ask?rpk/ask:null,rask:ask?revenue/ask:null,cask:ask?operatingCost/ask:null,completedAsk:ask,rpk,fixedAircraftCost,reserveCrewCost,flightOperationsInfrastructureCost,corporateCost,networkSupportCost,routes,tailConditionClose,maxSchedulePressure:pressure,financialStatus:closingCash<0?'Financially unsustainable':operatingProfit>=0?'Profitable':'Loss-making'};
}

export function processCaseAQ2(input:CaseAQuarterInput):CaseAQuarterResult{return processCaseAQuarter('Q2',input)}
export function processCaseAQ3(input:CaseAQuarterInput):CaseAQuarterResult{return processCaseAQuarter('Q3',input)}
