import {AIRCRAFT,BASES,MARKETS} from './data';
import {blockHours,tailDailyHours,turnaroundMinutes} from './capacity';
import {EVENTS} from './events';
import type {GameState,QuarterResult,RouteDecision,RouteResult} from './types';

const clamp=(n:number,a:number,b:number)=>Math.max(a,Math.min(b,n));
const season=(q:number,s:number)=>{
 const phase=((q-1)%4)+1;
 const map:Record<number,Record<number,number>>={
 1:{1:.98,2:.96,3:.92,4:.78,5:.58},2:{1:1,2:1.03,3:1.08,4:1.16,5:1.24},3:{1:1.02,2:1.07,3:1.18,4:1.38,5:1.55},4:{1:1,2:.98,3:.91,4:.79,5:.68}
 };
 return map[phase][s]??1;
};
const baseCost=(base:string)=>({IST:1.30,SAW:.94,ESB:.84,ADB:.96,AYT:1.08} as Record<string,number>)[base]??1;
const lccBaseFit=(base:string)=>({IST:.86,SAW:1.10,ESB:.98,ADB:.97,AYT:1.25} as Record<string,number>)[base]??1;
const fscConnectPotential=(base:string)=>({IST:1.12,SAW:1.05,ESB:1.28,ADB:1.10,AYT:1.02} as Record<string,number>)[base]??1;
function aircraftSeats(state:GameState,r:RouteDecision){
 const tail=state.tails.find(t=>t.reg===r.tail); const a=AIRCRAFT.find(x=>x.id===tail?.type)!;
 if(state.businessModel==='LCC')return {c:0,y:Number(a.lcc.split(' ')[0]),total:Number(a.lcc.split(' ')[0])};
 const preset:Record<string,[number,number]>={
  E190E2:[8,96],A220300:[12,120],A320N:[12,150],B38M:[12,153],A321N:[16,180],A321LR:[16,168]
 };
 let [c,y]=preset[a.id];
 if(r.cabinMode==='economy'){c=Math.max(4,c-4);y+=8}
 if(r.cabinMode==='premium'){c+=4;y-=8}
 if(r.cabinMode==='custom'&&Number.isFinite(r.customC)){const space=preset[a.id][1]+2*preset[a.id][0];c=clamp(Math.round(r.customC||0),0,Math.floor(space/2));y=Math.max(0,space-2*c)}
 return {c,y,total:c+y};
}
function connectivity(state:GameState){
 if(state.businessModel!=='FSC')return 0;
 const active=Object.values(state.routes).filter(r=>r.status==='active');
 const dom=active.filter(r=>r.domestic); const intl=active.filter(r=>!r.domestic);
 const freq=active.reduce((a,r)=>a+r.frequency,0);
 return clamp(20+dom.length*8+intl.length*7+Math.min(20,freq/4),0,100);
}
function routeDemand(state:GameState,r:RouteDecision,market:any,event:any){
 const baseDemand=market.demand==='Very High'?1550:market.demand==='High'?1120:780;
 const sf=season(state.quarter,market.seasonality);
 const fareRatio=r.economyFare/market.refFare;
 const sensitivity=clamp(2+market.competition/2+event.priceSensitivity,2,6);
 const fareEffect=clamp(1-(fareRatio-1)*.55*sensitivity,0.48,1.36);
 const freqEffect=clamp(.62+.20*Math.log2(Math.max(1,r.frequency/3+1)),.55,1.42);
 const brand=.88+state.brandScore/500;
 const businessShare=market.business/100;
 let mix=businessShare*event.business+(1-businessShare)*event.leisure;
 if(state.quarter===3&&!r.domestic){if(state.base==='AYT')mix*=1.20;else if(state.base==='ADB')mix*=1.11;else mix*=1.04}
 if(state.businessModel==='LCC')mix*=lccBaseFit(state.base!);
 else mix*=fscConnectPotential(state.base!)*(1+connectivity(state)/650);
 return baseDemand*sf*fareEffect*freqEffect*brand*mix;
}
function routeCost(state:GameState,r:RouteDecision,market:any,event:any,passengers:number){
 const tail=state.tails.find(t=>t.reg===r.tail)!; const a=AIRCRAFT.find(x=>x.id===tail.type)!;
 const bh=blockHours(state.base!,r.destination,state,r); const flights=r.frequency*13; // quarter approx
 const fuelPerHour=tail.type==='E190E2'?1.85:tail.type==='A220300'?2.05:tail.type==='A321N'||tail.type==='A321LR'?2.75:2.35;
 const fuel=fuelPerHour*850*event.fuel*bh*flights;
 const crew=(520*bh+270)*flights*(state.operations.crewReserve==='Lean'?.96:state.operations.crewReserve==='High'?1.06:1);
 const airport=(900+market.distance*.55)*flights*baseCost(state.base!);
 const maint=620*bh*flights*(state.operations.maintenance==='Cost-focused'?.95:state.operations.maintenance==='Reliability-focused'?1.05:1);
 const service=passengers*(state.businessModel==='LCC'?4:(r.serviceLevel==='Premium'?21:r.serviceLevel==='Basic'?10:14));
 return fuel+crew+airport+maint+service;
}
function leaseQuarter(state:GameState){return state.tails.filter(t=>t.availableQuarter<=state.quarter&&!t.returnQuarter).reduce((s,t)=>s+(AIRCRAFT.find(a=>a.id===t.type)?.lease||0)*3,0)}
function fleetComplexity(state:GameState){const fam=new Set(state.tails.filter(t=>t.availableQuarter<=state.quarter&&!t.returnQuarter).map(t=>t.type.startsWith('A32')?'A320Family':t.type)); return fam.size<=1?0:fam.size===2?.03:fam.size===3?.07:.12}
export function calculateQuarter(input:GameState):QuarterResult{
 const state=structuredClone(input); if(!state.base||!state.businessModel)throw new Error('Game setup is incomplete');
 const event=EVENTS[state.quarter]; const active=Object.values(state.routes).filter(r=>r.status==='active');
 const conn=connectivity(state); const routeResults:RouteResult[]=[]; let revenue=0,direct=0,ask=0,pax=0,capacity=0;
 for(const r of active){
  const m=MARKETS[state.base].find(x=>x.destination===r.destination); if(!m)continue;
  const seats=aircraftSeats(state,r); const flights=r.frequency*13; const cap=seats.total*flights; const raw=routeDemand(state,r,m,event); let demand=raw*13;
  let cPax=0,yPax=0,cLf=undefined as number|undefined,yLf=undefined as number|undefined;
  let rev=0;
  if(state.businessModel==='FSC'){
    const premiumProp=clamp(.14+m.business/220, .11,.40); const businessDemand=demand*(m.business/100)*premiumProp*clamp((m.refFare*3)/(r.businessFare||m.refFare*3),.65,1.30);
    cPax=Math.min(seats.c*flights,businessDemand); const remaining=Math.max(0,demand-cPax); yPax=Math.min(seats.y*flights,remaining); cLf=seats.c?100*cPax/(seats.c*flights):0;yLf=seats.y?100*yPax/(seats.y*flights):0;
    rev=cPax*(r.businessFare||m.refFare*3)+yPax*r.economyFare;
  }else{yPax=Math.min(cap,demand); let anc=r.ancillary==='High'?30:r.ancillary==='Low'?12:21; if(!r.domestic&&m.business<=15)anc*=1.42; rev=yPax*(r.economyFare+anc)}
  const passengers=cPax+yPax; const lf=cap?100*passengers/cap:0; const cost=routeCost(state,r,m,event,passengers);
  const routeAsk=cap*m.distance; const rrask=routeAsk?rev/routeAsk:0; const rcask=routeAsk?cost/routeAsk:0; const belf=rev>0?clamp(100*cost/rev*lf,0,150):100;
  const result:RouteResult={destination:r.destination,passengers,capacity:cap,loadFactor:lf,businessLoadFactor:cLf,economyLoadFactor:yLf,revenue:rev,directCost:cost,allocatedFixedCost:0,contribution:rev-cost,operatingResult:0,belf,unservedDemand:Math.max(0,demand-passengers),rask:rrask,cask:rcask};
  routeResults.push(result); revenue+=rev;direct+=cost;ask+=routeAsk;pax+=passengers;capacity+=cap;
 }
 const lease=leaseQuarter(state); const complexity=lease*fleetComplexity(state); const fixed=lease+complexity;
 const positiveContribution=routeResults.reduce((s,r)=>s+Math.max(0,r.contribution),0);
 routeResults.forEach(r=>{const share=positiveContribution>0?Math.max(0,r.contribution)/positiveContribution:1/Math.max(1,routeResults.length);r.allocatedFixedCost=fixed*share;r.operatingResult=r.contribution-r.allocatedFixedCost});
 const operatingCost=direct+fixed; let operatingProfit=revenue-operatingCost; let cash=state.cash+operatingProfit; let emergency=false;
 if(cash<0&&state.emergencyFinancingCount<1){cash+=10_000_000;emergency=true}
 const lf=capacity?100*pax/capacity:0; const cask=ask?operatingCost/ask:0; const rask=ask?revenue/ask:0;
 const util=state.tails.filter(t=>t.availableQuarter<=state.quarter&&!t.returnQuarter).map(t=>tailDailyHours(state,t.reg)); const avgUtil=util.length?util.reduce((a,b)=>a+b,0)/util.length:0;
 let otp=88+event.otp+(state.operations.scheduleBuffer==='High'?3:state.operations.scheduleBuffer==='Lean'?-3:0)+(state.operations.crewReserve==='High'?1:0); otp-=Math.max(0,avgUtil-12)*3; otp=clamp(otp,55,96);
 let cancel=.7+event.cancel+(state.operations.crewReserve==='Lean'?1:state.operations.crewReserve==='High'?-.3:0)+(state.operations.scheduleBuffer==='Lean'?.5:state.operations.scheduleBuffer==='High'?-.2:0);cancel=clamp(cancel,.2,15);
 const customer=clamp(60+(otp-75)*.75-cancel*1.4+(state.businessModel==='FSC'?(active.some(r=>r.serviceLevel==='Premium')?4:1):0),35,96);
 const brand=clamp(state.brandScore+(customer-70)*.08+(otp-82)*.04,25,92);
 let strategic=70;
 if(state.businessModel==='LCC'){strategic+=state.base==='SAW'?10:state.base==='AYT'?17:state.base==='IST'?-12:state.base==='ADB'?1:0; strategic+=cask<.08?6:-3; strategic+=avgUtil>10&&avgUtil<13?5:0}
 else{strategic+=state.base==='IST'?8:state.base==='ESB'?6:state.base==='ADB'?2:state.base==='SAW'?-2:-4; strategic+=(conn-50)*.16; strategic+=rask>cask?5:-4}
 strategic=clamp(strategic,30,98);
 const profitableRoutes=routeResults.filter(r=>r.operatingResult>0).length/Math.max(1,routeResults.length);
 const financial=clamp(55+(operatingProfit/Math.max(1,revenue))*90+(rask-cask)*450+(cash>20_000_000?8:0)-(emergency?18:0),0,100);
 const commercial=clamp(45+profitableRoutes*25+(lf>75&&lf<94?12:0)+Math.min(12,routeResults.reduce((s,r)=>s+r.unservedDemand,0)/1000),0,100);
 const operations=clamp(otp*.65+(100-cancel*6)*.20+(avgUtil>=10&&avgUtil<=12.5?95:75)*.15,0,100);
 const resilience=clamp(75+(state.operations.scheduleBuffer==='High'?8:state.operations.scheduleBuffer==='Lean'?-8:0)+(state.operations.crewReserve==='High'?7:state.operations.crewReserve==='Lean'?-7:0)+(state.operations.maintenance==='Reliability-focused'?4:state.operations.maintenance==='Cost-focused'?-3:0)-event.cancel*2,20,100);
 const score=.30*financial+.25*strategic+.15*commercial+.15*operations+.10*customer+.05*resilience;
 return {quarter:state.quarter,eventName:event.name,revenue,operatingCost,operatingProfit,cash,passengers:pax,ask,loadFactor:lf,cask,rask,otp,cancellationRate:cancel,customerScore:customer,brandScore:brand,strategicFit:strategic,financialScore:financial,commercialScore:commercial,operationsScore:operations,resilienceScore:resilience,finalQuarterScore:score,emergencyFinancingUsed:emergency,routeResults,routeDecisions:structuredClone(state.routes)};
}
