import {AIRCRAFT,BASES} from '../lib/simulation/data';
import {calculateQuarter} from '../lib/simulation/engine';
import {nextRegistration} from '../lib/simulation/registrations';
import {maxAdditionalFrequency} from '../lib/simulation/capacity';
import type {GameState} from '../lib/simulation/types';
function ok(c:any,m:string){if(!c)throw new Error(m)}
const r1=nextRegistration('Regional Express Group',[]); const r2=nextRegistration('Regional Express Group',[r1]);ok(r1.startsWith('TC-')&&r2.startsWith('TC-')&&r1!==r2,'registrations must be unique TC- codes');
const state:GameState={airlineName:'Regional Express Group',businessModel:'FSC',base:'SAW',quarter:1,cash:50_000_000,tails:[{reg:r1,type:'A320N',availableQuarter:1,leaseStartQuarter:1},{reg:r2,type:'A320N',availableQuarter:1,leaseStartQuarter:1}],routes:{AYT:{destination:'AYT',domestic:true,tail:r1,frequency:7,economyFare:60,businessFare:180,serviceLevel:'Standard',cabinMode:'custom',customC:20,status:'active'}},operations:{scheduleBuffer:'Balanced',crewReserve:'Standard',maintenance:'Balanced'},currentTab:'domestic',setupComplete:true,brandScore:50,customerScore:70,emergencyFinancingCount:0,results:[],journals:[]};
const out=calculateQuarter(state);ok(Number.isFinite(out.operatingProfit)&&Number.isFinite(out.cask)&&Number.isFinite(out.rask),'quarter KPIs must be finite');
const rr=out.routeResults[0];ok(rr.capacity===154*7*13,'20C custom A320neo must automatically imply 134Y and 154 total seats');
ok(maxAdditionalFrequency(state,r1,'ADB',0)>=3,'partially used tail should retain usable frequency on another route');
const crisis=structuredClone(state);crisis.businessModel='LCC';crisis.cash=-9_500_000;crisis.routes={};crisis.tails=[];const cr=calculateQuarter(crisis);ok(cr.emergencyFinancingUsed===true,'first liquidity crisis must trigger emergency financing');ok(cr.cash>=0,'emergency financing should restore positive cash in this test');
console.log('engine_integrity: PASS');


// v10.5 master-data integrity
for (const a of AIRCRAFT as any[]) {
  const lccSeats=Number(String(a.lcc).split(' ')[0]);
  const match=String(a.fsc).match(/(\d+)C\s*\+\s*(\d+)Y/);
  ok(!!match,`FSC configuration must parse for ${a.id}`);
  const c=Number(match![1]), y=Number(match![2]);
  ok(c*2+y<=lccSeats,`FSC cabin-space rule must hold for ${a.id}`);
  ok(a.rangeKm>0&&a.lease>0&&a.fuelIndex>0,`aircraft master data must be positive for ${a.id}`);
}
for (const b of BASES as any[]) {
  ok(!!b.economics,`base economics must exist for ${b.code}`);
  ok(b.economics.airportCostIndex>0,`airport cost index must be positive for ${b.code}`);
}
