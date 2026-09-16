import { CASE_D, type CaseDRoute } from './caseD';

export type CaseDScheduleBuffer='Lean'|'Balanced'|'High';
export type CaseDCrewReserve='Lean'|'Standard'|'High';
export type CaseDMaintenance='Cost-focused'|'Balanced'|'Reliability-focused';
export type CaseDAncillary='Low'|'Medium'|'High';
export type CaseDPlan={active:boolean;fare:number;frequency:number};
export type CaseDAssignments=Record<string,number[]>;
export type CaseDFleetTail={tail:string;type:'B737-800';condition:number;newLease?:boolean};
export type CaseDFleetOrder={removeTails:string[];addCount:number};

const WEEKS=13, SEATS=189, TAT_H=35/60, FUEL_EUR_KG=.78;
const AIRCRAFT={fuelKgPerHour:2450,maintenanceEurPerHour:690,crewEurPerHour:540,annualFixedCostEur:3_000_000};
const BUFFER_WEEKLY={Lean:87.7,Balanced:83.1,High:77.3} as const;
const BUFFER_OTP={Lean:-3,Balanced:0,High:2} as const;
const CREW_OTP={Lean:-2,Standard:0,High:2} as const;
const RESERVE_CREW_PER_AIRCRAFT={Lean:0,Standard:35_000,High:85_000} as const;
const MAINT_MULT={'Cost-focused':.88,Balanced:1,'Reliability-focused':1.12} as const;
const MAINT_COND={'Cost-focused':-3,Balanced:0,'Reliability-focused':2} as const;
const MAINT_COMPLETION={'Cost-focused':-.3,Balanced:0,'Reliability-focused':.2} as const;
const ANCILLARY={Low:11,Medium:14,High:17} as const;
const ANC_UTILITY={Low:.03,Medium:0,High:-.05} as const;
const AIRPORT:Record<string,{pax:number;movement:number}>={SAW:{pax:9.5,movement:375},AYT:{pax:7,movement:275},ADB:{pax:6.5,movement:250},TZX:{pax:5.5,movement:225},GZT:{pax:5.5,movement:225},VIE:{pax:13.5,movement:475}};
const ARCH:Record<string,{bp:number;bf:number;q:number[];lcc:number}>={
 'Dense Domestic':{bp:-1.9,bf:.70,q:[.24,.25,.26,.25],lcc:.03},
 'Regional/VFR':{bp:-1.8,bf:.35,q:[.21,.25,.30,.24],lcc:.02},
 'European Leisure/VFR':{bp:-2.4,bf:.30,q:[.16,.26,.40,.18],lcc:.04},
};
const TARGET_SHARE:Record<string,number>={AYT:.38,ADB:.40,TZX:.48,GZT:.43,VIE:.46};
const clamp=(n:number,a:number,b:number)=>Math.min(b,Math.max(a,n));
const pressureEffect=(p:number)=>p<=85?0:p<=92?-1:p<=97?-3:-6;
const reliabilityUtility=(otp:number,completion:number)=>.12*((otp-82)/10)+.08*((completion-98.8)/1.2);
const intl=(d:string)=>d==='VIE';

export function caseDAvailableWeeklyHours(buffer:CaseDScheduleBuffer){return BUFFER_WEEKLY[buffer]}
export function caseDWeeklyHours(plans:Record<string,CaseDPlan>,assignments:CaseDAssignments,fleetCount:number){return Array.from({length:fleetCount},(_,i)=>CASE_D.routes.reduce((s,r)=>s+(plans[r.destination]?.active?(assignments[r.destination]?.[i]||0):0)*2*(r.blockHours+TAT_H),0))}
export function initialCaseDPlans(){return Object.fromEntries(CASE_D.routes.map(r=>[r.destination,{active:true,fare:r.startingFare,frequency:r.startingRt}])) as Record<string,CaseDPlan>}
export function emptyCaseDAssignments(fleetCount:number):CaseDAssignments{return Object.fromEntries(CASE_D.routes.map(r=>[r.destination,Array(fleetCount).fill(0)]))}
export function initialCaseDAssignments():CaseDAssignments{const plans=initialCaseDPlans(),out=emptyCaseDAssignments(CASE_D.fleet.length);let cursor=0;for(const r of CASE_D.routes){for(let k=0;k<r.startingRt;k++){let best=cursor%CASE_D.fleet.length,min=Infinity;for(let i=0;i<CASE_D.fleet.length;i++){const h=caseDWeeklyHours(plans,out,CASE_D.fleet.length)[i];if(h<min){min=h;best=i}}out[r.destination][best]++;cursor++;}}return out;}
function calibratedStudentUtility(r:CaseDRoute, competitorUtility:number, outsideUtility:number){const s=TARGET_SHARE[r.destination];return Math.log(s/(1-s))+Math.log(Math.exp(competitorUtility)+Math.exp(outsideUtility));}
export type CaseDRouteResult={destination:string;fare:number;frequency:number;marketShare:number;quarterMarket:number;desiredPax:number;carriedPax:number;spill:number;loadFactor:number|null;revenue:number;directCost:number;disruptionCost:number;contribution:number;ask:number;rpk:number};
export type CaseDQuarterResult={quarter:1|2|3|4;otp:number;completion:number;openingCash:number;closingCash:number;revenue:number;operatingCost:number;operatingProfit:number;operatingMargin:number|null;loadFactor:number|null;rask:number|null;cask:number|null;routes:CaseDRouteResult[];tailWeeklyHours:number[];tailConditionClose:number[];maxSchedulePressure:number;status:'Recovery started'|'Fragile'|'Critical'};
export const CASE_D_FLEET_TRANSITION_COST_EUR=150_000;
export function caseDFleetTransitionCost(order:CaseDFleetOrder){return (order.removeTails.length+Math.max(0,Math.min(order.addCount,1)))*CASE_D_FLEET_TRANSITION_COST_EUR}

export function processCaseDQuarter(input:{quarter:1|2|3|4;openingCash:number;openingOtp:number;openingCompletion:number;fleet:CaseDFleetTail[];plans:Record<string,CaseDPlan>;assignments:CaseDAssignments;buffer:CaseDScheduleBuffer;crewReserve:CaseDCrewReserve;maintenance:CaseDMaintenance;ancillary:CaseDAncillary}):CaseDQuarterResult{
 const active=CASE_D.routes.filter(r=>input.plans[r.destination]?.active&&input.plans[r.destination].frequency>0);
 for(const r of active){const assigned=(input.assignments[r.destination]||[]).reduce((a,b)=>a+b,0);if(assigned!==input.plans[r.destination].frequency)throw new Error(`${r.id}: assigned ${assigned} RT/week but plan requires ${input.plans[r.destination].frequency}.`)}
 const usage=caseDWeeklyHours(input.plans,input.assignments,input.fleet.length),cap=BUFFER_WEEKLY[input.buffer];if(usage.some(h=>h>cap+1e-9))throw new Error(`Schedule infeasible under ${input.buffer} Buffer. Reduce frequencies/reallocate tails. Maximum is ${cap} h/tail/week.`);
 const avg=input.fleet.reduce((s,t)=>s+t.condition,0)/input.fleet.length,pressure=Math.max(...usage.map(h=>100*h/cap));
 const otp=clamp(85+BUFFER_OTP[input.buffer]+CREW_OTP[input.crewReserve]+.2*(avg-85)+pressureEffect(pressure),60,96);
 const completion=clamp(99.2-.12*Math.max(0,80-avg)-.08*Math.max(0,pressure-90)+MAINT_COMPLETION[input.maintenance],94,99.8);const routes:CaseDRouteResult[]=[];
 for(const r of active){const p=input.plans[r.destination],a=ARCH[r.archetype],compRel=reliabilityUtility(85,99),compU=a.bp*Math.log(r.competitorFare/r.referenceFare)+a.bf*Math.log((r.competitorRt+1)/(r.referenceRt+1))+compRel,outsideU=-.50,baseU=calibratedStudentUtility(r,compU,outsideU),su=baseU+a.bp*Math.log(p.fare/r.startingFare)+a.bf*Math.log((p.frequency+1)/(r.startingRt+1))+reliabilityUtility(input.openingOtp*100,input.openingCompletion*100)-reliabilityUtility(72,96.8)+ANC_UTILITY[input.ancillary],es=Math.exp(su),ec=Math.exp(compU),eo=Math.exp(outsideU),share=es/(es+ec+eo),qm=r.annualMarket*a.q[input.quarter-1],desired=qm*share,scheduledSectors=p.frequency*2*WEEKS,completedSectors=scheduledSectors*(completion/100),capacity=completedSectors*SEATS,carried=Math.min(desired,capacity),spill=Math.max(0,desired-carried),ask=capacity*r.distanceKm,rpk=carried*r.distanceKm,block=completedSectors*r.blockHours,ap=AIRPORT[r.destination];let direct=block*(AIRCRAFT.fuelKgPerHour*FUEL_EUR_KG+AIRCRAFT.crewEurPerHour+AIRCRAFT.maintenanceEurPerHour*MAINT_MULT[input.maintenance]);direct+=completedSectors*(AIRPORT.SAW.movement+ap.movement+250+.55*r.distanceKm+(intl(r.destination)?220:120));direct+=carried*(AIRPORT.SAW.pax+ap.pax+(intl(r.destination)?5:0)+(intl(r.destination)?12:9));const scheduledSeats=scheduledSectors*SEATS,potentialCarried=Math.min(desired,scheduledSeats),cancelledPaxExposure=potentialCarried*Math.max(0,1-completion/100),disruptionCost=cancelledPaxExposure*35;direct+=disruptionCost;const revenue=carried*(p.fare+ANCILLARY[input.ancillary]);routes.push({destination:r.destination,fare:p.fare,frequency:p.frequency,marketShare:share,quarterMarket:qm,desiredPax:desired,carriedPax:carried,spill,loadFactor:capacity?carried/capacity:null,revenue,directCost:direct,disruptionCost,contribution:revenue-direct,ask,rpk});}
 const revenue=routes.reduce((s,r)=>s+r.revenue,0),direct=routes.reduce((s,r)=>s+r.directCost,0),ask=routes.reduce((s,r)=>s+r.ask,0),rpk=routes.reduce((s,r)=>s+r.rpk,0),fixed=input.fleet.length*AIRCRAFT.annualFixedCostEur/4,reserve=input.fleet.length*RESERVE_CREW_PER_AIRCRAFT[input.crewReserve],overhead=(2_000_000+550_000*input.fleet.length+2_200_000+150_000*input.fleet.length)/4,network=routes.length*60_000,cost=direct+fixed+reserve+overhead+network,profit=revenue-cost,closing=input.openingCash+profit,tailConditionClose=input.fleet.map((t,i)=>clamp(t.condition+MAINT_COND[input.maintenance]-Math.min(3,2*((usage[i]*WEEKS)/900)),0,100)),status=closing<3_000_000||otp<72?'Critical':profit>0&&otp>=78?'Recovery started':'Fragile';return {quarter:input.quarter,otp,completion,openingCash:input.openingCash,closingCash:closing,revenue,operatingCost:cost,operatingProfit:profit,operatingMargin:revenue?profit/revenue:null,loadFactor:ask?rpk/ask:null,rask:ask?revenue/ask:null,cask:ask?cost/ask:null,routes,tailWeeklyHours:usage,tailConditionClose,maxSchedulePressure:pressure,status};
}
export const processCaseDQ1=(input:Omit<Parameters<typeof processCaseDQuarter>[0],'quarter'|'openingCash'|'openingOtp'|'openingCompletion'|'fleet'>)=>processCaseDQuarter({...input,quarter:1,openingCash:CASE_D.openingCash,openingOtp:CASE_D.openingOtp,openingCompletion:CASE_D.openingCompletion,fleet:CASE_D.fleet.map(t=>({...t,type:'B737-800' as const}))});

export function applyCaseDFleetOrder(fleet:CaseDFleetTail[],closingConditions:number[],order:CaseDFleetOrder,quarter:1|2|3):CaseDFleetTail[]{
 const remove=new Set(order.removeTails);let next=fleet.map((t,i)=>({...t,condition:closingConditions[i]})).filter(t=>!remove.has(t.tail));const add=Math.max(0,Math.min(order.addCount,1));if(next.length+add<4||next.length+add>7)throw new Error('Case D fleet must remain between 4 and 7 aircraft.');
 for(let i=0;i<add;i++){const used=new Set(next.map(t=>t.tail));let code=0;while(used.has(`TC-SM${String.fromCharCode(65+code)}`))code++;next.push({tail:`TC-SM${String.fromCharCode(65+code)}`,type:'B737-800',condition:88,newLease:true});}return next;
}
