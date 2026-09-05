import { calculateQuarter } from '../lib/simulation/engine';
import { AIRCRAFT, MARKETS } from '../lib/simulation/data';
import { nextRegistration } from '../lib/simulation/registrations';
import { maxAdditionalFrequency } from '../lib/simulation/capacity';
import type { BaseCode, BusinessModel, GameState, RouteDecision, Tail } from '../lib/simulation/types';

type Summary={model:BusinessModel;base:BaseCode;mean:number;median:number;p10:number;p90:number;meanProfit:number;meanCash:number;emergencyRate:number;meanLF:number};
const bases:BaseCode[]=['IST','SAW','ESB','ADB','AYT'];
const models:BusinessModel[]=['LCC','FSC'];
const clamp=(x:number,a:number,b:number)=>Math.max(a,Math.min(b,x));
class RNG{constructor(public s=123456789){} next(){this.s=(1664525*this.s+1013904223)>>>0;return this.s/4294967296} normal(){return (this.next()+this.next()+this.next()+this.next()-2)*0.8}}

function aircraftPlan(model:BusinessModel,base:BaseCode):string[]{
 if(model==='LCC'){
  if(base==='AYT')return ['A321N','A321N','A320N','A320N'];
  if(base==='ESB')return ['A220300','A320N','A320N','A220300'];
  return ['A320N','A320N','A320N','A320N'];
 }
 if(base==='ESB')return ['A220300','A220300','A320N','A320N'];
 if(base==='IST')return ['A320N','A320N','A321N','A321N'];
 if(base==='AYT')return ['A320N','A320N','A321N','A220300'];
 return ['A220300','A320N','A320N','A321N'];
}
function makeTails(name:string,types:string[]):Tail[]{const regs:string[]=[];return types.map(t=>{const reg=nextRegistration(name,regs);regs.push(reg);return {reg,type:t,availableQuarter:1,leaseStartQuarter:1}})}
function routeScore(model:BusinessModel,m:any,base:BaseCode){
 let s=(m.demand==='Very High'?4:m.demand==='High'?3:2) - .35*m.competition;
 if(model==='LCC')s+=m.business<25?1.2:0; else s+=m.business/35;
 if(base==='AYT'&&!m.domestic&&model==='LCC')s+=1;
 if(base==='IST'&&!m.domestic&&model==='FSC')s+=.8;
 if(base==='ESB'&&model==='FSC'&&m.business>=35)s+=.8;
 return s;
}
function buildInitialState(model:BusinessModel,base:BaseCode,rng:RNG,skill:number):GameState{
 const name=`${base}${model} Air`;
 const tails=makeTails(name,aircraftPlan(model,base));
 const markets=[...MARKETS[base]].sort((a,b)=>routeScore(model,b,base)-routeScore(model,a,base));
 // 4 routes: for FSC force mix of domestic/international where possible
 let chosen=markets.slice(0,4);
 if(model==='FSC'){
  const dom=markets.filter(m=>m.domestic).slice(0,2), intl=markets.filter(m=>!m.domestic).slice(0,2); chosen=[...dom,...intl];
 }
 const state:GameState={airlineName:name,businessModel:model,base,quarter:1,cash:50_000_000,tails,routes:{},operations:{scheduleBuffer:'Balanced',crewReserve:'Standard',maintenance:'Balanced'},currentTab:'domestic',setupComplete:true,brandScore:50,customerScore:70,emergencyFinancingCount:0,results:[],journals:[]};
 let tailIdx=0;
 for(const m of chosen){
  // find first tail with space, rotate
  let selected=tails[tailIdx%tails.length]; tailIdx++;
  const baseFreq=m.demand==='Very High'?10:7;
  const jitter=rng.next()<.25?3:0;
  let freq=baseFreq+jitter;
  const fare=m.refFare*clamp(.92+.12*skill+rng.normal()*.04,.86,1.12);
  const rd:RouteDecision={destination:m.destination,domestic:m.domestic,tail:selected.reg,frequency:freq,economyFare:Math.round(fare),status:'active'};
  if(model==='LCC')rd.ancillary=skill>.72?'Medium':rng.next()<.5?'Low':'Medium';
  else {rd.businessFare=Math.round(m.refFare*(2.8+.6*skill));rd.serviceLevel=skill>.78?'Standard':'Basic';rd.cabinMode=m.business>=40?'premium':m.business<=15?'economy':'balanced';}
  state.routes[m.destination]=rd;
  // enforce capacity by clipping frequency
  const max=maxAdditionalFrequency(state,selected.reg,m.destination,0);
  state.routes[m.destination].frequency=Math.max(3,Math.min(freq,max||3));
 }
 return state;
}
function adapt(state:GameState,rng:RNG,skill:number){
 const prev=state.results.at(-1); if(!prev)return;
 // adjust route fares/frequency based on previous outcome and new season with noise
 for(const rr of prev.routeResults){
  const r=state.routes[rr.destination]; if(!r||r.status!=='active')continue;
  if(rr.loadFactor>91){r.economyFare=Math.round(r.economyFare*(1+.04*skill)); if(rr.unservedDemand>300&&skill>.68)r.frequency+=3}
  else if(rr.loadFactor<68){r.economyFare=Math.round(r.economyFare*(1-.05*skill));r.frequency=Math.max(3,r.frequency-3)}
  else if(rr.operatingResult<0&&skill>.7){r.economyFare=Math.round(r.economyFare*1.03)}
  if(state.businessModel==='FSC'){
    const m=MARKETS[state.base!].find(x=>x.destination===r.destination)!;
    if(rr.businessLoadFactor!=null&&rr.businessLoadFactor>90&&m.business>=30)r.cabinMode='premium';
    if(rr.businessLoadFactor!=null&&rr.businessLoadFactor<45)r.cabinMode='economy';
    if(r.businessFare)r.businessFare=Math.round(r.businessFare*(rr.businessLoadFactor&&rr.businessLoadFactor>90?1.04:rr.businessLoadFactor&&rr.businessLoadFactor<50?.96:1));
  }
  // clip to individual tail capacity
  const max=maxAdditionalFrequency(state,r.tail,r.destination,r.frequency);
  // maxAdditional includes no current route; treat it as total allowable with others
  r.frequency=Math.max(3,Math.min(r.frequency,max||r.frequency));
 }
 // smart operations choices for disruption quarters
 if(state.quarter===4||state.quarter===7){if(skill>.7){state.operations.scheduleBuffer='High';state.operations.crewReserve='High';state.operations.maintenance='Reliability-focused'}}
 else {state.operations.scheduleBuffer=skill>.8?'Balanced':'Lean';state.operations.crewReserve='Standard';state.operations.maintenance='Balanced'}
 // selective growth Q3/Q6 if profitable and skilled: add one aircraft and route
 if((state.quarter===3||state.quarter===6)&&prev.operatingProfit>0&&skill>.72){
   const types=aircraftPlan(state.businessModel!,state.base!); const type=types[0]; const reg=nextRegistration(state.airlineName,state.tails.map(t=>t.reg)); state.tails.push({reg,type,availableQuarter:state.quarter,leaseStartQuarter:state.quarter});
   const available=MARKETS[state.base!].filter(m=>!state.routes[m.destination]).sort((a,b)=>routeScore(state.businessModel!,b,state.base!)-routeScore(state.businessModel!,a,state.base!));
   const m=available[0]; if(m){const r:RouteDecision={destination:m.destination,domestic:m.domestic,tail:reg,frequency:7,economyFare:m.refFare,status:'active'};if(state.businessModel==='LCC')r.ancillary='Medium';else{r.businessFare=Math.round(m.refFare*3.1);r.serviceLevel='Standard';r.cabinMode=m.business>=35?'premium':'balanced'}state.routes[m.destination]=r;}
 }
}
function simulate(model:BusinessModel,base:BaseCode,seed:number){
 const rng=new RNG(seed); const skill=clamp(.55+rng.next()*.4,.55,.95); const state=buildInitialState(model,base,rng,skill); let emergency=0;
 for(let q=1;q<=8;q++){
   state.quarter=q; if(q>1)adapt(state,rng,skill);
   const result=calculateQuarter(state); state.results.push(result); state.cash=result.cash;state.brandScore=result.brandScore;state.customerScore=result.customerScore;if(result.emergencyFinancingUsed){state.emergencyFinancingCount++;emergency++}
   if(result.cash<0&&state.emergencyFinancingCount>=1)break;
 }
 const scores=state.results.map(r=>r.finalQuarterScore); const final=scores.reduce((a,b)=>a+b,0)/scores.length;
 return {score:final,profit:state.results.reduce((a,r)=>a+r.operatingProfit,0),cash:state.cash,emergency,lf:state.results.reduce((a,r)=>a+r.loadFactor,0)/state.results.length};
}
function quantile(a:number[],p:number){const x=[...a].sort((x,y)=>x-y);return x[Math.min(x.length-1,Math.max(0,Math.floor(p*(x.length-1))))]}
const summaries:Summary[]=[];
for(const model of models)for(const base of bases){const vals=[] as ReturnType<typeof simulate>[];for(let i=0;i<120;i++)vals.push(simulate(model,base,20260906+i*101+bases.indexOf(base)*997+(model==='FSC'?50000:0)));const scores=vals.map(v=>v.score);summaries.push({model,base,mean:scores.reduce((a,b)=>a+b,0)/scores.length,median:quantile(scores,.5),p10:quantile(scores,.1),p90:quantile(scores,.9),meanProfit:vals.reduce((a,v)=>a+v.profit,0)/vals.length,meanCash:vals.reduce((a,v)=>a+v.cash,0)/vals.length,emergencyRate:vals.filter(v=>v.emergency>0).length/vals.length,meanLF:vals.reduce((a,v)=>a+v.lf,0)/vals.length})}
console.log(JSON.stringify(summaries,null,2));
