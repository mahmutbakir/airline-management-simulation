import {AIRCRAFT,BASES,MARKETS,cabinSeatsFor} from './data';
import {blockHours,tailDailyHours,routeRangeFeasible,HEALTHY_HOURS_DAY} from './capacity';
import {eventForState} from './events';
import type {GameState,QuarterResult,RouteDecision,RouteResult} from './types';

const clamp=(n:number,a:number,b:number)=>Math.max(a,Math.min(b,n));
const season=(q:number,s:number)=>{
 const phase=((q-1)%4)+1;
 const map:Record<number,Record<number,number>>={
  1:{1:.99,2:.98,3:.96,4:.90,5:.82},
  2:{1:1.00,2:1.02,3:1.05,4:1.09,5:1.13},
  3:{1:1.01,2:1.04,3:1.09,4:1.16,5:1.23},
  4:{1:1.00,2:.99,3:.96,4:.91,5:.86}
 };
 return map[phase][s]??1;
};
const baseData=(base:string)=>BASES.find(b=>b.code===base);
const baseCost=(base:string)=>baseData(base)?.economics.airportCostIndex??1;
const destinationCost=(dest:string)=>({
 LHR:1.45,CDG:1.28,AMS:1.22,FRA:1.18,DUS:1.12,LGW:1.20,DXB:1.18,
 IST:1.28,SAW:.95,AYT:1.06,ADB:.96,ESB:.84,JFK:1.35,NRT:1.30,BKK:1.05,VKO:.95,AUH:1.10
} as Record<string,number>)[dest]??1;
const lccBaseFit=(base:string)=>baseData(base)?.economics.lccFit??1;
const fscConnectPotential=(base:string)=>baseData(base)?.economics.fscConnectivityFit??1;

const aircraftEconomics:Record<string,{crew:number;airport:number;maint:number}>={
 A220300:{crew:.96,airport:.88,maint:.94},
 A320N:{crew:1.00,airport:1.00,maint:1.00},
 B738:{crew:1.00,airport:.99,maint:1.04},
 B38M:{crew:1.00,airport:1.01,maint:1.02},
 A321N:{crew:1.06,airport:1.13,maint:1.08},
 A333:{crew:1.65,airport:1.70,maint:1.45},
 B789:{crew:1.58,airport:1.62,maint:1.38},
 A359:{crew:1.60,airport:1.68,maint:1.36},
 B77W:{crew:1.75,airport:1.90,maint:1.58}
};

function aircraftSeats(state:GameState,r:RouteDecision){
 const tail=state.tails.find(t=>t.reg===r.tail); if(!tail)return {c:0,y:0,total:0,space:0};
 return cabinSeatsFor(tail.type,state.businessModel||'LCC',r.cabinMode||'balanced',r.customC);
}
function connectivity(state:GameState){
 if(state.businessModel!=='FSC')return 0;
 const active=Object.values(state.routes).filter(r=>r.status==='active');
 const dom=active.filter(r=>r.domestic); const intl=active.filter(r=>!r.domestic);
 const freq=active.reduce((a,r)=>a+r.frequency,0);
 return clamp(20+dom.length*8+intl.length*7+Math.min(20,freq/4),0,100);
}
function ancillaryProfile(r:RouteDecision){
 if(r.ancillary==='Low')return {perPassenger:11,demand:1.035,label:'Low'};
 if(r.ancillary==='High')return {perPassenger:31,demand:.945,label:'High'};
 return {perPassenger:20,demand:1,label:'Medium'};
}

/**
 * Market LF is now the calibration anchor.
 * The published LF range describes a reference-fare, approximately 7x weekly,
 * A320-class operation. Frequency has demand stimulation, but elasticity < 1,
 * so capacity grows faster than demand and LF declines as frequency rises.
 */
export function estimateRouteDemand(state:GameState,r:RouteDecision,market:any,event=eventForState(state)){
 const midpoint=(market.lf[0]+market.lf[1])/200;
 // Market LF bands describe a realistic market at a representative schedule.
 // Short/medium-haul uses a 186-seat narrowbody at 7 weekly flights.
 // Long-haul uses a 360-seat widebody at 6 weekly flights.
 // This prevents a Very High long-haul market from being calibrated to A320-sized demand.
 const longHaul=market.distance>7000;
 const referenceSeats=longHaul?360:186;
 const referenceFrequency=longHaul?6:7;
 const demandClassFactor=market.demand==='Very High'?1.06:market.demand==='High'?1.02:.96;
 const referenceQuarterCapacity=referenceSeats*referenceFrequency*13;
 const referenceDemand=referenceQuarterCapacity*midpoint*demandClassFactor;

 const freqRatio=Math.max(.25,r.frequency/referenceFrequency);
 // More frequency stimulates total demand, but capacity grows faster than demand.
 // Therefore excessive frequency can still reduce Load Factor.
 const frequencyElasticity=longHaul?.50:.72;
 const frequencyDemandEffect=Math.pow(freqRatio,frequencyElasticity);

 const fareRatio=clamp(r.economyFare/market.refFare,.50,1.80);
 const elasticity=0.85+market.competition*.07+event.priceSensitivity*.10;
 const fareDemandEffect=state.businessModel==='FSC'?1:clamp(Math.pow(fareRatio,-elasticity),.62,1.48);

 const sf=season(state.quarter,market.seasonality);
 const businessShare=market.business/100;
 let eventMix=businessShare*event.business+(1-businessShare)*event.leisure;
 if(state.quarter===3&&!r.domestic){if(state.base==='AYT')eventMix*=1.08;else if(state.base==='ADB')eventMix*=1.05;else eventMix*=1.02}

 const brandEffect=clamp(.94+(state.brandScore-50)/500,.88,1.08);
 let modelFit=state.businessModel==='LCC'?lccBaseFit(state.base!):fscConnectPotential(state.base!);
 const ancillary=state.businessModel==='LCC'?ancillaryProfile(r).demand:1;
 let modelBenefit=1;
 let serviceDemandEffect=1;
 if(state.businessModel==='FSC'){
   serviceDemandEffect=r.serviceLevel==='Premium'?1.035:r.serviceLevel==='Basic'?0.975:1;

   const active=Object.values(state.routes).filter(x=>x.status==='active');
   const hasFeeders=active.some(x=>x.domestic)&&active.some(x=>!x.domestic);
   const transferBonus=hasFeeders&&!r.domestic?Math.min(.08,Math.max(0,(connectivity(state)-35)/800)):0;
   modelBenefit=1+transferBonus;
 }else{
   const leisureShare=(100-market.business)/100;
   const competitiveFare=clamp((1.05-fareRatio)/.35,0,1);
   const stimulation=Math.min(.06,.06*leisureShare*competitiveFare);
   modelBenefit=1+stimulation;
 }
 // Dense short/medium-haul international markets can support widebody service.
 // Narrowbody demand calibration remains unchanged.
 const selectedTail=state.tails.find(t=>t.reg===r.tail);
 const selectedAircraft=AIRCRAFT.find(a=>a.id===selectedTail?.type);
 const isWidebody=selectedAircraft?.category==='widebody';

 let widebodyMarketSupport=1;
 if(isWidebody&&!longHaul&&!r.domestic){
   if(market.demand==='Very High')widebodyMarketSupport=1.45;
   else if(market.demand==='High')widebodyMarketSupport=1.40;
   else widebodyMarketSupport=1.30;
 }
 const demand=Math.max(0,referenceDemand*frequencyDemandEffect*fareDemandEffect*sf*eventMix*brandEffect*modelFit*modelBenefit*serviceDemandEffect*ancillary*widebodyMarketSupport);
 const seats=aircraftSeats(state,r);
 const capacity=seats.total*r.frequency*13;
 const expectedLf=capacity?clamp(100*demand/capacity,5,100):0;
 return {
   demand,
   expectedLf,
   publishedLow:market.lf[0],
   publishedHigh:market.lf[1],
   fareDemandEffect,
   frequencyDemandEffect,
   ancillaryDemandEffect:ancillary,
   modelBenefitPct:(modelBenefit-1)*100,
   serviceDemandEffectPct:(serviceDemandEffect-1)*100
 };
}


export function estimateRouteCommercials(state:GameState,r:RouteDecision,market:any,event=eventForState(state)){
 const estimate=estimateRouteDemand(state,r,market,event);
 const demand=estimate.demand;
 const seats=aircraftSeats(state,r);
 const flights=r.frequency*13;
 const capacity=seats.total*flights;
 let businessPassengers=0,economyPassengers=0,ticketRevenue=0,ancillaryRevenue=0;

 if(state.businessModel==='FSC'){
   const premiumMarket=clamp(.10+market.business/180,.10,.38);
   const businessFare=r.businessFare||market.refFare*3;
   const cFareRatio=clamp(businessFare/(market.refFare*3),.50,1.80);
   const cFareEffect=clamp(Math.pow(cFareRatio,-1.05),.55,1.50);
   const servicePremiumEffect=r.serviceLevel==='Premium'?1.08:r.serviceLevel==='Basic'?0.93:1;
   const businessDemand=demand*premiumMarket*cFareEffect*servicePremiumEffect;
   // A higher Business fare must remain visible in the LF forecast even when raw
   // premium demand is above physical C-seat capacity.  Otherwise Math.min()
   // hides all price sensitivity until demand falls below capacity.  Model this
   // as premium booking/conversion friction above the reference C fare.
   // At/below the reference fare there is no artificial LF bonus; above it, the
   // attainable C sell-through declines smoothly with price.
   const cSellThrough= cFareRatio>1 ? clamp(Math.pow(cFareRatio,-.55),.75,1) : 1;
   const effectiveBusinessCapacity=seats.c*flights*cSellThrough;
   businessPassengers=Math.min(effectiveBusinessCapacity,businessDemand);

   const economyBase=Math.max(0,demand*(1-premiumMarket));
   const yFareRatio=clamp(r.economyFare/market.refFare,.50,1.80);
   const yFareEffect=clamp(Math.pow(yFareRatio,-(.9+market.competition*.06)),.62,1.45);
   economyPassengers=Math.min(seats.y*flights,economyBase*yFareEffect);
   ticketRevenue=businessPassengers*businessFare+economyPassengers*r.economyFare;
 }else{
   economyPassengers=Math.min(capacity,demand);
   const anc=ancillaryProfile(r);
   const intlLeisureBonus=!r.domestic&&market.business<=15?1.18:1;
   ticketRevenue=economyPassengers*r.economyFare;
   ancillaryRevenue=economyPassengers*anc.perPassenger*intlLeisureBonus;
 }

 const passengers=businessPassengers+economyPassengers;
 const totalRevenue=ticketRevenue+ancillaryRevenue;
 const expectedLf=capacity?clamp(100*passengers/capacity,0,100):0;
 const rpk=passengers*market.distance;
 const yieldValue=rpk>0?ticketRevenue/rpk:0;
 return {
   ...estimate,
   passengers,
   businessPassengers,
   economyPassengers,
   capacity,
   expectedLf,
   ticketRevenue,
   ancillaryRevenue,
   totalRevenue,
   yield:yieldValue
 };
}

function routeCost(state:GameState,r:RouteDecision,market:any,event:any,passengers:number){
 const tail=state.tails.find(t=>t.reg===r.tail)!;
 const econ=aircraftEconomics[tail.type]||aircraftEconomics.A320N;
 const ac=AIRCRAFT.find(a=>a.id===tail.type)||AIRCRAFT.find(a=>a.id==='A320N')!;
 const bh=blockHours(state.base!,r.destination,state,r);
 const flights=r.frequency*13;
 const fuel=ac.fuelIndex*900*event.fuel*bh*flights;
 const crew=(470*bh+245)*econ.crew*flights*(state.operations.crewReserve==='Lean'?.96:state.operations.crewReserve==='High'?1.07:1);
 const airport=(610+market.distance*.20)*econ.airport*flights*((baseCost(state.base!)+destinationCost(r.destination))/2);
 const atc=(145+market.distance*.19)*flights*(r.domestic?.82:1.08);
 const maint=430*econ.maint*bh*flights*(state.operations.maintenance==='Cost-focused'?.95:state.operations.maintenance==='Reliability-focused'?1.06:1);
 const service=passengers*(state.businessModel==='LCC'?2.5:(r.serviceLevel==='Premium'?19:r.serviceLevel==='Basic'?8:12));
 return {fuel,crew,airport,atc,maintenance:maint,service,total:fuel+crew+airport+atc+maint+service};
}
function leaseQuarter(state:GameState){return state.tails.filter(t=>t.availableQuarter<=state.quarter&&!t.returnQuarter).reduce((s,t)=>s+(AIRCRAFT.find(a=>a.id===t.type)?.lease||0)*3,0)}
function fleetComplexity(state:GameState){const fam=new Set(state.tails.filter(t=>t.availableQuarter<=state.quarter&&!t.returnQuarter).map(t=>t.type.startsWith('A32')?'A320Family':t.type)); return fam.size<=1?0:fam.size===2?.025:fam.size===3?.06:.10}

export function calculateQuarter(input:GameState):QuarterResult{
 const state=structuredClone(input); if(!state.base||!state.businessModel)throw new Error('Game setup is incomplete');
 const event=eventForState(state); const active=Object.values(state.routes).filter(r=>r.status==='active');
 const conn=connectivity(state); const routeResults:RouteResult[]=[];
 let revenue=0,passengerRevenue=0,direct=0,ask=0,rpk=0,pax=0,capacity=0;
 const costTotals={fuel:0,crew:0,airport:0,atc:0,maintenance:0,service:0};

 for(const r of active){
  const m=MARKETS[state.base].find(x=>x.destination===r.destination); if(!m)continue;
  if(!routeRangeFeasible(state,r.tail,r.destination))throw new Error(`${r.tail} does not have enough range for ${state.base}–${r.destination}.`);
  const seats=aircraftSeats(state,r); const flights=r.frequency*13; const cap=seats.total*flights;
  const estimate=estimateRouteCommercials(state,r,m,event); const demand=estimate.demand;
  const cPax=estimate.businessPassengers, yPax=estimate.economyPassengers;
  const cLf=state.businessModel==='FSC'&&seats.c?100*cPax/(seats.c*flights):undefined;
  const yLf=seats.y?100*yPax/(seats.y*flights):undefined;
  const rev=estimate.totalRevenue;
  const ticketRevenue=estimate.ticketRevenue;
  const passengers=cPax+yPax; const lf=cap?100*passengers/cap:0;
  const cb=routeCost(state,r,m,event,passengers); const cost=cb.total;
  costTotals.fuel+=cb.fuel;costTotals.crew+=cb.crew;costTotals.airport+=cb.airport;costTotals.atc+=cb.atc;costTotals.maintenance+=cb.maintenance;costTotals.service+=cb.service;
  const routeAsk=cap*m.distance; const routeRpk=passengers*m.distance; const rrask=routeAsk?rev/routeAsk:0; const rcask=routeAsk?cost/routeAsk:0; const routeYield=routeRpk?ticketRevenue/routeRpk:0;
  const result:RouteResult={destination:r.destination,passengers,capacity:cap,loadFactor:lf,businessLoadFactor:cLf,economyLoadFactor:yLf,revenue:rev,directCost:cost,allocatedFixedCost:0,contribution:rev-cost,operatingResult:0,belf:0,unservedDemand:Math.max(0,demand-passengers),rask:rrask,cask:rcask,yield:routeYield,expectedLoadFactor:estimate.expectedLf,marketDemand:demand,costBreakdown:{fuel:cb.fuel,crew:cb.crew,airport:cb.airport,atc:cb.atc,maintenance:cb.maintenance,service:cb.service,allocatedLease:0,allocatedFleetComplexity:0}};
  routeResults.push(result); revenue+=rev;passengerRevenue+=ticketRevenue;direct+=cost;ask+=routeAsk;rpk+=routeRpk;pax+=passengers;capacity+=cap;
 }

 const lease=leaseQuarter(state); const complexity=lease*fleetComplexity(state); const fixed=lease+complexity;
 // Allocate fixed fleet cost by ASK consumption. This is more stable and educational than
 // allocating fixed cost only to routes that already have positive contribution.
 routeResults.forEach(r=>{
   const m=MARKETS[state.base!].find(x=>x.destination===r.destination)!;
   const routeAsk=r.capacity*m.distance;
   const share=ask>0?routeAsk/ask:1/Math.max(1,routeResults.length);
   const allocatedLease=lease*share, allocatedComplexity=complexity*share;
   r.allocatedFixedCost=allocatedLease+allocatedComplexity;
   r.operatingResult=r.contribution-r.allocatedFixedCost;
   r.totalCask=routeAsk>0?(r.directCost+r.allocatedFixedCost)/routeAsk:0;
   if(r.costBreakdown){r.costBreakdown.allocatedLease=allocatedLease;r.costBreakdown.allocatedFleetComplexity=allocatedComplexity}
   // BELF = total route cost / revenue at 100% LF, expressed as required LF.
   const revenueAt100=r.loadFactor>0?r.revenue/(r.loadFactor/100):0;
   r.belf=revenueAt100>0?clamp(100*(r.directCost+r.allocatedFixedCost)/revenueAt100,0,250):250;
 });

 const operatingCost=direct+fixed; let operatingProfit=revenue-operatingCost; let cash=state.cash+operatingProfit; let emergency=false;
 if(cash<0&&state.emergencyFinancingCount<1){cash+=10_000_000;emergency=true}
 const lf=capacity?100*pax/capacity:0; const cask=ask?operatingCost/ask:0; const rask=ask?revenue/ask:0; const yieldValue=rpk?passengerRevenue/rpk:0;
 const util=state.tails.filter(t=>t.availableQuarter<=state.quarter&&!t.returnQuarter).map(t=>tailDailyHours(state,t.reg)); const avgUtil=util.length?util.reduce((a,b)=>a+b,0)/util.length:0;
 let otp=88+event.otp+(state.operations.scheduleBuffer==='High'?3:state.operations.scheduleBuffer==='Lean'?-3:0)+(state.operations.crewReserve==='High'?1:0); otp-=Math.max(0,avgUtil-(HEALTHY_HOURS_DAY-.5))*3; otp=clamp(otp,55,96);
 let cancel=.7+event.cancel+(state.operations.crewReserve==='Lean'?1:state.operations.crewReserve==='High'?-.3:0)+(state.operations.scheduleBuffer==='Lean'?.5:state.operations.scheduleBuffer==='High'?-.2:0);cancel=clamp(cancel,.2,15);
 const customer=clamp(60+(otp-75)*.75-cancel*1.4+(state.businessModel==='FSC'?(active.some(r=>r.serviceLevel==='Premium')?4:1):0),35,96);
 const brand=clamp(state.brandScore+(customer-70)*.08+(otp-82)*.04,25,92);
 let strategic=70;
 if(state.businessModel==='LCC'){strategic+=(baseData(state.base!)?.economics.lccStrategicBonus??0); strategic+=cask<.075?6:-2; strategic+=avgUtil>9.5&&avgUtil<13?5:0}
 else{strategic+=(baseData(state.base!)?.economics.fscStrategicBonus??0); strategic+=(conn-50)*.16; strategic+=rask>cask?5:-4}
 strategic=clamp(strategic,30,98);
 const profitableRoutes=routeResults.filter(r=>r.operatingResult>0).length/Math.max(1,routeResults.length);
 const financial=clamp(55+(operatingProfit/Math.max(1,revenue))*90+(rask-cask)*450+(cash>20_000_000?8:0)-(emergency?18:0),0,100);
 const commercial=clamp(45+profitableRoutes*25+(lf>72&&lf<94?12:0)+Math.min(10,routeResults.reduce((s,r)=>s+r.unservedDemand,0)/1500),0,100);
 const operations=clamp(otp*.65+(100-cancel*6)*.20+(avgUtil>=9.5&&avgUtil<=12.5?95:75)*.15,0,100);
 const resilience=clamp(75+(state.operations.scheduleBuffer==='High'?8:state.operations.scheduleBuffer==='Lean'?-8:0)+(state.operations.crewReserve==='High'?7:state.operations.crewReserve==='Lean'?-7:0)+(state.operations.maintenance==='Reliability-focused'?4:state.operations.maintenance==='Cost-focused'?-3:0)-event.cancel*2,20,100);
 const score=.30*financial+.25*strategic+.15*commercial+.15*operations+.10*customer+.05*resilience;
 const good:string[]=[]; const bad:string[]=[];
 const best=[...routeResults].sort((a,b)=>b.operatingResult-a.operatingResult)[0];
 const worst=[...routeResults].sort((a,b)=>a.operatingResult-b.operatingResult)[0];
 if(best&&best.operatingResult>0)good.push(`${state.base}–${best.destination}: operating result was +€${Math.round(best.operatingResult).toLocaleString('en-US')}. Your combined fare, capacity and aircraft choice worked well.`);
 const strongContribution=routeResults.find(x=>x.rask>x.cask&&x.operatingResult<0);
 if(strongContribution)good.push(`${state.base}–${strongContribution.destination}: RASK was ${(strongContribution.rask*100).toFixed(2)} €c versus Direct CASK ${(strongContribution.cask*100).toFixed(2)} €c. The route covered its direct operating costs, although fixed fleet costs still affected the final result.`);
 if(otp>=88)good.push(`On-time performance was ${otp.toFixed(1)}%, above the 88% strong-performance guide. Your operating choices supported reliability.`);

 if(worst&&worst.operatingResult<0){
   const d=state.routes[worst.destination]; const m=MARKETS[state.base].find(x=>x.destination===worst.destination);
   const fare=d?.economyFare||0, ref=m?.refFare||fare;
   const gap=ref-fare;
   const fareText=Math.abs(gap)>=5?(gap>0?` Economy Fare was €${Math.round(gap)} below the route reference fare. Consider testing a moderate increase rather than changing several decisions at once.`:` Economy Fare was €${Math.abs(Math.round(gap))} above the route reference fare. If Load Factor is also weak, test a moderate decrease.`):` Fare was close to the reference level, so review frequency, aircraft size and fixed fleet cost first.`;
   bad.push(`${state.base}–${worst.destination}: operating loss was €${Math.abs(Math.round(worst.operatingResult)).toLocaleString('en-US')}.${fareText}`);
 }
 const lowLf=routeResults.find(x=>x.loadFactor<55);
 if(lowLf){
   const d=state.routes[lowLf.destination]; const m=MARKETS[state.base].find(x=>x.destination===lowLf.destination);
   const target=m?(m.lf[0]+m.lf[1])/2:70;
   bad.push(`${state.base}–${lowLf.destination}: Load Factor was ${lowLf.loadFactor.toFixed(1)}%, about ${Math.max(0,target-lowLf.loadFactor).toFixed(1)} percentage points below the route's reference midpoint. Review the ${d?.frequency||0} flights/week, aircraft size and fare before adding more capacity.`);
 }
 const highBelf=routeResults.find(x=>x.belf>100);
 if(highBelf)bad.push(`${state.base}–${highBelf.destination}: Break-even Load Factor (BELF) was ${highBelf.belf.toFixed(1)}%. Because this is above 100%, a full aircraft would still not cover total route cost. Improve revenue or reduce aircraft/fixed cost.`);

 const cashStatus=cash>=20_000_000?'Healthy':cash>=8_000_000?'Caution':'Critical';
 const cashMessage=cashStatus==='Healthy'?'Cash provides a reasonable buffer for normal operations and moderate changes.':cashStatus==='Caution'?'Cash is becoming tight. Avoid rapid fleet expansion and review loss-making routes before adding capacity.':'Cash is critical. Next quarter you must reduce capacity by grounding or returning at least one aircraft. Choose which aircraft to remove from active planning.';

 return {quarter:state.quarter,eventName:event.name,revenue,operatingCost,operatingProfit,cash,costBreakdown:{...costTotals,aircraftLease:lease,fleetComplexity:complexity},passengers:pax,ask,loadFactor:lf,cask,rask,otp,cancellationRate:cancel,customerScore:customer,brandScore:brand,strategicFit:strategic,financialScore:financial,commercialScore:commercial,operationsScore:operations,resilienceScore:resilience,finalQuarterScore:score,emergencyFinancingUsed:emergency,routeResults,routeDecisions:structuredClone(state.routes),decisionFeedback:{good:good.slice(0,3),bad:bad.slice(0,3)},cashStatus,cashMessage};
}
