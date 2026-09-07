import {AIRCRAFT,MARKETS} from './data';
import type {BaseCode,GameState,RouteDecision} from './types';
export const HARD_HOURS_DAY=13.5;
export const HEALTHY_HOURS_DAY=12.5;

export function turnaroundMinutes(state:GameState,route?:RouteDecision){
 let base=state.businessModel==='LCC'?30:45;
 const tail=route?.tail?state.tails.find(t=>t.reg===route.tail):undefined;
 const ac=tail?AIRCRAFT.find(a=>a.id===tail.type):undefined;
 if(ac?.category==='widebody')base+=15;
 if(state.businessModel==='FSC'&&route?.serviceLevel==='Premium')base+=5;
 if(state.operations.scheduleBuffer==='Lean')base-=3;
 if(state.operations.scheduleBuffer==='High')base+=5;
 return Math.max(25,base);
}
export function routeRangeFeasible(state:GameState,reg:string,destination:string){
 if(!state.base)return false;
 const tail=state.tails.find(t=>t.reg===reg); const ac=AIRCRAFT.find(a=>a.id===tail?.type);
 const m=MARKETS[state.base].find(x=>x.destination===destination);
 if(!ac||!m)return false;
 return m.distance<=ac.rangeKm;
}
export function blockHours(base:BaseCode,destination:string,state:GameState,route?:RouteDecision){
 const m=MARKETS[base].find(x=>x.destination===destination); if(!m)return 0;
 const tail=route?.tail?state.tails.find(t=>t.reg===route.tail):undefined;
 const ac=tail?AIRCRAFT.find(a=>a.id===tail.type):undefined;
 const equivalentSpeed=ac?.cruiseClass==='widebody'?820:760;
 const airborne=.55+m.distance/equivalentSpeed;
 return airborne+turnaroundMinutes(state,route)/60;
}
export function tailDailyHours(state:GameState,reg:string,excludeDest?:string){
 if(!state.base)return 0;
 return Object.values(state.routes).filter(r=>r.status==='active'&&r.tail===reg&&r.destination!==excludeDest)
   .reduce((sum,r)=>sum+blockHours(state.base!,r.destination,state,r)*r.frequency/7,0);
}
export function maxAdditionalFrequency(state:GameState,reg:string,destination:string,currentFreq=0){
 if(!state.base||!routeRangeFeasible(state,reg,destination))return 0;
 const route=state.routes[destination];
 const per=blockHours(state.base,destination,state,route); if(per<=0)return 0;
 const used=tailDailyHours(state,reg,destination);
 return Math.max(0,Math.floor((HARD_HOURS_DAY-used)*7/per));
}
