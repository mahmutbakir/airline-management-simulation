import {CASE_C,CASE_C_AIRCRAFT,CASE_C_MARKETS,CASE_C_STARTING_FLEET} from './caseC';
import {initialCaseCCompetitorState,reactCaseCCompetitor,type CompetitorState} from './caseCCompetition';

export type CaseCScheduleBuffer='Lean'|'Balanced'|'High';
export type CaseCCrewReserve='Lean'|'Standard'|'High';
export type CaseCMaintenance='Cost-focused'|'Balanced'|'Reliability-focused';
export type CaseCAncillary='Low'|'Medium'|'High';
export type CaseCRoutePlan={active:boolean;fare:number;frequency:number;assignments:number[]};

const WEEKS=13,FUEL_EUR_KG=.78,OUTSIDE_UTILITY=-.50;
const ANCILLARY={Low:11,Medium:14,High:17} as const;
const ANC_UTILITY={Low:.03,Medium:0,High:-.05} as const;
const BUFFER_WEEKLY={Lean:87.7,Balanced:83.1,High:77.3} as const;
const BUFFER_OTP={Lean:-3,Balanced:0,High:2} as const;
const CREW_OTP={Lean:-2,Standard:0,High:2} as const;
const RESERVE_CREW_PER_AIRCRAFT={Lean:0,Standard:35_000,High:85_000} as const;
const MAINT_MULT={'Cost-focused':.88,Balanced:1,'Reliability-focused':1.12} as const;
const MAINT_COND={'Cost-focused':-3,Balanced:0,'Reliability-focused':2} as const;
const MAINT_COMPLETION={'Cost-focused':-.3,Balanced:0,'Reliability-focused':.2} as const;
const FOI_ANNUAL_BASE=2_000_000,FOI_ANNUAL_PER_AIRCRAFT=550_000,CORPORATE_ANNUAL_BASE=2_200_000,CORPORATE_ANNUAL_PER_AIRCRAFT=150_000;
const AIRPORT:Record<string,{pax:number;movement:number}>={AYT:{pax:7,movement:275},IST:{pax:14,movement:525},SAW:{pax:9.5,movement:375},ADB:{pax:6.5,movement:250},ESB:{pax:6,movement:250},VIE:{pax:13.5,movement:475},BER:{pax:14,movement:500},AMS:{pax:16,movement:575},DUS:{pax:13,movement:475}};
const ARCH:Record<string,{bp:number;bf:number;q1:number;q2:number;q3:number;q4:number;lcc:number}>={
 'Leisure Domestic':{bp:-2.6,bf:.45,q1:.18,q2:.24,q3:.35,q4:.23,lcc:.05},'Dense Domestic':{bp:-1.9,bf:.70,q1:.24,q2:.25,q3:.26,q4:.25,lcc:.03},'Mixed / Business':{bp:-1.5,bf:.80,q1:.25,q2:.26,q3:.24,q4:.25,lcc:-.03},'European Leisure / VFR':{bp:-2.3,bf:.30,q1:.16,q2:.26,q3:.40,q4:.18,lcc:.04},
};
const clamp=(n:number,a:number,b:number)=>Math.min(b,Math.max(a,n));
const relUtility=(otp:number)=>clamp(.02*(otp-82),-.25,.20);
const pressureEffect=(p:number)=>p<=85?0:p<=92?-1:p<=97?-3:-6;

export type CaseCCompetitorResult=CompetitorState&{reactionType:'REACTIVE'|'NONE'};
export type CaseCRouteResult={destination:string;fare:number;frequency:number;weeklySeats:number;quarterMarket:number;marketShare:number;desiredPax:number;carriedPax:number;spill:number;loadFactor:number|null;revenue:number;directCost:number;contribution:number;completedAsk:number;rpk:number;competitors:CaseCCompetitorResult[]};
export type CaseCQuarter='Q1'|'Q2'|'Q3'|'Q4';
export type CaseCQuarterResult={quarter:CaseCQuarter;otp:number;completion:number;openingCash:number;closingCash:number;revenue:number;operatingCost:number;operatingProfit:number;operatingMargin:number|null;loadFactor:number|null;rask:number|null;cask:number|null;routes:CaseCRouteResult[];competitors:CaseCCompetitorResult[];tailConditionClose:number[];tailWeeklyHours:number[];maxSchedulePressure:number;financialStatus:'Profitable'|'Loss-making'|'Financially unsustainable'};
export type CaseCQ1Input={plans:Record<string,CaseCRoutePlan>;buffer:CaseCScheduleBuffer;crewReserve:CaseCCrewReserve;maintenance:CaseCMaintenance;ancillary:CaseCAncillary};
export type CaseCQuarterState={quarter:CaseCQuarter;cash:number;tailConditions:number[];perceivedOtp:number;perceivedCompletion:number;competitors:CompetitorState[];previousPlans:Record<string,CaseCRoutePlan>};

export function caseCWeeklyHours(plans:Record<string,CaseCRoutePlan>){return CASE_C_STARTING_FLEET.map((t,i)=>{const ac=CASE_C_AIRCRAFT[t.aircraftId];return CASE_C_MARKETS.reduce((sum,m)=>sum+((plans[m.destination]?.active?plans[m.destination].assignments[i]||0:0)*2*(m.blockTimeHours+ac.turnaroundMin/60)),0)});}
export function caseCAvailableWeeklyHours(buffer:CaseCScheduleBuffer){return BUFFER_WEEKLY[buffer]}
export function caseCWeeklySeatsForRoute(destination:string,plan:CaseCRoutePlan){return CASE_C_STARTING_FLEET.reduce((sum,t,i)=>sum+(plan.assignments[i]||0)*CASE_C_AIRCRAFT[t.aircraftId].seats*2,0)}

export function processCaseCQ1(input:CaseCQ1Input):CaseCQuarterResult{
 const tailWeeklyHours=caseCWeeklyHours(input.plans),available=BUFFER_WEEKLY[input.buffer],pressure=Math.max(...tailWeeklyHours.map(h=>100*h/available));
 if(tailWeeklyHours.some(h=>h>available+1e-9))throw new Error('Infeasible tail schedule: reduce assignments or select a less restrictive schedule buffer.');
 for(const m of CASE_C_MARKETS){const p=input.plans[m.destination];if(!p)continue;const assigned=p.assignments.reduce((a,b)=>a+b,0);if(p.active&&assigned!==p.frequency)throw new Error(`${m.destination}: assigned round trips must equal planned frequency.`);if(!p.active&&assigned!==0)throw new Error(`${m.destination}: inactive routes cannot have assignments.`);if(p.active&&(p.fare<m.referenceFare*.5||p.fare>m.referenceFare*2))throw new Error(`${m.destination}: fare outside permitted bounds.`)}
 const avgCond=CASE_C_STARTING_FLEET.reduce((s,t)=>s+t.condition,0)/CASE_C_STARTING_FLEET.length;
 const otp=clamp(85+BUFFER_OTP[input.buffer]+CREW_OTP[input.crewReserve]+.2*(avgCond-85)+pressureEffect(pressure),60,96);
 const completion=clamp(99.2-.12*Math.max(0,80-avgCond)-.08*Math.max(0,pressure-90)+MAINT_COMPLETION[input.maintenance],94,99.8)/100;
 const startingOffers=Object.fromEntries(CASE_C_MARKETS.map(m=>[m.destination,{fare:m.startingFare,weeklySeats:(m.startingFrequency||0)*CASE_C_AIRCRAFT.A320NEO.seats*2}]));
 const openingComp=initialCaseCCompetitorState(startingOffers);
 const competitors=openingComp.map(s=>{const plan=input.plans[s.route];const seats=plan?.active?caseCWeeklySeatsForRoute(s.route,plan):0;return reactCaseCCompetitor({state:s,quarter:'Q1',studentFare:plan?.fare??(CASE_C_MARKETS.find(m=>String(m.destination)===String(s.route)) as {referenceFare:number}|undefined)?.referenceFare??0,studentWeeklySeats:seats,studentActive:!!plan?.active}) as CaseCCompetitorResult});
 const routes:CaseCRouteResult[]=[];
 for(const m of CASE_C_MARKETS){const p=input.plans[m.destination];if(!p?.active||p.frequency<=0)continue;const a=ARCH[m.archetype];const weeklySeats=caseCWeeklySeatsForRoute(m.destination,p);const studentU=a.bp*Math.log(p.fare/m.referenceFare)+a.bf*Math.log((p.frequency+1)/(m.referenceFrequency+1))+a.lcc+ANC_UTILITY[input.ancillary]+relUtility(CASE_C.startingOtp);const comps=competitors.filter(c=>c.route===m.destination);const compUtilities=comps.map(c=>a.bp*Math.log(c.actualFare/m.referenceFare)+a.bf*Math.log((c.actualFrequency+1)/(m.referenceFrequency+1))+relUtility(85));const es=Math.exp(studentU),den=es+Math.exp(OUTSIDE_UTILITY)+compUtilities.reduce((s,u)=>s+Math.exp(u),0),share=es/den;const quarterMarket=m.annualMarket*a.q1,desired=quarterMarket*share;
  let scheduledSeats=0,availableSeats=0,completedBlock=0,fuel=0,crew=0,maint=0,movement=0,atc=0,handling=0;
  for(let i=0;i<CASE_C_STARTING_FLEET.length;i++){const rt=p.assignments[i]||0;if(!rt)continue;const t=CASE_C_STARTING_FLEET[i],ac=CASE_C_AIRCRAFT[t.aircraftId],sectors=rt*2*WEEKS,completedSectors=sectors*completion;scheduledSeats+=sectors*ac.seats;availableSeats+=completedSectors*ac.seats;completedBlock+=completedSectors*m.blockTimeHours;fuel+=completedSectors*m.blockTimeHours*ac.fuelKgPerHour*FUEL_EUR_KG;crew+=completedSectors*m.blockTimeHours*ac.crewEurPerHour;maint+=completedSectors*m.blockTimeHours*ac.maintenanceEurPerHour*MAINT_MULT[input.maintenance];movement+=completedSectors*(AIRPORT.AYT.movement+AIRPORT[m.destination].movement);atc+=completedSectors*(250+.55*m.distanceKm);handling+=completedSectors*(['VIE','BER','AMS','DUS'].includes(m.destination)?220:120)}
  const carried=Math.min(desired,availableSeats),spill=Math.max(0,desired-carried),intl=['VIE','BER','AMS','DUS'].includes(m.destination),paxRevenue=carried*p.fare,ancillaryRevenue=carried*ANCILLARY[input.ancillary],revenue=paxRevenue+ancillaryRevenue,passengerAirport=carried*(AIRPORT.AYT.pax+AIRPORT[m.destination].pax+(intl?5:0)),service=carried*(intl?12:9),cancelledExposure=Math.max(0,scheduledSeats-availableSeats)*(desired/Math.max(scheduledSeats,1)),disruption=cancelledExposure*35,direct=fuel+crew+maint+movement+passengerAirport+atc+handling+service+disruption,ask=availableSeats*m.distanceKm,rpk=carried*m.distanceKm;
  routes.push({destination:m.destination,fare:p.fare,frequency:p.frequency,weeklySeats,quarterMarket,marketShare:share,desiredPax:desired,carriedPax:carried,spill,loadFactor:availableSeats?carried/availableSeats:null,revenue,directCost:direct,contribution:revenue-direct,completedAsk:ask,rpk,competitors:comps});
 }
 const revenue=routes.reduce((s,r)=>s+r.revenue,0),direct=routes.reduce((s,r)=>s+r.directCost,0),ask=routes.reduce((s,r)=>s+r.completedAsk,0),rpk=routes.reduce((s,r)=>s+r.rpk,0),fixedAircraftCost=CASE_C_STARTING_FLEET.reduce((s,t)=>s+CASE_C_AIRCRAFT[t.aircraftId].annualFixedCostEur/4,0),reserveCrewCost=6*RESERVE_CREW_PER_AIRCRAFT[input.crewReserve],foi=(FOI_ANNUAL_BASE+FOI_ANNUAL_PER_AIRCRAFT*6)/4,corporate=(CORPORATE_ANNUAL_BASE+CORPORATE_ANNUAL_PER_AIRCRAFT*6)/4,networkSupport=routes.length*60_000,operatingCost=direct+fixedAircraftCost+reserveCrewCost+foi+corporate+networkSupport,operatingProfit=revenue-operatingCost,closingCash=CASE_C.startingCashEur+operatingProfit;
 const tailConditionClose=CASE_C_STARTING_FLEET.map((t,i)=>clamp(t.condition+MAINT_COND[input.maintenance]-Math.min(3,2*((tailWeeklyHours[i]*WEEKS)/900)),0,100));
 return{quarter:'Q1',otp,completion:completion*100,openingCash:CASE_C.startingCashEur,closingCash,revenue,operatingCost,operatingProfit,operatingMargin:revenue?operatingProfit/revenue:null,loadFactor:ask?rpk/ask:null,rask:ask?revenue/ask:null,cask:ask?operatingCost/ask:null,routes,competitors,tailConditionClose,tailWeeklyHours,maxSchedulePressure:pressure,financialStatus:closingCash<0?'Financially unsustainable':operatingProfit>=0?'Profitable':'Loss-making'};
}


export function processCaseCQuarter(input:CaseCQ1Input,state:CaseCQuarterState):CaseCQuarterResult{
 const tailWeeklyHours=caseCWeeklyHours(input.plans),available=BUFFER_WEEKLY[input.buffer],pressure=Math.max(...tailWeeklyHours.map(h=>100*h/available));
 if(tailWeeklyHours.some(h=>h>available+1e-9))throw new Error('Infeasible tail schedule: reduce assignments or select a less restrictive schedule buffer.');
 for(const m of CASE_C_MARKETS){const p=input.plans[m.destination];if(!p)continue;const assigned=p.assignments.reduce((a,b)=>a+b,0);if(p.active&&assigned!==p.frequency)throw new Error(`${m.destination}: assigned round trips must equal planned frequency.`);if(!p.active&&assigned!==0)throw new Error(`${m.destination}: inactive routes cannot have assignments.`);if(p.active&&(p.fare<m.referenceFare*.5||p.fare>m.referenceFare*2))throw new Error(`${m.destination}: fare outside permitted bounds.`)}
 const avgCond=state.tailConditions.reduce((s,c)=>s+c,0)/state.tailConditions.length;
 const otp=clamp(85+BUFFER_OTP[input.buffer]+CREW_OTP[input.crewReserve]+.2*(avgCond-85)+pressureEffect(pressure),60,96);
 const completion=clamp(99.2-.12*Math.max(0,80-avgCond)-.08*Math.max(0,pressure-90)+MAINT_COMPLETION[input.maintenance],94,99.8)/100;
 const openingComp=state.competitors;
 const competitors=openingComp.map(s=>{const plan=input.plans[s.route];const seats=plan?.active?caseCWeeklySeatsForRoute(s.route,plan):0;return reactCaseCCompetitor({state:s,quarter:state.quarter,studentFare:plan?.fare??(CASE_C_MARKETS.find(m=>String(m.destination)===String(s.route)) as {referenceFare:number}|undefined)?.referenceFare??0,studentWeeklySeats:seats,studentActive:!!plan?.active}) as CaseCCompetitorResult});
 const routes:CaseCRouteResult[]=[];
 for(const m of CASE_C_MARKETS){const p=input.plans[m.destination];if(!p?.active||p.frequency<=0)continue;const a=ARCH[m.archetype];const weeklySeats=caseCWeeklySeatsForRoute(m.destination,p);const studentU=a.bp*Math.log(p.fare/m.referenceFare)+a.bf*Math.log((p.frequency+1)/(m.referenceFrequency+1))+a.lcc+ANC_UTILITY[input.ancillary]+relUtility(state.perceivedOtp);const comps=competitors.filter(c=>c.route===m.destination);const compUtilities=comps.map(c=>a.bp*Math.log(c.actualFare/m.referenceFare)+a.bf*Math.log((c.actualFrequency+1)/(m.referenceFrequency+1))+relUtility(85));const es=Math.exp(studentU),den=es+Math.exp(OUTSIDE_UTILITY)+compUtilities.reduce((s,u)=>s+Math.exp(u),0),share=es/den;const quarterMarket=m.annualMarket*a[state.quarter.toLowerCase() as 'q1'|'q2'|'q3'|'q4'],desired=quarterMarket*share;
  let scheduledSeats=0,availableSeats=0,completedBlock=0,fuel=0,crew=0,maint=0,movement=0,atc=0,handling=0;
  for(let i=0;i<CASE_C_STARTING_FLEET.length;i++){const rt=p.assignments[i]||0;if(!rt)continue;const t=CASE_C_STARTING_FLEET[i],ac=CASE_C_AIRCRAFT[t.aircraftId],sectors=rt*2*WEEKS,completedSectors=sectors*completion;scheduledSeats+=sectors*ac.seats;availableSeats+=completedSectors*ac.seats;completedBlock+=completedSectors*m.blockTimeHours;fuel+=completedSectors*m.blockTimeHours*ac.fuelKgPerHour*FUEL_EUR_KG;crew+=completedSectors*m.blockTimeHours*ac.crewEurPerHour;maint+=completedSectors*m.blockTimeHours*ac.maintenanceEurPerHour*MAINT_MULT[input.maintenance];movement+=completedSectors*(AIRPORT.AYT.movement+AIRPORT[m.destination].movement);atc+=completedSectors*(250+.55*m.distanceKm);handling+=completedSectors*(['VIE','BER','AMS','DUS'].includes(m.destination)?220:120)}
  const carried=Math.min(desired,availableSeats),spill=Math.max(0,desired-carried),intl=['VIE','BER','AMS','DUS'].includes(m.destination),paxRevenue=carried*p.fare,ancillaryRevenue=carried*ANCILLARY[input.ancillary],revenue=paxRevenue+ancillaryRevenue,passengerAirport=carried*(AIRPORT.AYT.pax+AIRPORT[m.destination].pax+(intl?5:0)),service=carried*(intl?12:9),cancelledExposure=Math.max(0,scheduledSeats-availableSeats)*(desired/Math.max(scheduledSeats,1)),disruption=cancelledExposure*35,direct=fuel+crew+maint+movement+passengerAirport+atc+handling+service+disruption,ask=availableSeats*m.distanceKm,rpk=carried*m.distanceKm;
  routes.push({destination:m.destination,fare:p.fare,frequency:p.frequency,weeklySeats,quarterMarket,marketShare:share,desiredPax:desired,carriedPax:carried,spill,loadFactor:availableSeats?carried/availableSeats:null,revenue,directCost:direct,contribution:revenue-direct,completedAsk:ask,rpk,competitors:comps});
 }
 const revenue=routes.reduce((s,r)=>s+r.revenue,0),direct=routes.reduce((s,r)=>s+r.directCost,0),ask=routes.reduce((s,r)=>s+r.completedAsk,0),rpk=routes.reduce((s,r)=>s+r.rpk,0),fixedAircraftCost=CASE_C_STARTING_FLEET.reduce((s,t)=>s+CASE_C_AIRCRAFT[t.aircraftId].annualFixedCostEur/4,0),reserveCrewCost=6*RESERVE_CREW_PER_AIRCRAFT[input.crewReserve],foi=(FOI_ANNUAL_BASE+FOI_ANNUAL_PER_AIRCRAFT*6)/4,corporate=(CORPORATE_ANNUAL_BASE+CORPORATE_ANNUAL_PER_AIRCRAFT*6)/4,networkSupport=routes.length*60_000,operatingCost=direct+fixedAircraftCost+reserveCrewCost+foi+corporate+networkSupport,operatingProfit=revenue-operatingCost,closingCash=state.cash+operatingProfit;
 const tailConditionClose=CASE_C_STARTING_FLEET.map((t,i)=>clamp(state.tailConditions[i]+MAINT_COND[input.maintenance]-Math.min(3,2*((tailWeeklyHours[i]*WEEKS)/900)),0,100));
 return{quarter:state.quarter,otp,completion:completion*100,openingCash:state.cash,closingCash,revenue,operatingCost,operatingProfit,operatingMargin:revenue?operatingProfit/revenue:null,loadFactor:ask?rpk/ask:null,rask:ask?revenue/ask:null,cask:ask?operatingCost/ask:null,routes,competitors,tailConditionClose,tailWeeklyHours,maxSchedulePressure:pressure,financialStatus:closingCash<0?'Financially unsustainable':operatingProfit>=0?'Profitable':'Loss-making'};
}

export function initialCaseCQuarterState(plans:Record<string,CaseCRoutePlan>):CaseCQuarterState{const offers=Object.fromEntries(CASE_C_MARKETS.map(m=>[m.destination,{fare:m.startingFare,weeklySeats:(m.startingFrequency||0)*CASE_C_AIRCRAFT.A320NEO.seats*2}]));return{quarter:'Q1',cash:CASE_C.startingCashEur,tailConditions:CASE_C_STARTING_FLEET.map(t=>t.condition),perceivedOtp:CASE_C.startingOtp,perceivedCompletion:CASE_C.startingCompletion,competitors:initialCaseCCompetitorState(offers),previousPlans:plans}}
export function advanceCaseCState(result:CaseCQuarterResult,plans:Record<string,CaseCRoutePlan>):CaseCQuarterState|null{const next={Q1:'Q2',Q2:'Q3',Q3:'Q4',Q4:null} as const,n=next[result.quarter];if(!n)return null;return{quarter:n,cash:result.closingCash,tailConditions:result.tailConditionClose,perceivedOtp:result.otp,perceivedCompletion:result.completion,competitors:result.competitors,previousPlans:plans}}
