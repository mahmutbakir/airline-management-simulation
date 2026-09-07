import {AIRCRAFT,BASES,MARKETS} from '../lib/simulation/data';
import {calculateQuarter,estimateRouteCommercials} from '../lib/simulation/engine';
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
for (const a of AIRCRAFT) {
  const lccSeats=Number(String(a.lcc).split(' ')[0]);
  const match=String(a.fsc).match(/(\d+)C\s*\+\s*(\d+)Y/);
  ok(!!match,`FSC configuration must parse for ${a.id}`);
  const c=Number(match![1]), y=Number(match![2]);
  ok(c*2+y<=lccSeats,`FSC cabin-space rule must hold for ${a.id}`);
  ok(a.rangeKm>0&&a.lease>0&&a.fuelIndex>0,`aircraft master data must be positive for ${a.id}`);
}
for (const b of BASES) {
  ok(!!b.economics,`base economics must exist for ${b.code}`);
  ok(b.economics.airportCostIndex>0,`airport cost index must be positive for ${b.code}`);
}


// v10.7 deterministic teaching/balance tests
function makeState(model:'LCC'|'FSC',base:'IST'|'SAW'|'ESB'|'ADB'|'AYT',tailType:string,reg:string):GameState{
 return {
  airlineName:'Balance Test',businessModel:model,base,quarter:1,cash:50_000_000,
  tails:[{reg,type:tailType as any,availableQuarter:1,leaseStartQuarter:1}],
  routes:{},
  operations:{scheduleBuffer:'Balanced',crewReserve:'Standard',maintenance:'Balanced'},
  currentTab:'domestic',setupComplete:true,brandScore:50,customerScore:70,
  emergencyFinancingCount:0,results:[],journals:[]
 };
}

// 1) A well-matched LCC case should produce a healthy LF and finite unit economics.
const lcc=makeState('LCC','SAW','A320N','TC-LCC');
lcc.routes.ADB={destination:'ADB',domestic:true,tail:'TC-LCC',frequency:7,economyFare:55,ancillary:'Medium',status:'active'};
const lccOut=calculateQuarter(lcc),lccRoute=lccOut.routeResults[0];
ok(lccRoute.loadFactor>=70,'reference SAW LCC route should produce a healthy LF');
ok(Number.isFinite(lccRoute.rask)&&Number.isFinite(lccRoute.cask),'LCC unit economics must remain finite');

// 2) FSC feeder connectivity should increase forecast demand on an international route.
const fscNoFeed=makeState('FSC','IST','B789','TC-WID');
fscNoFeed.routes.JFK={destination:'JFK',domestic:false,tail:'TC-WID',frequency:6,economyFare:480,businessFare:1440,serviceLevel:'Premium',cabinMode:'balanced',status:'active'};
const jfkMarket=MARKETS.IST.find(m=>m.destination==='JFK')!;
const jfkWithoutFeed=estimateRouteCommercials(fscNoFeed,fscNoFeed.routes.JFK,jfkMarket);

const fsc=structuredClone(fscNoFeed);
fsc.tails.push({reg:'TC-FSC',type:'A320N',availableQuarter:1,leaseStartQuarter:1});
fsc.routes.ESB={destination:'ESB',domestic:true,tail:'TC-FSC',frequency:7,economyFare:70,businessFare:210,serviceLevel:'Standard',cabinMode:'balanced',status:'active'};
const jfkWithFeed=estimateRouteCommercials(fsc,fsc.routes.JFK,jfkMarket);
const fscOut=calculateQuarter(fsc);
const fscIntl=fscOut.routeResults.find(r=>r.destination==='JFK')!;
ok(jfkWithFeed.modelBenefitPct>jfkWithoutFeed.modelBenefitPct,'FSC feeder network should increase the transfer-traffic benefit on JFK');
ok(jfkWithFeed.passengers>jfkWithoutFeed.passengers,'FSC feeder network should increase forecast JFK passengers');

// 3) Oversizing a medium-demand market should reduce LF versus a right-sized narrowbody.
const right=makeState('LCC','ESB','A320N','TC-RGT');
right.routes.AMS={destination:'AMS',domestic:false,tail:'TC-RGT',frequency:3,economyFare:145,ancillary:'Medium',status:'active'};
const wide=makeState('LCC','ESB','A333','TC-WDE');
wide.routes.AMS={destination:'AMS',domestic:false,tail:'TC-WDE',frequency:3,economyFare:145,ancillary:'Medium',status:'active'};
const rightLf=calculateQuarter(right).routeResults[0].loadFactor;
const wideLf=calculateQuarter(wide).routeResults[0].loadFactor;
ok(rightLf>wideLf+15,'oversized A330 should materially reduce LF versus A320neo on ESB-AMS');

// 4) Underpricing should raise LF but can weaken RASK.
const normal=makeState('LCC','SAW','A320N','TC-NRM');
normal.routes.ADB={destination:'ADB',domestic:true,tail:'TC-NRM',frequency:7,economyFare:55,ancillary:'Medium',status:'active'};
const cheap=makeState('LCC','SAW','A320N','TC-CHP');
cheap.routes.ADB={destination:'ADB',domestic:true,tail:'TC-CHP',frequency:7,economyFare:40,ancillary:'Medium',status:'active'};
const normalR=calculateQuarter(normal).routeResults[0],cheapR=calculateQuarter(cheap).routeResults[0];
ok(cheapR.loadFactor>=normalR.loadFactor,'lower fare should not reduce LF in the reference pricing test');
ok(cheapR.rask<normalR.rask,'deep underpricing should reduce RASK despite stronger demand');

// 5) Yield must be finite and positive where passengers are carried.
ok((fscIntl.yield||0)>0&&(lccRoute.yield||0)>0,'route Yield must be positive when passengers are carried');
