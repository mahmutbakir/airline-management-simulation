import { calculateQuarter } from '../lib/simulation/engine';
import { MARKETS } from '../lib/simulation/data';
import { nextRegistration } from '../lib/simulation/registrations';
import { maxAdditionalFrequency } from '../lib/simulation/capacity';
import type { BaseCode, BusinessModel, GameState, RouteDecision, Tail } from '../lib/simulation/types';
const bases:BaseCode[]=['IST','SAW','ESB','ADB','AYT']; const models:BusinessModel[]=['LCC','FSC'];
const clamp=(x:number,a:number,b:number)=>Math.max(a,Math.min(b,x));
class R{constructor(public s:number){} n(){this.s=(1664525*this.s+1013904223)>>>0;return this.s/4294967296} pick<T>(a:T[]){return a[Math.floor(this.n()*a.length)]}}
function regTails(name:string,types:string[]):Tail[]{let regs:string[]=[];return types.map(type=>{let reg=nextRegistration(name,regs);regs.push(reg);return {reg,type,availableQuarter:1,leaseStartQuarter:1}})}
function scoreM(model:BusinessModel,base:BaseCode,m:any){let s=(m.demand==='Very High'?5:m.demand==='High'?3.5:2)-m.competition*.25; if(model==='LCC'){s+=(25-m.business)/25;if(base==='SAW')s+=.5;if(base==='AYT'&&!m.domestic)s+=.8}else{s+=m.business/30;if(base==='IST'&&!m.domestic)s+=.8;if(base==='ESB'&&m.business>=35)s+=.7}return s}
function typesFor(model:BusinessModel,base:BaseCode,n:number,r:R){const pools=model==='LCC'?(base==='AYT'?['A320N','A321N']:base==='ESB'?['A220300','A320N']:['A320N','B38M']):(base==='IST'?['A320N','A321N']:base==='ESB'?['A220300','A320N']:['A220300','A320N','A321N']);let main=r.pick(pools);let arr=Array(n).fill(main);if(r.n()<.15&&n>=3)arr[n-1]=r.pick(pools);return arr}
function create(model:BusinessModel,base:BaseCode,r:R):GameState{
 const fleetN=2+Math.floor(r.n()*3);const name=`${base}${model}${Math.floor(r.n()*999)}`;const tails=regTails(name,typesFor(model,base,fleetN,r));
 const state:GameState={airlineName:name,businessModel:model,base,quarter:1,cash:50e6,tails,routes:{},operations:{scheduleBuffer:'Balanced',crewReserve:'Standard',maintenance:'Balanced'},currentTab:'domestic',setupComplete:true,brandScore:50,customerScore:70,emergencyFinancingCount:0,results:[],journals:[]};
 const markets=[...MARKETS[base]].sort((a,b)=>scoreM(model,base,b)-scoreM(model,base,a));
 let candidates=markets.slice(0,Math.min(8,markets.length));
 if(model==='LCC'&&base==='AYT'){const dom=markets.filter(x=>x.domestic).slice(0,2),intl=markets.filter(x=>!x.domestic).slice(0,5);candidates=[...dom,...intl];}
 if(model==='FSC'){
   const dom=candidates.filter(x=>x.domestic).slice(0,3), intl=candidates.filter(x=>!x.domestic).slice(0,4);candidates=[...dom,...intl];
 }
 const routeN=Math.min(candidates.length,3+Math.floor(r.n()*3)); candidates=candidates.slice(0,routeN);
 for(const m of candidates){
   let assigned=false; const shuffled=[...tails].sort(()=>r.n()-.5);
   for(const t of shuffled){
     const dummy:RouteDecision={destination:m.destination,domestic:m.domestic,tail:t.reg,frequency:3,economyFare:m.refFare,status:'active'};
     if(model==='LCC')dummy.ancillary=r.n()<.7?'Medium':'High'; else{dummy.businessFare=Math.round(m.refFare*(2.9+r.n()*.5));dummy.serviceLevel=r.n()<.8?'Standard':'Premium';dummy.cabinMode=m.business>=40?'premium':m.business<=15?'economy':'balanced'}
     state.routes[m.destination]=dummy; const max=maxAdditionalFrequency(state,t.reg,m.destination,0); if(max>=3){dummy.frequency=Math.min(max,r.pick([5,7,10,14]));dummy.economyFare=Math.round(m.refFare*(.92+r.n()*.16));assigned=true;break}else delete state.routes[m.destination];
   }
   if(!assigned)continue;
 }
 return state;
}
function adapt(s:GameState,r:R){const prev=s.results.at(-1);if(!prev)return;
 if(s.businessModel==='LCC'&&s.base==='AYT'){for(const d of Object.values(s.routes)){const m=MARKETS.AYT.find(x=>x.destination===d.destination);if(!m||m.domestic)continue;if((s.quarter===1||s.quarter===5)&&m.seasonality>=5)d.status='suspended';if((s.quarter===2||s.quarter===3||s.quarter===6||s.quarter===7)&&m.seasonality>=5)d.status='active';}}for(const rr of prev.routeResults){const d=s.routes[rr.destination];if(!d)continue;if(rr.loadFactor>93){d.economyFare=Math.round(d.economyFare*1.06);if(rr.unservedDemand>400)d.frequency+=2}else if(rr.loadFactor<70){d.economyFare=Math.round(d.economyFare*.95);d.frequency=Math.max(3,d.frequency-2)}else if(rr.operatingResult<0)d.economyFare=Math.round(d.economyFare*1.03);if(s.businessModel==='FSC'&&d.businessFare){if((rr.businessLoadFactor??0)>90)d.businessFare=Math.round(d.businessFare*1.05);if((rr.businessLoadFactor??0)<45)d.businessFare=Math.round(d.businessFare*.95)}const max=maxAdditionalFrequency(s,d.tail,d.destination,d.frequency);d.frequency=Math.max(3,Math.min(d.frequency,max||d.frequency))}
 if(s.quarter===4||s.quarter===7){s.operations.scheduleBuffer='High';s.operations.crewReserve='High';s.operations.maintenance='Reliability-focused'}else{s.operations.scheduleBuffer='Balanced';s.operations.crewReserve='Standard';s.operations.maintenance='Balanced'}
}
function run(model:BusinessModel,base:BaseCode,seed:number){const r=new R(seed);const s=create(model,base,r);for(let q=1;q<=8;q++){s.quarter=q;if(q>1)adapt(s,r);const out=calculateQuarter(s);s.results.push(out);s.cash=out.cash;s.brandScore=out.brandScore;s.customerScore=out.customerScore;if(out.emergencyFinancingUsed)s.emergencyFinancingCount++;if(s.cash<0&&s.emergencyFinancingCount>=1)break}const fs=s.results.reduce((a,x)=>a+x.finalQuarterScore,0)/s.results.length;return {score:fs,profit:s.results.reduce((a,x)=>a+x.operatingProfit,0),cash:s.cash,lf:s.results.reduce((a,x)=>a+x.loadFactor,0)/s.results.length,routes:Object.keys(s.routes).length,tails:s.tails.length,fin:s.results.reduce((a,x)=>a+x.financialScore,0)/s.results.length,strat:s.results.reduce((a,x)=>a+x.strategicFit,0)/s.results.length,comm:s.results.reduce((a,x)=>a+x.commercialScore,0)/s.results.length,ops:s.results.reduce((a,x)=>a+x.operationsScore,0)/s.results.length,cust:s.results.reduce((a,x)=>a+x.customerScore,0)/s.results.length,res:s.results.reduce((a,x)=>a+x.resilienceScore,0)/s.results.length}}
for(const model of models)for(const base of bases){let best:any=null;const vals=[];for(let i=0;i<500;i++){const x=run(model,base,2026+i*97+bases.indexOf(base)*3000+(model==='FSC'?100000:0));vals.push(x);if(!best||x.score>best.score)best=x}vals.sort((a,b)=>a.score-b.score);const p90=vals[Math.floor(vals.length*.9)].score;const med=vals[Math.floor(vals.length*.5)].score;console.log(JSON.stringify({model,base,best,p90,median:med}))}
