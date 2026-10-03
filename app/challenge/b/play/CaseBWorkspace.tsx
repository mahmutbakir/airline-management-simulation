'use client';
import {useEffect,useMemo,useState} from 'react'; import Link from 'next/link';
import {CASE_B,CASE_B_AIRCRAFT,CASE_B_MARKETS,CASE_B_STARTING_FLEET,CASE_B_RESTRUCTURING,type CaseBBusinessModel,type CaseBAircraftId,type CaseBFleetOrder} from '@/lib/challenge/caseB';
import {loadChallengeRun,saveChallengeQuarter,saveChallengeRun} from '@/lib/challenge/persistence';
import {CASE_B_BUFFER_WEEKLY,CASE_B_COMPETITORS,caseBCabinFor,caseBTailUsage,caseBTailUsageDynamic,processCaseBQ1,processCaseBQuarter,type CaseBFleetTail,type CaseBAncillary,type CaseBCrewReserve,type CaseBMaintenance,type CaseBScheduleBuffer} from '@/lib/challenge/caseBEngine';
type Stage='brief'|'fleet'|'network'|'allocate'|'operations'|'results'|'restructure'|'q2ready'|'q2network'|'q2allocate'|'q2operations'|'q2results'|'q2restructure'|'q3ready'|'q3network'|'q3allocate'|'q3operations'|'q3results'|'q3restructure'|'q4ready'|'q4network'|'q4allocate'|'q4operations'|'q4results'|'final'; type Plan={active:boolean;fare:number;frequency:number}; const money=(n:number)=>new Intl.NumberFormat('en-GB',{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(n),pct=(n:number|null)=>n==null?'—':`${(n*100).toFixed(1)}%`;
export default function CaseBWorkspace(){
 const [stage,setStage]=useState<Stage>('brief'),[orders,setOrders]=useState<CaseBFleetOrder[]>([]),[model,setModel]=useState<CaseBBusinessModel|null>(null),[buffer,setBuffer]=useState<CaseBScheduleBuffer>('Balanced'),[crew,setCrew]=useState<CaseBCrewReserve>('Standard'),[maintenance,setMaintenance]=useState<CaseBMaintenance>('Balanced'),[ancillary,setAncillary]=useState<CaseBAncillary>('Medium');
 const [q2Buffer,setQ2Buffer]=useState<CaseBScheduleBuffer>('Balanced'),[q2Crew,setQ2Crew]=useState<CaseBCrewReserve>('Standard'),[q2Maintenance,setQ2Maintenance]=useState<CaseBMaintenance>('Balanced'),[q2Ancillary,setQ2Ancillary]=useState<CaseBAncillary>('Medium');
 const [q3Buffer,setQ3Buffer]=useState<CaseBScheduleBuffer>('Balanced'),[q3Crew,setQ3Crew]=useState<CaseBCrewReserve>('Standard'),[q3Maintenance,setQ3Maintenance]=useState<CaseBMaintenance>('Balanced'),[q3Ancillary,setQ3Ancillary]=useState<CaseBAncillary>('Medium');
 const [q4Buffer,setQ4Buffer]=useState<CaseBScheduleBuffer>('Balanced'),[q4Crew,setQ4Crew]=useState<CaseBCrewReserve>('Standard'),[q4Maintenance,setQ4Maintenance]=useState<CaseBMaintenance>('Balanced'),[q4Ancillary,setQ4Ancillary]=useState<CaseBAncillary>('Medium');
 const [persistenceReady,setPersistenceReady]=useState(false),[persistenceError,setPersistenceError]=useState('');
 const [plans,setPlans]=useState<Record<string,Plan>>(()=>Object.fromEntries(CASE_B_MARKETS.map(m=>[m.destination,{active:m.startingActive,fare:m.startingFare,frequency:m.startingFrequency}]))),[assignments,setAssignments]=useState<Record<string,number[]>>(()=>Object.fromEntries(CASE_B_MARKETS.map(m=>[m.destination,Array(6).fill(0)]))),[cabin,setCabin]=useState<Record<string,number>>(()=>Object.fromEntries(CASE_B_STARTING_FLEET.map(t=>[t.tail,20])));
 const active=CASE_B_MARKETS.filter(m=>plans[m.destination].active&&plans[m.destination].frequency>0),usage=useMemo(()=>caseBTailUsage(assignments),[assignments]),cap=CASE_B_BUFFER_WEEKLY[buffer];
 const routeAssigned=(d:string)=>assignments[d].reduce((a,b)=>a+b,0),allocationOk=active.every(m=>routeAssigned(m.destination)===plans[m.destination].frequency)&&CASE_B_MARKETS.filter(m=>!plans[m.destination].active).every(m=>routeAssigned(m.destination)===0)&&usage.every(u=>u.weeklyHours<=cap+.001);
 const result=useMemo(()=>model&&allocationOk?processCaseBQ1({businessModel:model,plans,assignments,cabin,buffer,crewReserve:crew,maintenance,ancillary}):null,[model,allocationOk,plans,assignments,cabin,buffer,crew,maintenance,ancillary]);
 const projectedFleetCount=CASE_B_STARTING_FLEET.length+orders.filter(o=>o.action==='ADD').length-orders.filter(o=>o.action==='REMOVE').length;
 const removedTails=new Set(orders.filter(o=>o.action==='REMOVE').map(o=>o.tail));
 const transitionCost=orders.length*CASE_B_RESTRUCTURING.transitionCostPerAircraftEur;
 const addOrder=(aircraftId:CaseBAircraftId)=>{if(projectedFleetCount>=CASE_B_RESTRUCTURING.maxFleet||orders.filter(o=>o.action==='ADD').length>=CASE_B_RESTRUCTURING.maxAdditionsPerWindow)return;setOrders(o=>[...o,{action:'ADD',aircraftId}])};
 const toggleRemove=(tail:string,aircraftId:CaseBAircraftId)=>{setOrders(o=>o.some(x=>x.action==='REMOVE'&&x.tail===tail)?o.filter(x=>!(x.action==='REMOVE'&&x.tail===tail)):[...o,{action:'REMOVE',tail,aircraftId}])};
 const cancelAdd=(idx:number)=>setOrders(o=>o.filter((_,i)=>i!==idx));
 const q2Fleet:CaseBFleetTail[]=useMemo(()=>{let seq=1;const retained=CASE_B_STARTING_FLEET.filter(t=>!removedTails.has(t.tail)).map(t=>({tail:t.tail,aircraftId:t.aircraftId,condition:result?result.tailConditionClose[CASE_B_STARTING_FLEET.findIndex(x=>x.tail===t.tail)]:t.condition}));const used=new Set<string>(retained.map(t=>t.tail));const added=orders.filter(o=>o.action==='ADD').map(o=>{let tail='TC-SB'+String(seq++).padStart(2,'0');while(used.has(tail))tail='TC-SB'+String(seq++).padStart(2,'0');used.add(tail);return{tail,aircraftId:o.aircraftId,condition:88}});return [...retained,...added]},[orders,result]);
 const [q2Plans,setQ2Plans]=useState<Record<string,Plan>>(()=>Object.fromEntries(CASE_B_MARKETS.map(m=>[m.destination,{active:m.startingActive,fare:m.startingFare,frequency:m.startingFrequency}]))),[q2Assignments,setQ2Assignments]=useState<Record<string,number[]>>(()=>Object.fromEntries(CASE_B_MARKETS.map(m=>[m.destination,Array(8).fill(0)]))),[q2Cabin,setQ2Cabin]=useState<Record<string,number>>({});
 const q2Active=CASE_B_MARKETS.filter(m=>q2Plans[m.destination].active&&q2Plans[m.destination].frequency>0),q2Usage=useMemo(()=>caseBTailUsageDynamic(q2Fleet,q2Assignments),[q2Fleet,q2Assignments]),q2Cap=CASE_B_BUFFER_WEEKLY[buffer];
 const q2RouteAssigned=(d:string)=>q2Assignments[d].slice(0,q2Fleet.length).reduce((a,b)=>a+b,0),q2AllocationOk=q2Active.every(m=>q2RouteAssigned(m.destination)===q2Plans[m.destination].frequency)&&CASE_B_MARKETS.filter(m=>!q2Plans[m.destination].active).every(m=>q2RouteAssigned(m.destination)===0)&&q2Usage.every(u=>u.weeklyHours<=q2Cap+.001);
 const q2Result=useMemo(()=>model&&result&&q2AllocationOk?processCaseBQuarter({quarter:'Q2',openingCash:result.closingCash-transitionCost,perceivedOtp:result.otp,fleet:q2Fleet,businessModel:model,plans:q2Plans,assignments:q2Assignments,cabin:q2Cabin,buffer:q2Buffer,crewReserve:q2Crew,maintenance:q2Maintenance,ancillary:q2Ancillary}):null,[model,result,q2AllocationOk,q2Fleet,q2Plans,q2Assignments,q2Cabin,q2Buffer,q2Crew,q2Maintenance,q2Ancillary,transitionCost]);
 const [q3Orders,setQ3Orders]=useState<CaseBFleetOrder[]>([]),[q3Plans,setQ3Plans]=useState<Record<string,Plan>>(()=>Object.fromEntries(CASE_B_MARKETS.map(m=>[m.destination,{active:m.startingActive,fare:m.startingFare,frequency:m.startingFrequency}]))),[q3Assignments,setQ3Assignments]=useState<Record<string,number[]>>(()=>Object.fromEntries(CASE_B_MARKETS.map(m=>[m.destination,Array(8).fill(0)]))),[q3Cabin,setQ3Cabin]=useState<Record<string,number>>({});
 const q3Removed=new Set(q3Orders.filter(o=>o.action==='REMOVE').map(o=>o.tail)),q3TransitionCost=q3Orders.length*CASE_B_RESTRUCTURING.transitionCostPerAircraftEur,q3Projected=q2Fleet.length+q3Orders.filter(o=>o.action==='ADD').length-q3Orders.filter(o=>o.action==='REMOVE').length;
 const q3Fleet:CaseBFleetTail[]=useMemo(()=>{if(!q2Result)return q2Fleet;let seq=1;const retained=q2Fleet.filter(t=>!q3Removed.has(t.tail)).map((t,i0)=>{const i=q2Fleet.findIndex(x=>x.tail===t.tail);return{tail:t.tail,aircraftId:t.aircraftId,condition:q2Result.tailConditionClose[i]??t.condition}});const used=new Set<string>(retained.map(t=>t.tail));const added=q3Orders.filter(o=>o.action==='ADD').map(o=>{let tail='TC-SC'+String(seq++).padStart(2,'0');while(used.has(tail))tail='TC-SC'+String(seq++).padStart(2,'0');used.add(tail);return{tail,aircraftId:o.aircraftId,condition:88}});return[...retained,...added]},[q2Fleet,q2Result,q3Orders]);
 const q3Active=CASE_B_MARKETS.filter(m=>q3Plans[m.destination].active&&q3Plans[m.destination].frequency>0),q3Usage=useMemo(()=>caseBTailUsageDynamic(q3Fleet,q3Assignments),[q3Fleet,q3Assignments]),q3Cap=CASE_B_BUFFER_WEEKLY[buffer];
 const q3RouteAssigned=(d:string)=>q3Assignments[d].slice(0,q3Fleet.length).reduce((a,b)=>a+b,0),q3AllocationOk=q3Active.every(m=>q3RouteAssigned(m.destination)===q3Plans[m.destination].frequency)&&CASE_B_MARKETS.filter(m=>!q3Plans[m.destination].active).every(m=>q3RouteAssigned(m.destination)===0)&&q3Usage.every(u=>u.weeklyHours<=q3Cap+.001);
 const q3Result=useMemo(()=>model&&q2Result&&q3AllocationOk?processCaseBQuarter({quarter:'Q3',openingCash:q2Result.closingCash-q3TransitionCost,perceivedOtp:q2Result.otp,fleet:q3Fleet,businessModel:model,plans:q3Plans,assignments:q3Assignments,cabin:q3Cabin,buffer:q3Buffer,crewReserve:q3Crew,maintenance:q3Maintenance,ancillary:q3Ancillary}):null,[model,q2Result,q3AllocationOk,q3Fleet,q3Plans,q3Assignments,q3Cabin,q3Buffer,q3Crew,q3Maintenance,q3Ancillary,q3TransitionCost]);
 const addQ3Order=(aircraftId:CaseBAircraftId)=>{if(q3Projected>=CASE_B_RESTRUCTURING.maxFleet||q3Orders.filter(o=>o.action==='ADD').length>=CASE_B_RESTRUCTURING.maxAdditionsPerWindow)return;setQ3Orders(o=>[...o,{action:'ADD',aircraftId}])};
 const toggleQ3Remove=(tail:string,aircraftId:CaseBAircraftId)=>setQ3Orders(o=>o.some(x=>x.action==='REMOVE'&&x.tail===tail)?o.filter(x=>!(x.action==='REMOVE'&&x.tail===tail)):[...o,{action:'REMOVE',tail,aircraftId}]);
 const setQ3Freq=(d:string,v:number)=>setQ3Plans(p=>({...p,[d]:{...p[d],frequency:v,active:v>0}})); const setQ3A=(d:string,i:number,v:number)=>setQ3Assignments(a=>({...a,[d]:a[d].map((x,j)=>j===i?v:x)}));
 const enterQ3=()=>{setQ3Plans(Object.fromEntries(CASE_B_MARKETS.map(m=>[m.destination,{...q2Plans[m.destination]}])));setQ3Cabin({...q2Cabin});setStage('q3ready')};
 const [q4Orders,setQ4Orders]=useState<CaseBFleetOrder[]>([]),[q4Plans,setQ4Plans]=useState<Record<string,Plan>>(()=>Object.fromEntries(CASE_B_MARKETS.map(m=>[m.destination,{active:m.startingActive,fare:m.startingFare,frequency:m.startingFrequency}]))),[q4Assignments,setQ4Assignments]=useState<Record<string,number[]>>(()=>Object.fromEntries(CASE_B_MARKETS.map(m=>[m.destination,Array(8).fill(0)]))),[q4Cabin,setQ4Cabin]=useState<Record<string,number>>({});
 const q4Removed=new Set(q4Orders.filter(o=>o.action==='REMOVE').map(o=>o.tail)),q4TransitionCost=q4Orders.length*CASE_B_RESTRUCTURING.transitionCostPerAircraftEur,q4Projected=q3Fleet.length+q4Orders.filter(o=>o.action==='ADD').length-q4Orders.filter(o=>o.action==='REMOVE').length;
 const q4Fleet:CaseBFleetTail[]=useMemo(()=>{if(!q3Result)return q3Fleet;let seq=1;const retained=q3Fleet.filter(t=>!q4Removed.has(t.tail)).map(t=>{const i=q3Fleet.findIndex(x=>x.tail===t.tail);return{tail:t.tail,aircraftId:t.aircraftId,condition:q3Result.tailConditionClose[i]??t.condition}});const used=new Set<string>(retained.map(t=>t.tail));const added=q4Orders.filter(o=>o.action==='ADD').map(o=>{let tail='TC-SD'+String(seq++).padStart(2,'0');while(used.has(tail))tail='TC-SD'+String(seq++).padStart(2,'0');used.add(tail);return{tail,aircraftId:o.aircraftId,condition:88}});return[...retained,...added]},[q3Fleet,q3Result,q4Orders]);
 const q4Active=CASE_B_MARKETS.filter(m=>q4Plans[m.destination].active&&q4Plans[m.destination].frequency>0),q4Usage=useMemo(()=>caseBTailUsageDynamic(q4Fleet,q4Assignments),[q4Fleet,q4Assignments]),q4Cap=CASE_B_BUFFER_WEEKLY[buffer];
 const q4RouteAssigned=(d:string)=>q4Assignments[d].slice(0,q4Fleet.length).reduce((a,b)=>a+b,0),q4AllocationOk=q4Active.every(m=>q4RouteAssigned(m.destination)===q4Plans[m.destination].frequency)&&CASE_B_MARKETS.filter(m=>!q4Plans[m.destination].active).every(m=>q4RouteAssigned(m.destination)===0)&&q4Usage.every(u=>u.weeklyHours<=q4Cap+.001);
 const q4Result=useMemo(()=>model&&q3Result&&q4AllocationOk?processCaseBQuarter({quarter:'Q4',openingCash:q3Result.closingCash-q4TransitionCost,perceivedOtp:q3Result.otp,fleet:q4Fleet,businessModel:model,plans:q4Plans,assignments:q4Assignments,cabin:q4Cabin,buffer:q4Buffer,crewReserve:q4Crew,maintenance:q4Maintenance,ancillary:q4Ancillary}):null,[model,q3Result,q4AllocationOk,q4Fleet,q4Plans,q4Assignments,q4Cabin,q4Buffer,q4Crew,q4Maintenance,q4Ancillary,q4TransitionCost]);
 const addQ4Order=(aircraftId:CaseBAircraftId)=>{if(q4Projected>=CASE_B_RESTRUCTURING.maxFleet||q4Orders.filter(o=>o.action==='ADD').length>=CASE_B_RESTRUCTURING.maxAdditionsPerWindow)return;setQ4Orders(o=>[...o,{action:'ADD',aircraftId}])};
 const toggleQ4Remove=(tail:string,aircraftId:CaseBAircraftId)=>setQ4Orders(o=>o.some(x=>x.action==='REMOVE'&&x.tail===tail)?o.filter(x=>!(x.action==='REMOVE'&&x.tail===tail)):[...o,{action:'REMOVE',tail,aircraftId}]);
 const setQ4Freq=(d:string,v:number)=>setQ4Plans(p=>({...p,[d]:{...p[d],frequency:v,active:v>0}})); const setQ4A=(d:string,i:number,v:number)=>setQ4Assignments(a=>({...a,[d]:a[d].map((x,j)=>j===i?v:x)}));
 const enterQ4=()=>{setQ4Plans(Object.fromEntries(CASE_B_MARKETS.map(m=>[m.destination,{...q3Plans[m.destination]}])));setQ4Cabin({...q3Cabin});setStage('q4ready')};
 const currentQuarter=stage.startsWith('q4')||stage==='final'?4:stage.startsWith('q3')?3:stage.startsWith('q2')?2:1;
 const persistedState=()=>({stage,orders,model,buffer,crew,maintenance,ancillary,plans,assignments,cabin,q2Plans,q2Assignments,q2Cabin,q3Orders,q3Plans,q3Assignments,q3Cabin,q4Orders,q4Plans,q4Assignments,q4Cabin});
 useEffect(()=>{let live=true;(async()=>{try{const run=await loadChallengeRun('B');if(run?.state&&live){const s=run.state as Partial<ReturnType<typeof persistedState>>;if(s.stage)setStage(s.stage);if(s.orders)setOrders(s.orders);if(s.model)setModel(s.model);if(s.buffer)setBuffer(s.buffer);if(s.crew)setCrew(s.crew);if(s.maintenance)setMaintenance(s.maintenance);if(s.ancillary)setAncillary(s.ancillary);if(s.plans)setPlans(s.plans);if(s.assignments)setAssignments(s.assignments);if(s.cabin)setCabin(s.cabin);if(s.q2Plans)setQ2Plans(s.q2Plans);if(s.q2Assignments)setQ2Assignments(s.q2Assignments);if(s.q2Cabin)setQ2Cabin(s.q2Cabin);if(s.q3Orders)setQ3Orders(s.q3Orders);if(s.q3Plans)setQ3Plans(s.q3Plans);if(s.q3Assignments)setQ3Assignments(s.q3Assignments);if(s.q3Cabin)setQ3Cabin(s.q3Cabin);if(s.q4Orders)setQ4Orders(s.q4Orders);if(s.q4Plans)setQ4Plans(s.q4Plans);if(s.q4Assignments)setQ4Assignments(s.q4Assignments);if(s.q4Cabin)setQ4Cabin(s.q4Cabin)}}catch(e){if(live)setPersistenceError(e instanceof Error?e.message:'Unable to restore Case B')}finally{if(live)setPersistenceReady(true)}})();return()=>{live=false}},[]);
 useEffect(()=>{if(!persistenceReady)return;const timer=setTimeout(()=>{saveChallengeRun('B',currentQuarter,persistedState(),stage==='final'?'completed':'in_progress').catch(e=>setPersistenceError(e instanceof Error?e.message:'Unable to save Case B'))},250);return()=>clearTimeout(timer)},[persistenceReady,stage,orders,model,buffer,crew,maintenance,ancillary,plans,assignments,cabin,q2Plans,q2Assignments,q2Cabin,q3Orders,q3Plans,q3Assignments,q3Cabin,q4Orders,q4Plans,q4Assignments,q4Cabin,currentQuarter]);
 useEffect(()=>{if(!persistenceReady)return;if(stage==='results'&&result)saveChallengeQuarter('B',1,{businessModel:model,plans,assignments,cabin,buffer,crewReserve:crew,maintenance,ancillary},result).catch(e=>setPersistenceError(e instanceof Error?e.message:'Unable to save Q1'));if(stage==='q2results'&&q2Result)saveChallengeQuarter('B',2,{businessModel:model,orders,plans:q2Plans,assignments:q2Assignments,cabin:q2Cabin,buffer,crewReserve:crew,maintenance,ancillary},q2Result).catch(e=>setPersistenceError(e instanceof Error?e.message:'Unable to save Q2'));if(stage==='q3results'&&q3Result)saveChallengeQuarter('B',3,{businessModel:model,orders:q3Orders,plans:q3Plans,assignments:q3Assignments,cabin:q3Cabin,buffer,crewReserve:crew,maintenance,ancillary},q3Result).catch(e=>setPersistenceError(e instanceof Error?e.message:'Unable to save Q3'));if(stage==='q4results'&&q4Result)saveChallengeQuarter('B',4,{businessModel:model,orders:q4Orders,plans:q4Plans,assignments:q4Assignments,cabin:q4Cabin,buffer,crewReserve:crew,maintenance,ancillary},q4Result).catch(e=>setPersistenceError(e instanceof Error?e.message:'Unable to save Q4'))},[persistenceReady,stage,result,q2Result,q3Result,q4Result]);
 const caseOperatingResult=(result?.operatingProfit||0)+(q2Result?.operatingProfit||0)+(q3Result?.operatingProfit||0)+(q4Result?.operatingProfit||0)-transitionCost-q3TransitionCost-q4TransitionCost;
 const setQ2Freq=(d:string,v:number)=>setQ2Plans(p=>({...p,[d]:{...p[d],frequency:v,active:v>0}})); const setQ2A=(d:string,i:number,v:number)=>setQ2Assignments(a=>({...a,[d]:a[d].map((x,j)=>j===i?v:x)}));
 const setFreq=(d:string,v:number)=>setPlans(p=>({...p,[d]:{...p[d],frequency:v,active:v>0}})); const setA=(d:string,i:number,v:number)=>setAssignments(a=>({...a,[d]:a[d].map((x,j)=>j===i?v:x)}));
 return <main className="shell challengeWorkspace"><header className="dashboardHeader challengeHeader"><div><span className="eyebrow">CHALLENGE TRAINING · CASE B · Q1</span><h1>Fleet &amp; Network Strategy</h1><p className="lead">Match gauge, frequency and market demand without breaking the schedule.</p></div><Link className="btn alt" href="/challenge/b">← Case Brief</Link></header>
 {persistenceError&&<div className="validationError">{persistenceError}</div>}
 <section className="briefHero card"><div className="briefIdentity"><div className="caseLetter large">B</div><div><span className="caseStage">GROW</span><h2>Healthy strategic airline</h2><p>ADB base · fixed competition · inherited mixed fleet · four-quarter seasonal case.</p></div></div><div className="briefFacts"><div><small>Opening cash</small><strong>{money(CASE_B.startingCashEur)}</strong></div><div><small>Fleet</small><strong>6 aircraft · 2 families</strong></div><div><small>Reliability</small><strong>{CASE_B.startingOtp}% OTP · {CASE_B.startingCompletion}% CF</strong></div><div><small>Stage</small><strong>{stage.toUpperCase()}</strong></div></div></section>
 {stage==='brief'&&<section className="challengeWorkspaceBody"><div className="briefColumns"><div className="card"><span className="stepTag">INHERITED FLEET</span><h2>Portfolio problem from day one</h2>{CASE_B_STARTING_FLEET.map(t=>{const a=CASE_B_AIRCRAFT.find(x=>x.id===t.aircraftId)!;return <div className="briefPrinciple" key={t.tail}><b>{t.tail} · {a.name}</b><span>{a.allYSeats}Y · condition {t.condition}/100 · {money(a.annualFixedCostEur)}/yr</span></div>})}</div><div className="card"><span className="stepTag">BUSINESS MODEL</span><h2>Choose once</h2><div className="opsDecision"><div>{(['LCC','FSC'] as const).map(x=><button key={x} className={model===x?'selected':''} onClick={()=>setModel(x)}>{x}</button>)}</div></div><p className="muted">The model locks when Q1 begins. FSC cabin configuration is handled tail by tail before execution.</p><button className="btn challengeBtn" disabled={!model} onClick={()=>setStage('fleet')}>Inspect Aircraft →</button></div></div></section>}
 {stage==='fleet'&&<section className="challengeWorkspaceBody"><div className="card"><span className="stepTag">AIRCRAFT REGISTRY</span><h2>Gauge economics</h2><div className="caseGrid">{CASE_B_AIRCRAFT.map(a=><article className="caseCard" key={a.id}><h3>{a.name}</h3><p>{a.teaching}</p><div className="caseFacts"><div><small>Seats</small><b>{a.allYSeats}Y</b></div><div><small>Fuel</small><b>{a.fuelKgPerHour} kg/h</b></div><div><small>TAT</small><b>{a.turnaroundMin}m</b></div><div><small>Fixed</small><b>{money(a.annualFixedCostEur)}</b></div></div></article>)}</div><div className="workspaceNext"><button className="btn alt" onClick={()=>setStage('brief')}>← Back</button><button className="btn challengeBtn" onClick={()=>setStage('network')}>Plan Network →</button></div></div></section>}
 {stage==='network'&&<section className="challengeWorkspaceBody"><div className="card"><span className="stepTag">Q1 COMMERCIAL PLAN</span><h2>Ten ADB markets</h2><div className="routeResultTable"><div className="routeResultRow head"><span>Route</span><span>Competitor</span><span>Ref</span><span>Fare</span><span>RT/wk</span><span>Market</span></div>{CASE_B_MARKETS.map(m=>{const c=CASE_B_COMPETITORS[m.destination];return <div className="routeResultRow" key={m.destination}><b>ADB → {m.destination}</b><span>{c.name} €{c.fare}/{c.frequency}</span><span>€{m.referenceFare}/{m.referenceFrequency}</span><span><input className="input" type="number" value={plans[m.destination].fare} onChange={e=>setPlans(p=>({...p,[m.destination]:{...p[m.destination],fare:+e.target.value}}))}/></span><span><input className="input" type="number" min="0" max="42" value={plans[m.destination].frequency} onChange={e=>setFreq(m.destination,Math.max(0,Math.floor(+e.target.value||0)))}/></span><span>{(m.annualMarket/1000).toFixed(0)}k</span></div>})}</div><div className="workspaceNext"><button className="btn alt" onClick={()=>setStage('fleet')}>← Aircraft</button><button className="btn challengeBtn" disabled={!active.length} onClick={()=>setStage('allocate')}>Allocate Tails →</button></div></div></section>}
 {stage==='allocate'&&<section className="challengeWorkspaceBody"><div className="card caseBAllocation"><span className="stepTag">AIRCRAFT ALLOCATION</span><h2>Assign each planned round trip to an aircraft</h2><p className="lead">For every route, distribute the planned RT/week across the six aircraft. The allocated total must exactly match the route plan. Aircraft must also stay within the weekly schedule-capacity limit.</p><div className="allocationGuide"><b>How to complete this screen</b><span>Example: if AYT is planned at 10 RT/week, you could assign 4 RT to TC-SAA and 6 RT to TC-SAB. The route is complete when the total reaches 10 of 10.</span></div>{model==='FSC'&&<><h3 className="allocationSectionTitle">Cabin configuration</h3><div className="allocationCabinGrid">{CASE_B_STARTING_FLEET.map(t=>{const ac=CASE_B_AIRCRAFT.find(a=>a.id===t.aircraftId)!,cab=caseBCabinFor(ac.allYSeats,'FSC',cabin[t.tail]);return <article className="allocationCabinCard" key={t.tail}><div><b>{t.tail}</b><small>{ac.name}</small></div><label>Business seats<input className="input" type="number" min="8" max="40" step="4" value={cabin[t.tail]} onChange={e=>setCabin(c=>({...c,[t.tail]:Math.max(8,Math.min(40,Math.floor((+e.target.value||8)/4)*4))}))}/></label><span>{cab.c}C / {cab.y}Y</span></article>})}</div></>}
 <h3 className="allocationSectionTitle">Route allocation</h3><div className="allocationRouteGrid">{active.map(m=>{const assigned=routeAssigned(m.destination),planned=plans[m.destination].frequency,complete=assigned===planned;return <article className={`allocationRouteCard ${complete?'isComplete':''}`} key={m.destination}><div className="allocationRouteHead"><div><small>ADB route</small><h3>ADB → {m.destination}</h3></div><div className="allocationPlan"><small>Planned</small><b>{planned} RT/week</b></div></div><div className="allocationTailGrid">{CASE_B_STARTING_FLEET.map((t,i)=>{const ac=CASE_B_AIRCRAFT.find(a=>a.id===t.aircraftId)!;return <label className="allocationTailInput" key={t.tail}><span><b>{t.tail}</b><small>{ac.name}</small></span><span className="allocationInputWrap"><input className="input" type="number" min="0" max={planned} value={assignments[m.destination][i]} onChange={e=>setA(m.destination,i,Math.max(0,Math.floor(+e.target.value||0)))}/><small>RT</small></span></label>})}</div><div className={`allocationProgress ${complete?'complete':'incomplete'}`}><span>{complete?'Complete':assigned<planned?`${planned-assigned} more RT needed`:`Remove ${assigned-planned} RT`}</span><b>{assigned} of {planned} RT allocated</b></div></article>})}</div>
 <h3 className="allocationSectionTitle">Aircraft utilisation</h3><p className="allocationHint">Schedule capacity is {cap} occupancy hours per aircraft/week. Occupancy includes block time + turnaround.</p><div className="allocationUsageGrid">{usage.map(u=>{const t=CASE_B_STARTING_FLEET.find(x=>x.tail===u.tail),ac=t?CASE_B_AIRCRAFT.find(a=>a.id===t.aircraftId):undefined,over=u.weeklyHours>cap,util=Math.round((u.weeklyHours/cap)*100);return <article className={`allocationUsageCard ${over?'isOver':''}`} key={u.tail}><div className="allocationUsageHead"><div><b>{u.tail}</b><small>{ac?.name}</small></div><strong>{util}%</strong></div><div className="allocationBar" aria-label={`${u.tail} ${util}% utilised`}><span style={{width:`${Math.min(100,util)}%`}}/></div><div className="allocationUsageFoot"><b>{u.weeklyHours.toFixed(1)} / {cap} h</b><span>{over?'Over capacity':'weekly capacity used'}</span></div></article>})}</div>{!allocationOk&&<div className="briefPrinciple allocationGate"><b>Allocation incomplete</b><span>Every route must reach its exact planned RT total and every aircraft must remain within schedule capacity. Complete the highlighted route cards before continuing.</span></div>}<div className="workspaceNext"><button className="btn alt" onClick={()=>setStage('network')}>← Network</button><button className="btn challengeBtn" disabled={!allocationOk} onClick={()=>setStage('operations')}>Operations →</button></div></div></section>}
 {stage==='operations'&&<section className="challengeWorkspaceBody"><div className="card"><span className="stepTag">Q1 OPERATIONS</span><h2>Choose the operating posture</h2><div className="caseGrid"><Choice title="Schedule Buffer" value={buffer} options={['Lean','Balanced','High']} set={v=>setBuffer(v as CaseBScheduleBuffer)}/><Choice title="Crew Reserve" value={crew} options={['Lean','Standard','High']} set={v=>setCrew(v as CaseBCrewReserve)}/><Choice title="Maintenance" value={maintenance} options={['Cost-focused','Balanced','Reliability-focused']} set={v=>setMaintenance(v as CaseBMaintenance)}/><Choice title="Ancillary" value={ancillary} options={['Low','Medium','High']} set={v=>setAncillary(v as CaseBAncillary)}/></div>{usage.some(u=>u.weeklyHours>cap)&&<div className="briefPrinciple"><b>Schedule became infeasible</b><span>Your selected buffer lowers available schedule capacity. Return to allocation or choose a feasible buffer.</span></div>}<div className="workspaceNext"><button className="btn alt" onClick={()=>setStage('allocate')}>← Allocation</button><button className="btn challengeBtn" disabled={!allocationOk} onClick={()=>setStage('results')}>Run Q1 →</button></div></div></section>}
 {stage==='results'&&result&&<section className="challengeWorkspaceBody"><div className="card"><span className="stepTag">Q1 RESULT</span><h2>{result.operatingProfit>=0?'Profitable quarter':'Loss-making quarter'}</h2><div className="reviewSummary"><div><small>Operating profit</small><b>{money(result.operatingProfit)}</b></div><div><small>Margin</small><b>{pct(result.operatingMargin)}</b></div><div><small>LF</small><b>{pct(result.loadFactor)}</b></div><div><small>OTP / Completion</small><b>{result.otp.toFixed(1)}% / {result.completion.toFixed(1)}%</b></div><div><small>RASK / CASK</small><b>{result.rask?.toFixed(3)} / {result.cask?.toFixed(3)}</b></div><div><small>Closing cash</small><b>{money(result.closingCash)}</b></div></div><div className="briefPrinciple"><b>What drove this result?</b><span>{result.operatingProfit>=0?'Revenue covered the quarter’s operating cost base. Use the route table below to identify which markets contributed most strongly, then check whether high load factors also produced spill that may justify additional capacity.':'The quarter did not generate enough revenue to cover the operating cost base. Compare route contribution, load factor, market share and spill below: weak contribution can reflect insufficient demand capture, low seat utilisation, pricing, capacity choices or the wider cost of operating the network.'}</span></div><div className="routeResultTable"><div className="routeResultRow head"><span>Route</span><span>Market Share</span><span>LF</span><span>Pax</span><span>Spill</span><span>Contribution</span></div>{result.routes.map(r=><div className="routeResultRow" key={r.destination}><b>ADB → {r.destination}</b><span>{pct(r.marketShare)}</span><span>{pct(r.loadFactor)}</span><span>{Math.round(r.carriedPax).toLocaleString()}</span><span>{Math.round(r.spill).toLocaleString()}</span><span>{money(r.contribution)}</span></div>)}</div><div className="briefPrinciple"><b>How to read the route table</b><span>Market Share is your share of demand in that market. LF is the percentage of offered seats filled. Pax is passengers carried. Spill is demand you could not accommodate. Contribution shows the route's contribution before broader airline-level costs.</span></div><div className="briefPrinciple"><b>Q2 state ready</b><span>Q1 now produces closing cash, tail condition, reliability and route economics. The next block is the Q1 fleet-restructuring order queue so additions/removals become effective in Q2.</span></div><div className="workspaceNext"><button className="btn alt" onClick={()=>setStage('operations')}>← Revise Operations</button><button className="btn challengeBtn" onClick={()=>setStage('restructure')}>Fleet Restructuring →</button></div></div></section>}
 {stage==='restructure'&&result&&<section className="challengeWorkspaceBody"><div className="card"><span className="stepTag">Q1 → Q2 FLEET TRANSITION</span><h2>Restructure the inherited fleet</h2><p className="lead">Orders placed now do not change Q1. Additions and removals become effective at the start of Q2 and each ordered aircraft creates a €150,000 transition cost.</p><div className="briefPrinciple"><b>How to make this decision</b><span>Use aircraft condition, capacity, fixed cost and fleet-family complexity together. Returning an aircraft reduces future fixed capacity and may simplify the fleet, but can leave too little capacity for Q2 demand. Leasing adds capacity but increases fixed cost and creates a transition cost. Avoid changing the fleet simply because one quarter was weak; match the Q2 fleet to the network you intend to operate.</span></div><div className="reviewSummary"><div><small>Current fleet</small><b>6 aircraft</b></div><div><small>Projected Q2 fleet</small><b>{projectedFleetCount} aircraft</b></div><div><small>Allowed range</small><b>4–8 aircraft</b></div><div><small>Transition cost</small><b>{money(transitionCost)}</b></div><div><small>Q1 closing cash</small><b>{money(result.closingCash)}</b></div><div><small>Q2 cash after orders</small><b>{money(result.closingCash-transitionCost)}</b></div></div>
 <h3>Inherited aircraft</h3><div className="caseGrid">{CASE_B_STARTING_FLEET.map(t=>{const ac=CASE_B_AIRCRAFT.find(a=>a.id===t.aircraftId)!,rem=removedTails.has(t.tail);return <article className="caseCard" key={t.tail}><span className="caseStage">{rem?'RETURN ORDERED':'RETAIN'}</span><h3>{t.tail} · {ac.name}</h3><p>Q2 opening condition if retained: {result.tailConditionClose[CASE_B_STARTING_FLEET.findIndex(x=>x.tail===t.tail)].toFixed(1)}/100</p><small className="muted">Condition represents the aircraft’s technical state entering Q2. Lower condition can increase reliability pressure and makes maintenance choices more important.</small><button className={rem?'btn alt':'btn'} disabled={!rem&&projectedFleetCount<=CASE_B_RESTRUCTURING.minFleet} onClick={()=>toggleRemove(t.tail,t.aircraftId)}>{rem?'Cancel return':'Return for Q2'}</button></article>})}</div>
 <h3>Lease for Q2</h3><div className="briefPrinciple"><b>Capacity versus cost</b><span>Seat count determines gauge, while annual fixed cost affects the airline even if the aircraft is lightly used. Aircraft family also matters: adding or retaining another family can preserve flexibility but carries complexity. Each lease order also adds the €150,000 transition cost shown above.</span></div><div className="caseGrid">{CASE_B_AIRCRAFT.map(a=><article className="caseCard" key={a.id}><h3>{a.name}</h3><p>{a.allYSeats}Y · {money(a.annualFixedCostEur)}/yr · {a.family==='AIRBUS_NB'?'Airbus NB':'Boeing 737'} family</p><button className="btn" disabled={projectedFleetCount>=CASE_B_RESTRUCTURING.maxFleet||orders.filter(o=>o.action==='ADD').length>=CASE_B_RESTRUCTURING.maxAdditionsPerWindow} onClick={()=>addOrder(a.id)}>+ Lease for Q2</button></article>)}</div>
 {orders.filter(o=>o.action==='ADD').length>0&&<><h3>Pending lease orders</h3><div className="briefPrinciple">{orders.map((o,i)=>o.action==='ADD'?<span key={i}>{CASE_B_AIRCRAFT.find(a=>a.id===o.aircraftId)?.name} <button className="btn alt" onClick={()=>cancelAdd(i)}>Cancel</button></span>:null)}</div></>}
 <div className="briefPrinciple"><b>One-quarter delay is enforced</b><span>These orders affect Q2 only. The Q1 result is never recalculated with the future fleet. Fleet restructuring remains available after Q2 and Q3, but not after Q4.</span></div><div className="workspaceNext"><button className="btn alt" onClick={()=>setStage('results')}>← Q1 Results</button><button className="btn challengeBtn" disabled={projectedFleetCount<4||projectedFleetCount>8} onClick={()=>setStage('q2ready')}>Confirm Q2 Fleet →</button></div></div></section>}
 {stage==='q2ready'&&result&&<section className="challengeWorkspaceBody"><div className="card"><span className="stepTag">Q2 OPENING STATE</span><h2>Transition committed</h2><div className="reviewSummary"><div><small>Opening cash</small><b>{money(result.closingCash-transitionCost)}</b></div><div><small>Fleet size</small><b>{projectedFleetCount}</b></div><div><small>Perceived OTP</small><b>{result.otp.toFixed(1)}%</b></div><div><small>Perceived completion</small><b>{result.completion.toFixed(1)}%</b></div><div><small>Orders applied</small><b>{orders.length}</b></div><div><small>Competition</small><b>FIXED</b></div></div><div className="routeResultTable"><div className="routeResultRow head"><span>Q2 Fleet Item</span><span>Type</span><span>Status</span><span>Condition</span></div>{CASE_B_STARTING_FLEET.filter(t=>!removedTails.has(t.tail)).map(t=>{const idx=CASE_B_STARTING_FLEET.findIndex(x=>x.tail===t.tail);return <div className="routeResultRow" key={t.tail}><b>{t.tail}</b><span>{CASE_B_AIRCRAFT.find(a=>a.id===t.aircraftId)?.name}</span><span>Retained</span><span>{result.tailConditionClose[idx].toFixed(1)}/100</span></div>})}{orders.filter(o=>o.action==='ADD').map((o,i)=><div className="routeResultRow" key={'new'+i}><b>NEW-{String(i+1).padStart(2,'0')}</b><span>{CASE_B_AIRCRAFT.find(a=>a.id===o.aircraftId)?.name}</span><span>Lease arrives Q2</span><span>88.0/100</span></div>)}</div><div className="briefPrinciple"><b>Case B Q2 state is now structurally ready</b><span>The next implementation block will make this projected fleet the actual Q2 fleet, regenerate tail-level allocation for the new fleet, apply Q2 archetype seasonality, and run the second quarter using Q1 closing reliability and condition.</span></div><div className="workspaceNext"><button className="btn alt" onClick={()=>setStage('restructure')}>← Change Orders</button><button className="btn challengeBtn" onClick={()=>setStage('q2network')}>Plan Q2 Network →</button></div></div></section>}

 {stage==='q2network'&&result&&<section className="challengeWorkspaceBody"><div className="card"><span className="stepTag">Q2 COMMERCIAL PLAN</span><h2>Replan with the post-transition fleet</h2><p>Q2 uses the locked archetype seasonality. Competitor offers remain fixed; your Q1 realised OTP now feeds passenger perception.</p><div className="routeResultTable"><div className="routeResultRow head"><span>Route</span><span>Archetype</span><span>Competitor</span><span>Fare</span><span>RT/wk</span><span>Annual market</span></div>{CASE_B_MARKETS.map(m=>{const c=CASE_B_COMPETITORS[m.destination];return <div className="routeResultRow" key={m.destination}><b>ADB → {m.destination}</b><span>{m.archetype}</span><span>{c.name} €{c.fare}/{c.frequency}</span><span><input className="input" type="number" value={q2Plans[m.destination].fare} onChange={e=>setQ2Plans(p=>({...p,[m.destination]:{...p[m.destination],fare:+e.target.value}}))}/></span><span><input className="input" type="number" min="0" max="42" value={q2Plans[m.destination].frequency} onChange={e=>setQ2Freq(m.destination,Math.max(0,Math.floor(+e.target.value||0)))}/></span><span>{(m.annualMarket/1000).toFixed(0)}k</span></div>})}</div><div className="workspaceNext"><button className="btn alt" onClick={()=>setStage('q2ready')}>← Opening State</button><button className="btn challengeBtn" disabled={!q2Active.length} onClick={()=>setStage('q2allocate')}>Allocate Q2 Fleet →</button></div></div></section>}
{stage==='q2allocate'&&result&&<section className="challengeWorkspaceBody"><div className="card caseBAllocation">
 <span className="stepTag">Q2 AIRCRAFT ALLOCATION</span>
 <h2>Assign each planned round trip to the Q2 fleet</h2>
 <p className="lead">For every route, distribute the planned RT/week across the {q2Fleet.length} available aircraft. The allocated total must exactly match the route plan. Aircraft must also stay within the weekly schedule-capacity limit.</p>

 <div className="allocationGuide">
  <b>How to complete this screen</b>
  <span>Distribute each route's planned round trips across the available tails. The route is complete when the allocated total exactly matches the planned RT/week.</span>
 </div>

 {model==='FSC'&&<>
  <h3 className="allocationSectionTitle">Cabin configuration</h3>
  <div className="allocationCabinGrid">
   {q2Fleet.map(t=>{const ac=CASE_B_AIRCRAFT.find(a=>a.id===t.aircraftId)!,cab=caseBCabinFor(ac.allYSeats,'FSC',q2Cabin[t.tail]??20);return <article className="allocationCabinCard" key={t.tail}>
    <div><b>{t.tail}</b><small>{ac.name}</small></div>
    <label>Business seats<input className="input" type="number" min="8" max="40" step="4" value={q2Cabin[t.tail]??20} onChange={e=>setQ2Cabin(c=>({...c,[t.tail]:Math.max(8,Math.min(40,Math.floor((+e.target.value||8)/4)*4))}))}/></label>
    <span>{cab.c}C / {cab.y}Y</span>
   </article>})}
  </div>
 </>}

 <h3 className="allocationSectionTitle">Route allocation</h3>
 <div className="allocationRouteGrid">
  {q2Active.map(m=>{const assigned=q2RouteAssigned(m.destination),planned=q2Plans[m.destination].frequency,complete=assigned===planned;return <article className={`allocationRouteCard ${complete?'isComplete':''}`} key={m.destination}>
   <div className="allocationRouteHead">
    <div><small>ADB route</small><h3>ADB → {m.destination}</h3></div>
    <div className="allocationPlan"><small>Planned</small><b>{planned} RT/week</b></div>
   </div>
   <div className="allocationTailGrid">
    {q2Fleet.map((t,i)=>{const ac=CASE_B_AIRCRAFT.find(a=>a.id===t.aircraftId)!;return <label className="allocationTailInput" key={t.tail}>
     <span><b>{t.tail}</b><small>{ac.name}</small></span>
     <span className="allocationInputWrap"><input className="input" type="number" min="0" max={planned} value={q2Assignments[m.destination][i]||0} onChange={e=>setQ2A(m.destination,i,Math.max(0,Math.floor(+e.target.value||0)))}/><small>RT</small></span>
    </label>})}
   </div>
   <div className={`allocationProgress ${complete?'complete':'incomplete'}`}>
    <span>{complete?'Complete':assigned<planned?`${planned-assigned} more RT needed`:`Remove ${assigned-planned} RT`}</span>
    <b>{assigned} of {planned} RT allocated</b>
   </div>
  </article>})}
 </div>

 <h3 className="allocationSectionTitle">Aircraft utilisation</h3>
 <p className="allocationHint">Schedule capacity is {q2Cap} occupancy hours per aircraft/week. Occupancy includes block time + turnaround.</p>
 <div className="allocationUsageGrid">
  {q2Usage.map(u=>{const t=q2Fleet.find(x=>x.tail===u.tail),ac=t?CASE_B_AIRCRAFT.find(a=>a.id===t.aircraftId):undefined,over=u.weeklyHours>q2Cap,util=Math.round((u.weeklyHours/q2Cap)*100);return <article className={`allocationUsageCard ${over?'isOver':''}`} key={u.tail}>
   <div className="allocationUsageHead"><div><b>{u.tail}</b><small>{ac?.name}</small></div><strong>{util}%</strong></div>
   <div className="allocationBar" aria-label={`${u.tail} ${util}% utilised`}><span style={{width:`${Math.min(100,util)}%`}}/></div>
   <div className="allocationUsageFoot"><b>{u.weeklyHours.toFixed(1)} / {q2Cap} h</b><span>{over?'Over capacity':'weekly capacity used'}</span></div>
  </article>})}
 </div>

 {!q2AllocationOk&&<div className="briefPrinciple allocationGate">
  <b>Allocation incomplete</b>
  <span>Every route must reach its exact planned RT total and every aircraft must remain within schedule capacity. Complete the highlighted route cards before continuing.</span>
 </div>}

 <div className="workspaceNext">
  <button className="btn alt" onClick={()=>setStage('q2network')}>← Q2 Network</button>
  <button className="btn challengeBtn" disabled={!q2AllocationOk} onClick={()=>setStage('q2operations')}>Q2 Operations →</button>
 </div>
</div></section>}
 {stage==='q2operations'&&result&&<section className="challengeWorkspaceBody"><div className="card"><span className="stepTag">Q2 OPERATIONS</span><h2>Adapt the operating posture</h2><div className="caseGrid"><Choice title="Schedule Buffer" value={q2Buffer} options={['Lean','Balanced','High']} set={v=>setQ2Buffer(v as CaseBScheduleBuffer)}/><Choice title="Crew Reserve" value={q2Crew} options={['Lean','Standard','High']} set={v=>setQ2Crew(v as CaseBCrewReserve)}/><Choice title="Maintenance" value={q2Maintenance} options={['Cost-focused','Balanced','Reliability-focused']} set={v=>setQ2Maintenance(v as CaseBMaintenance)}/><Choice title="Ancillary" value={q2Ancillary} options={['Low','Medium','High']} set={v=>setQ2Ancillary(v as CaseBAncillary)}/></div>{q2Usage.some(u=>u.weeklyHours>q2Cap)&&<div className="briefPrinciple"><b>Schedule became infeasible</b><span>The selected buffer reduces available tail capacity. Revise allocation or operating posture.</span></div>}<div className="workspaceNext"><button className="btn alt" onClick={()=>setStage('q2allocate')}>← Q2 Allocation</button><button className="btn challengeBtn" disabled={!q2AllocationOk} onClick={()=>setStage('q2results')}>Run Q2 →</button></div></div></section>}
 {stage==='q2results'&&q2Result&&<section className="challengeWorkspaceBody"><div className="card"><span className="stepTag">Q2 RESULT</span><h2>{q2Result.operatingProfit>=0?'Profitable Q2':'Loss-making Q2'}</h2><div className="reviewSummary"><div><small>Operating profit</small><b>{money(q2Result.operatingProfit)}</b></div><div><small>Margin</small><b>{pct(q2Result.operatingMargin)}</b></div><div><small>LF</small><b>{pct(q2Result.loadFactor)}</b></div><div><small>OTP / Completion</small><b>{q2Result.otp.toFixed(1)}% / {q2Result.completion.toFixed(1)}%</b></div><div><small>RASK / CASK</small><b>{q2Result.rask?.toFixed(3)} / {q2Result.cask?.toFixed(3)}</b></div><div><small>Closing cash</small><b>{money(q2Result.closingCash)}</b></div></div><div className="briefPrinciple"><b>What drove this result?</b><span>{q2Result.operatingProfit>=0?'The Q2 network generated enough revenue to cover its operating cost base. Compare route contribution, load factor, market share and spill below to see whether the restructured fleet is being used effectively and where additional capacity may or may not be justified.':'The Q2 network did not generate enough revenue to cover its operating cost base. Compare route contribution, load factor, market share and spill below. The result reflects the combined effect of the restructured fleet, network capacity, pricing, aircraft utilisation, reliability and operating choices.'}</span></div><div className="routeResultTable"><div className="routeResultRow head"><span>Route</span><span>Market Share</span><span>LF</span><span>Pax</span><span>Spill</span><span>Contribution</span></div>{q2Result.routes.map(r=><div className="routeResultRow" key={r.destination}><b>ADB → {r.destination}</b><span>{pct(r.marketShare)}</span><span>{pct(r.loadFactor)}</span><span>{Math.round(r.carriedPax).toLocaleString()}</span><span>{Math.round(r.spill).toLocaleString()}</span><span>{money(r.contribution)}</span></div>)}</div><div className="briefPrinciple"><b>How to read the route table</b><span>Market Share is your share of demand in that market. LF is the percentage of offered seats filled. Pax is passengers carried. Spill is demand you could not accommodate. Contribution shows the route&apos;s contribution before broader airline-level costs.</span></div><div className="briefPrinciple"><b>Preparing for Q3</b><span>Q2 closing cash, aircraft condition and reliability now become part of the Q3 opening state. Use the route results together with expected summer demand when deciding whether to retain, return or add aircraft for Q3. High spill can indicate constrained capacity, but fleet decisions should also consider contribution, utilisation and the fixed cost of additional aircraft.</span></div><div className="workspaceNext"><button className="btn alt" onClick={()=>setStage('q2operations')}>← Revise Q2</button><button className="btn challengeBtn" onClick={()=>setStage('q2restructure')}>Plan Q3 Fleet →</button></div></div></section>}
 {stage==='q2restructure'&&q2Result&&<section className="challengeWorkspaceBody"><div className="card"><span className="stepTag">Q2 → Q3 FLEET RESTRUCTURING</span><h2>Prepare for the summer peak</h2><p>Q3 is the strongest seasonal quarter for Leisure Domestic and European Leisure/VFR markets. Fleet changes ordered now become effective in Q3 and cost €150,000 per aircraft.</p><div className="reviewSummary"><div><small>Current fleet</small><b>{q2Fleet.length}</b></div><div><small>Projected Q3 fleet</small><b>{q3Projected}</b></div><div><small>Transition cost</small><b>{money(q3TransitionCost)}</b></div><div><small>Q2 closing cash</small><b>{money(q2Result.closingCash)}</b></div></div><h3>Return aircraft for Q3</h3><div className="caseGrid">{q2Fleet.map(t=>{const a=CASE_B_AIRCRAFT.find(x=>x.id===t.aircraftId)!;return <article className="caseCard" key={t.tail}><h3>{t.tail} · {a.name}</h3><p>Closing condition {q2Result.tailConditionClose[q2Fleet.findIndex(x=>x.tail===t.tail)].toFixed(1)}/100</p><button className="btn alt" disabled={!q3Removed.has(t.tail)&&q3Projected<=4} onClick={()=>toggleQ3Remove(t.tail,t.aircraftId)}>{q3Removed.has(t.tail)?'Keep aircraft':'Return for Q3'}</button></article>})}</div><h3>Lease aircraft for Q3</h3><div className="caseGrid">{CASE_B_AIRCRAFT.map(a=><article className="caseCard" key={a.id}><h3>{a.name}</h3><p>{a.allYSeats}Y · {money(a.annualFixedCostEur)}/yr</p><button className="btn" disabled={q3Projected>=CASE_B_RESTRUCTURING.maxFleet||q3Orders.filter(o=>o.action==='ADD').length>=CASE_B_RESTRUCTURING.maxAdditionsPerWindow} onClick={()=>addQ3Order(a.id)}>+ Lease for Q3</button></article>)}</div><div className="briefPrinciple"><b>Preparing capacity for the summer peak</b><span>Orders placed now become effective at the start of Q3. Because summer demand is especially strong in leisure markets, consider whether the current fleet provides enough capacity without creating excessive fixed cost. One final restructuring opportunity will remain after Q3 for the Q4 fleet.</span></div><div className="workspaceNext"><button className="btn alt" onClick={()=>setStage('q2results')}>← Q2 Results</button><button className="btn challengeBtn" disabled={q3Projected<4||q3Projected>8} onClick={enterQ3}>Confirm Q3 Fleet →</button></div></div></section>}
 {stage==='q3ready'&&q2Result&&<section className="challengeWorkspaceBody"><div className="card"><span className="stepTag">Q3 OPENING STATE</span><h2>Summer fleet is active</h2><div className="reviewSummary"><div><small>Opening cash</small><b>{money(q2Result.closingCash-q3TransitionCost)}</b></div><div><small>Fleet</small><b>{q3Fleet.length} aircraft</b></div><div><small>Perceived OTP</small><b>{q2Result.otp.toFixed(1)}%</b></div><div><small>Competition</small><b>FIXED</b></div></div><div className="briefPrinciple"><b>Q3 seasonal pressure</b><span>Leisure Domestic uses 35% of annual market demand in Q3 and European Leisure/VFR uses 40%. Gauge and capacity decisions now matter most.</span></div><div className="workspaceNext"><button className="btn alt" onClick={()=>setStage('q2restructure')}>← Fleet Orders</button><button className="btn challengeBtn" onClick={()=>setStage('q3network')}>Plan Q3 Network →</button></div></div></section>}
 {stage==='q3network'&&q2Result&&<section className="challengeWorkspaceBody"><div className="card"><span className="stepTag">Q3 SUMMER COMMERCIAL PLAN</span><h2>Rebalance gauge, fare and frequency</h2><div className="routeResultTable"><div className="routeResultRow head"><span>Route</span><span>Archetype</span><span>Competitor</span><span>Fare</span><span>RT/wk</span><span>Market</span></div>{CASE_B_MARKETS.map(m=>{const c=CASE_B_COMPETITORS[m.destination];return <div className="routeResultRow" key={m.destination}><b>ADB → {m.destination}</b><span>{m.archetype}</span><span>{c.name} €{c.fare}/{c.frequency}</span><span><input className="input" type="number" value={q3Plans[m.destination].fare} onChange={e=>setQ3Plans(p=>({...p,[m.destination]:{...p[m.destination],fare:+e.target.value}}))}/></span><span><input className="input" type="number" min="0" max="42" value={q3Plans[m.destination].frequency} onChange={e=>setQ3Freq(m.destination,Math.max(0,Math.floor(+e.target.value||0)))}/></span><span>{(m.annualMarket/1000).toFixed(0)}k</span></div>})}</div><div className="workspaceNext"><button className="btn alt" onClick={()=>setStage('q3ready')}>← Opening State</button><button className="btn challengeBtn" disabled={!q3Active.length} onClick={()=>setStage('q3allocate')}>Allocate Q3 Fleet →</button></div></div></section>}
  {stage==='q3allocate'&&q2Result&&
<section className="challengeWorkspaceBody">
 <div className="card caseBAllocation">
  <span className="stepTag">Q3 AIRCRAFT ALLOCATION</span>
  <h2>Assign each planned round trip to the Q3 fleet</h2>
  <p className="lead">
   For every route, distribute the planned RT/week across the {q3Fleet.length} available aircraft.
   The allocated total must exactly match the route plan. Aircraft must also stay within the weekly schedule-capacity limit.
  </p>

  <div className="allocationGuide">
   <b>How to complete this screen</b>
   <span>
    Distribute each route&apos;s planned round trips across the available tails.
    The route is complete when the allocated total exactly matches the planned RT/week.
   </span>
  </div>

  {model==='FSC'&&<>
   <h3 className="allocationSectionTitle">Cabin configuration</h3>
   <div className="allocationCabinGrid">
    {q3Fleet.map(t=>{
     const ac=CASE_B_AIRCRAFT.find(a=>a.id===t.aircraftId)!;
     const cab=caseBCabinFor(ac.allYSeats,'FSC',q3Cabin[t.tail]??20);
     return <article className="allocationCabinCard" key={t.tail}>
      <div>
       <b>{t.tail}</b>
       <small>{ac.name}</small>
      </div>
      <label>
       Business seats
       <input
        className="input"
        type="number"
        min="8"
        max="40"
        step="4"
        value={q3Cabin[t.tail]??20}
        onChange={e=>setQ3Cabin(c=>({
         ...c,
         [t.tail]:Math.max(8,Math.min(40,Math.floor((+e.target.value||8)/4)*4))
        }))}
       />
      </label>
      <span>{cab.c}C / {cab.y}Y</span>
     </article>
    })}
   </div>
  </>}

  <h3 className="allocationSectionTitle">Route allocation</h3>

  <div className="allocationRouteGrid">
   {q3Active.map(m=>{
    const assigned=q3RouteAssigned(m.destination);
    const planned=q3Plans[m.destination].frequency;
    const complete=assigned===planned;

    return <article
     className={`allocationRouteCard ${complete?'isComplete':''}`}
     key={m.destination}
    >
     <div className="allocationRouteHead">
      <div>
       <small>ADB route</small>
       <h3>ADB → {m.destination}</h3>
      </div>
      <div className="allocationPlan">
       <small>Planned</small>
       <b>{planned} RT/week</b>
      </div>
     </div>

     <div className="allocationTailGrid">
      {q3Fleet.map((t,i)=>{
       const ac=CASE_B_AIRCRAFT.find(a=>a.id===t.aircraftId)!;

       return <label className="allocationTailInput" key={t.tail}>
        <span>
         <b>{t.tail}</b>
         <small>{ac.name}</small>
        </span>

        <span className="allocationInputWrap">
         <input
          className="input"
          type="number"
          min="0"
          max={planned}
          value={q3Assignments[m.destination][i]||0}
          onChange={e=>setQ3A(
           m.destination,
           i,
           Math.max(0,Math.floor(+e.target.value||0))
          )}
         />
         <small>RT</small>
        </span>
       </label>
      })}
     </div>

     <div className={`allocationProgress ${complete?'complete':'incomplete'}`}>
      <span>
       {complete
        ?'Complete'
        :assigned<planned
         ?`${planned-assigned} more RT needed`
         :`Remove ${assigned-planned} RT`}
      </span>
      <b>{assigned} of {planned} RT allocated</b>
     </div>
    </article>
   })}
  </div>

  <h3 className="allocationSectionTitle">Aircraft utilisation</h3>
  <p className="allocationHint">
   Schedule capacity is {q3Cap} occupancy hours per aircraft/week. Occupancy includes block time + turnaround.
  </p>

  <div className="allocationUsageGrid">
   {q3Usage.map(u=>{
    const t=q3Fleet.find(x=>x.tail===u.tail);
    const ac=t?CASE_B_AIRCRAFT.find(a=>a.id===t.aircraftId):undefined;
    const over=u.weeklyHours>q3Cap;
    const util=Math.round((u.weeklyHours/q3Cap)*100);

    return <article
     className={`allocationUsageCard ${over?'isOver':''}`}
     key={u.tail}
    >
     <div className="allocationUsageHead">
      <div>
       <b>{u.tail}</b>
       <small>{ac?.name}</small>
      </div>
      <strong>{util}%</strong>
     </div>

     <div
      className="allocationBar"
      aria-label={`${u.tail} ${util}% utilised`}
     >
      <span style={{width:`${Math.min(100,util)}%`}}/>
     </div>

     <div className="allocationUsageFoot">
      <b>{u.weeklyHours.toFixed(1)} / {q3Cap} h</b>
      <span>{over?'Over capacity':'weekly capacity used'}</span>
     </div>
    </article>
   })}
  </div>

  {!q3AllocationOk&&
   <div className="briefPrinciple allocationGate">
    <b>Allocation incomplete</b>
    <span>
     Every route must reach its exact planned RT total and every aircraft must remain within schedule capacity.
     Complete the highlighted route cards before continuing.
    </span>
   </div>
  }

  <div className="workspaceNext">
   <button
    className="btn alt"
    onClick={()=>setStage('q3network')}
   >
    ← Q3 Network
   </button>

   <button
    className="btn challengeBtn"
    disabled={!q3AllocationOk}
    onClick={()=>setStage('q3operations')}
   >
    Q3 Operations →
   </button>
  </div>
 </div>
</section>}
{stage==='q3operations'&&q2Result&&<section className="challengeWorkspaceBody"><div className="card"><span className="stepTag">Q3 OPERATIONS</span><h2>Protect reliability during peak demand</h2><div className="caseGrid"><Choice title="Schedule Buffer" value={q3Buffer} options={['Lean','Balanced','High']} set={v=>setQ3Buffer(v as CaseBScheduleBuffer)}/><Choice title="Crew Reserve" value={q3Crew} options={['Lean','Standard','High']} set={v=>setQ3Crew(v as CaseBCrewReserve)}/><Choice title="Maintenance" value={q3Maintenance} options={['Cost-focused','Balanced','Reliability-focused']} set={v=>setQ3Maintenance(v as CaseBMaintenance)}/><Choice title="Ancillary" value={q3Ancillary} options={['Low','Medium','High']} set={v=>setQ3Ancillary(v as CaseBAncillary)}/></div>{q3Usage.some(u=>u.weeklyHours>q3Cap)&&<div className="briefPrinciple"><b>Schedule became infeasible</b><span>The selected buffer reduces available tail capacity. Return to Q3 allocation or choose a feasible operating posture.</span></div>}<div className="workspaceNext"><button className="btn alt" onClick={()=>setStage('q3allocate')}>← Q3 Allocation</button><button className="btn challengeBtn" disabled={!q3AllocationOk} onClick={()=>setStage('q3results')}>Run Q3 →</button></div></div></section>}
 {stage==='q3results'&&q3Result&&<section className="challengeWorkspaceBody"><div className="card"><span className="stepTag">Q3 RESULT · SUMMER PEAK</span><h2>{q3Result.operatingProfit>=0?'Summer strategy delivered':'Summer strategy underperformed'}</h2><div className="reviewSummary"><div><small>Operating profit</small><b>{money(q3Result.operatingProfit)}</b></div><div><small>Margin</small><b>{pct(q3Result.operatingMargin)}</b></div><div><small>LF</small><b>{pct(q3Result.loadFactor)}</b></div><div><small>OTP / Completion</small><b>{q3Result.otp.toFixed(1)}% / {q3Result.completion.toFixed(1)}%</b></div><div><small>Closing cash</small><b>{money(q3Result.closingCash)}</b></div><div><small>Fleet</small><b>{q3Fleet.length} aircraft</b></div></div><div className="briefPrinciple"><b>What drove this result?</b><span>{q3Result.operatingProfit>=0?'The summer network converted peak demand into a positive operating result. Use the route table below to check where high load factors and market share translated into contribution, and where spill suggests that demand exceeded the capacity you offered.':'Peak summer demand did not translate into a positive operating result. High load factors alone do not guarantee profitability: compare market share, spill and route contribution, then consider whether capacity, pricing, reliability and the cost of the committed fleet were aligned with demand.'}</span></div><div className="routeResultTable"><div className="routeResultRow head"><span>Route</span><span>Market Share</span><span>LF</span><span>Pax</span><span>Spill</span><span>Contribution</span></div>{q3Result.routes.map(r=><div className="routeResultRow" key={r.destination}><b>ADB → {r.destination}</b><span>{pct(r.marketShare)}</span><span>{pct(r.loadFactor)}</span><span>{Math.round(r.carriedPax).toLocaleString()}</span><span>{Math.round(r.spill).toLocaleString()}</span><span>{money(r.contribution)}</span></div>)}</div><div className="briefPrinciple"><b>How to read the summer route table</b><span>Market Share shows the portion of market demand captured by your airline. LF shows the percentage of offered seats filled. Pax is passengers carried, while Spill is demand you could not accommodate. During the summer peak, high spill alongside a high LF can indicate constrained capacity, but Contribution shows whether serving the route is actually adding value before broader airline-level costs.</span></div><div className="briefPrinciple"><b>Preparing for the final quarter</b><span>Q3 closing cash, reliability and aircraft condition carry into Q4. The summer peak is ending, so do not assume that Q3 demand will continue unchanged. Use the route results together with Q4 demand expectations when setting the final network and capacity plan. The final quarter must be managed with the fleet already committed.</span></div><div className="workspaceNext"><button className="btn alt" onClick={()=>setStage('q3operations')}>← Revise Q3</button><button className="btn challengeBtn" onClick={()=>setStage('q3restructure')}>Plan Final Q4 Fleet →</button></div></div></section>}
 {stage==='q3restructure'&&q3Result&&<section className="challengeWorkspaceBody"><div className="card"><span className="stepTag">Q3 → Q4 FINAL FLEET ORDER WINDOW</span><h2>Commit the final fleet</h2><p>This is the last legal restructuring decision. Orders become effective in Q4; after confirmation the fleet is locked for the rest of Case B.</p><div className="reviewSummary"><div><small>Current fleet</small><b>{q3Fleet.length}</b></div><div><small>Projected Q4 fleet</small><b>{q4Projected}</b></div><div><small>Transition cost</small><b>{money(q4TransitionCost)}</b></div><div><small>Q3 closing cash</small><b>{money(q3Result.closingCash)}</b></div></div><h3>Return aircraft for Q4</h3><div className="caseGrid">{q3Fleet.map(t=>{const a=CASE_B_AIRCRAFT.find(x=>x.id===t.aircraftId)!;return <article className="caseCard" key={t.tail}><h3>{t.tail} · {a.name}</h3><p>Closing condition {q3Result.tailConditionClose[q3Fleet.findIndex(x=>x.tail===t.tail)].toFixed(1)}/100</p><button className="btn alt" disabled={!q4Removed.has(t.tail)&&q4Projected<=4} onClick={()=>toggleQ4Remove(t.tail,t.aircraftId)}>{q4Removed.has(t.tail)?'Keep aircraft':'Return for Q4'}</button></article>})}</div><h3>Lease aircraft for Q4</h3><div className="caseGrid">{CASE_B_AIRCRAFT.map(a=><article className="caseCard" key={a.id}><h3>{a.name}</h3><p>{a.allYSeats}Y · {money(a.annualFixedCostEur)}/yr</p><button className="btn" disabled={q4Projected>=CASE_B_RESTRUCTURING.maxFleet||q4Orders.filter(o=>o.action==='ADD').length>=CASE_B_RESTRUCTURING.maxAdditionsPerWindow} onClick={()=>addQ4Order(a.id)}>+ Lease for Q4</button></article>)}</div><div className="workspaceNext"><button className="btn alt" onClick={()=>setStage('q3results')}>← Q3 Results</button><button className="btn challengeBtn" disabled={q4Projected<4||q4Projected>8} onClick={enterQ4}>Lock Q4 Fleet →</button></div></div></section>}
{stage==='q4ready'&&q3Result&&<section className="challengeWorkspaceBody"><div className="card"><span className="stepTag">Q4 OPENING STATE · FINAL QUARTER</span><h2>Final fleet is locked</h2><div className="reviewSummary"><div><small>Opening cash</small><b>{money(q3Result.closingCash-q4TransitionCost)}</b></div><div><small>Fleet</small><b>{q4Fleet.length} aircraft</b></div><div><small>Perceived OTP</small><b>{q3Result.otp.toFixed(1)}%</b></div><div><small>Fleet restructuring</small><b>LOCKED</b></div></div><div className="briefPrinciple"><b>Q4 seasonal mix</b><span>Demand returns from the summer peak: Leisure Domestic 23%, Dense Domestic 25%, Regional/VFR 24%, Mixed/Business 25%, European Leisure/VFR 18% of annual demand.</span></div><div className="workspaceNext"><button className="btn alt" onClick={()=>setStage('q3restructure')}>← Final Fleet Order</button><button className="btn challengeBtn" onClick={()=>setStage('q4network')}>Plan Q4 Network →</button></div></div></section>}
{stage==='q4network'&&<section className="challengeWorkspaceBody"><div className="card"><span className="stepTag">Q4 COMMERCIAL PLAN</span><h2>Finish with the fleet you committed</h2><div className="routeResultTable"><div className="routeResultRow head"><span>Route</span><span>Archetype</span><span>Competitor</span><span>Fare</span><span>RT/wk</span><span>Market</span></div>{CASE_B_MARKETS.map(m=>{const c=CASE_B_COMPETITORS[m.destination];return <div className="routeResultRow" key={m.destination}><b>ADB → {m.destination}</b><span>{m.archetype}</span><span>{c.name} €{c.fare}/{c.frequency}</span><span><input className="input" type="number" value={q4Plans[m.destination].fare} onChange={e=>setQ4Plans(p=>({...p,[m.destination]:{...p[m.destination],fare:+e.target.value}}))}/></span><span><input className="input" type="number" min="0" max="42" value={q4Plans[m.destination].frequency} onChange={e=>setQ4Freq(m.destination,Math.max(0,Math.floor(+e.target.value||0)))}/></span><span>{(m.annualMarket/1000).toFixed(0)}k</span></div>})}</div><div className="workspaceNext"><button className="btn alt" onClick={()=>setStage('q4ready')}>← Opening State</button><button className="btn challengeBtn" disabled={!q4Active.length} onClick={()=>setStage('q4allocate')}>Allocate Q4 Fleet →</button></div></div></section>}
{stage==='q4allocate'&&
<section className="challengeWorkspaceBody">
 <div className="card caseBAllocation">
  <span className="stepTag">Q4 AIRCRAFT ALLOCATION</span>
  <h2>Assign each planned round trip to the Q4 fleet</h2>
  <p className="lead">
   For every route, distribute the planned RT/week across the {q4Fleet.length} available aircraft.
   The allocated total must exactly match the route plan. Aircraft must also stay within the weekly schedule-capacity limit.
  </p>

  <div className="allocationGuide">
   <b>How to complete this screen</b>
   <span>
    Distribute each route&apos;s planned round trips across the available tails.
    The route is complete when the allocated total exactly matches the planned RT/week.
   </span>
  </div>

  {model==='FSC'&&<>
   <h3 className="allocationSectionTitle">Cabin configuration</h3>
   <div className="allocationCabinGrid">
    {q4Fleet.map(t=>{
     const ac=CASE_B_AIRCRAFT.find(a=>a.id===t.aircraftId)!;
     const cab=caseBCabinFor(ac.allYSeats,'FSC',q4Cabin[t.tail]??20);

     return <article className="allocationCabinCard" key={t.tail}>
      <div>
       <b>{t.tail}</b>
       <small>{ac.name}</small>
      </div>

      <label>
       Business seats
       <input
        className="input"
        type="number"
        min="8"
        max="40"
        step="4"
        value={q4Cabin[t.tail]??20}
        onChange={e=>setQ4Cabin(c=>({
         ...c,
         [t.tail]:Math.max(
          8,
          Math.min(40,Math.floor((+e.target.value||8)/4)*4)
         )
        }))}
       />
      </label>

      <span>{cab.c}C / {cab.y}Y</span>
     </article>
    })}
   </div>
  </>}

  <h3 className="allocationSectionTitle">Route allocation</h3>

  <div className="allocationRouteGrid">
   {q4Active.map(m=>{
    const assigned=q4RouteAssigned(m.destination);
    const planned=q4Plans[m.destination].frequency;
    const complete=assigned===planned;

    return <article
     className={`allocationRouteCard ${complete?'isComplete':''}`}
     key={m.destination}
    >
     <div className="allocationRouteHead">
      <div>
       <small>ADB route</small>
       <h3>ADB → {m.destination}</h3>
      </div>

      <div className="allocationPlan">
       <small>Planned</small>
       <b>{planned} RT/week</b>
      </div>
     </div>

     <div className="allocationTailGrid">
      {q4Fleet.map((t,i)=>{
       const ac=CASE_B_AIRCRAFT.find(a=>a.id===t.aircraftId)!;

       return <label className="allocationTailInput" key={t.tail}>
        <span>
         <b>{t.tail}</b>
         <small>{ac.name}</small>
        </span>

        <span className="allocationInputWrap">
         <input
          className="input"
          type="number"
          min="0"
          max={planned}
          value={q4Assignments[m.destination][i]||0}
          onChange={e=>setQ4A(
           m.destination,
           i,
           Math.max(0,Math.floor(+e.target.value||0))
          )}
         />
         <small>RT</small>
        </span>
       </label>
      })}
     </div>

     <div className={`allocationProgress ${complete?'complete':'incomplete'}`}>
      <span>
       {complete
        ?'Complete'
        :assigned<planned
         ?`${planned-assigned} more RT needed`
         :`Remove ${assigned-planned} RT`}
      </span>

      <b>{assigned} of {planned} RT allocated</b>
     </div>
    </article>
   })}
  </div>

  <h3 className="allocationSectionTitle">Aircraft utilisation</h3>

  <p className="allocationHint">
   Schedule capacity is {q4Cap} occupancy hours per aircraft/week.
   Occupancy includes block time + turnaround.
  </p>

  <div className="allocationUsageGrid">
   {q4Usage.map(u=>{
    const t=q4Fleet.find(x=>x.tail===u.tail);
    const ac=t
     ?CASE_B_AIRCRAFT.find(a=>a.id===t.aircraftId)
     :undefined;
    const over=u.weeklyHours>q4Cap;
    const util=Math.round((u.weeklyHours/q4Cap)*100);

    return <article
     className={`allocationUsageCard ${over?'isOver':''}`}
     key={u.tail}
    >
     <div className="allocationUsageHead">
      <div>
       <b>{u.tail}</b>
       <small>{ac?.name}</small>
      </div>
      <strong>{util}%</strong>
     </div>

     <div
      className="allocationBar"
      aria-label={`${u.tail} ${util}% utilised`}
     >
      <span style={{width:`${Math.min(100,util)}%`}}/>
     </div>

     <div className="allocationUsageFoot">
      <b>{u.weeklyHours.toFixed(1)} / {q4Cap} h</b>
      <span>{over?'Over capacity':'weekly capacity used'}</span>
     </div>
    </article>
   })}
  </div>

  {!q4AllocationOk&&
   <div className="briefPrinciple allocationGate">
    <b>Allocation incomplete</b>
    <span>
     Every route must reach its exact planned RT total and every aircraft must remain within schedule capacity.
     Complete the highlighted route cards before continuing.
    </span>
   </div>
  }

  <div className="workspaceNext">
   <button
    className="btn alt"
    onClick={()=>setStage('q4network')}
   >
    ← Q4 Network
   </button>

   <button
    className="btn challengeBtn"
    disabled={!q4AllocationOk}
    onClick={()=>setStage('q4operations')}
   >
    Q4 Operations →
   </button>
  </div>
 </div>
</section>}
{stage==='q4operations'&&<section className="challengeWorkspaceBody"><div className="card"><span className="stepTag">Q4 OPERATIONS</span><h2>Manage the final quarter</h2><div className="caseGrid"><Choice title="Schedule Buffer" value={q4Buffer} options={['Lean','Balanced','High']} set={v=>setQ4Buffer(v as CaseBScheduleBuffer)}/><Choice title="Crew Reserve" value={q4Crew} options={['Lean','Standard','High']} set={v=>setQ4Crew(v as CaseBCrewReserve)}/><Choice title="Maintenance" value={q4Maintenance} options={['Cost-focused','Balanced','Reliability-focused']} set={v=>setQ4Maintenance(v as CaseBMaintenance)}/><Choice title="Ancillary" value={q4Ancillary} options={['Low','Medium','High']} set={v=>setQ4Ancillary(v as CaseBAncillary)}/></div>{q4Usage.some(u=>u.weeklyHours>q4Cap)&&<div className="briefPrinciple"><b>Schedule became infeasible</b><span>The selected buffer reduces available tail capacity. Return to Q4 allocation or choose a feasible operating posture.</span></div>}<div className="workspaceNext"><button className="btn alt" onClick={()=>setStage('q4allocate')}>← Q4 Allocation</button><button className="btn challengeBtn" disabled={!q4AllocationOk} onClick={()=>setStage('q4results')}>Run Q4 →</button></div></div></section>}
{stage==='q4results'&&q4Result&&<section className="challengeWorkspaceBody"><div className="card"><span className="stepTag">Q4 RESULT · FINAL QUARTER</span><h2>{q4Result.operatingProfit>=0?'Case B finished with a profitable Q4':'Case B finished with a loss-making Q4'}</h2><div className="reviewSummary"><div><small>Operating profit</small><b>{money(q4Result.operatingProfit)}</b></div><div><small>Margin</small><b>{pct(q4Result.operatingMargin)}</b></div><div><small>LF</small><b>{pct(q4Result.loadFactor)}</b></div><div><small>OTP / Completion</small><b>{q4Result.otp.toFixed(1)}% / {q4Result.completion.toFixed(1)}%</b></div><div><small>Closing cash</small><b>{money(q4Result.closingCash)}</b></div><div><small>Final fleet</small><b>{q4Fleet.length} aircraft</b></div></div><div className="briefPrinciple"><b>What drove this result?</b><span>{q4Result.operatingProfit>=0?'The final-quarter network generated enough revenue to cover its operating cost base. Compare route contribution, load factor, market share and spill below to identify where the committed fleet and network produced the strongest results and where capacity may have exceeded or fallen short of demand.':'The final-quarter network did not generate enough revenue to cover its operating cost base. Compare route contribution, load factor, market share and spill below. A weak final result can reflect the interaction of demand, capacity, pricing, reliability, aircraft utilisation and the fixed cost of the fleet committed earlier in the case.'}</span></div><div className="routeResultTable"><div className="routeResultRow head"><span>Route</span><span>Market Share</span><span>LF</span><span>Pax</span><span>Spill</span><span>Contribution</span></div>{q4Result.routes.map(r=><div className="routeResultRow" key={r.destination}><b>ADB → {r.destination}</b><span>{pct(r.marketShare)}</span><span>{pct(r.loadFactor)}</span><span>{Math.round(r.carriedPax).toLocaleString()}</span><span>{Math.round(r.spill).toLocaleString()}</span><span>{money(r.contribution)}</span></div>)}</div><div className="briefPrinciple"><b>How to read the final route table</b><span>Market Share is your share of demand in each market. LF is the percentage of offered seats filled. Pax is passengers carried and Spill is demand you could not accommodate. Contribution shows the route&apos;s contribution before broader airline-level costs. Read these measures together: a high load factor is not automatically a strong result if contribution is weak, while spill can reveal capacity that might have generated additional value.</span></div><div className="briefPrinciple"><b>Year-end review</b><span>Q4 completes the operating year. Evaluate the final quarter together with the earlier quarters rather than judging the airline from Q4 alone. Consider whether your fleet decisions matched seasonal demand, whether capacity was allocated to productive markets, whether reliability was protected, and whether the network generated sufficient contribution to support the airline&apos;s wider cost base.</span></div><div className="workspaceNext"><button className="btn alt" onClick={()=>setStage('q4operations')}>← Revise Q4</button><button className="btn challengeBtn" onClick={()=>setStage('final')}>Complete Case B →</button></div></div></section>}
{stage==='final'&&q4Result&&result&&q2Result&&q3Result&&<section className="challengeWorkspaceBody"><div className="card"><span className="stepTag">CASE B · FINAL REPORT</span><h2>Fleet &amp; Network Strategy completed</h2><div className="reviewSummary"><div><small>Q1 operating profit</small><b>{money(result.operatingProfit)}</b></div><div><small>Q2 operating profit</small><b>{money(q2Result.operatingProfit)}</b></div><div><small>Q3 operating profit</small><b>{money(q3Result.operatingProfit)}</b></div><div><small>Q4 operating profit</small><b>{money(q4Result.operatingProfit)}</b></div><div><small>Fleet transition costs</small><b>{money(transitionCost+q3TransitionCost+q4TransitionCost)}</b></div><div><small>Case result after fleet transition costs</small><b>{money(caseOperatingResult)}</b></div><div><small>Final cash</small><b>{money(q4Result.closingCash)}</b></div><div><small>Final LF / OTP</small><b>{pct(q4Result.loadFactor)} / {q4Result.otp.toFixed(1)}%</b></div></div><div className="routeResultTable"><div className="routeResultRow head"><span>Quarter</span><span>Fleet</span><span>LF</span><span>OTP</span><span>Operating result</span><span>Closing cash</span></div><div className="routeResultRow"><b>Q1</b><span>6</span><span>{pct(result.loadFactor)}</span><span>{result.otp.toFixed(1)}%</span><span>{money(result.operatingProfit)}</span><span>{money(result.closingCash)}</span></div><div className="routeResultRow"><b>Q2</b><span>{q2Fleet.length}</span><span>{pct(q2Result.loadFactor)}</span><span>{q2Result.otp.toFixed(1)}%</span><span>{money(q2Result.operatingProfit)}</span><span>{money(q2Result.closingCash)}</span></div><div className="routeResultRow"><b>Q3</b><span>{q3Fleet.length}</span><span>{pct(q3Result.loadFactor)}</span><span>{q3Result.otp.toFixed(1)}%</span><span>{money(q3Result.operatingProfit)}</span><span>{money(q3Result.closingCash)}</span></div><div className="routeResultRow"><b>Q4</b><span>{q4Fleet.length}</span><span>{pct(q4Result.loadFactor)}</span><span>{q4Result.otp.toFixed(1)}%</span><span>{money(q4Result.operatingProfit)}</span><span>{money(q4Result.closingCash)}</span></div></div><div className="briefPrinciple"><b>Case B lesson</b><span>Performance reflects the combined consequences of gauge, family complexity, seasonal capacity, network choice, pricing, utilization, reliability and delayed fleet commitments across the full year.</span></div><div className="workspaceNext"><button className="btn alt" onClick={()=>setStage('q4results')}>← Q4 Results</button><Link className="btn challengeBtn" href="/challenge">Return to Challenge Cases →</Link></div></div></section>}

 </main>}
function Choice({title,value,options,set}:{title:string;value:string;options:string[];set:(v:string)=>void}){
 const descriptions:Record<string,Record<string,string>>={
  "Schedule Buffer":{
   Lean:"Maximises aircraft utilisation, but leaves less recovery time when disruptions occur.",
   Balanced:"Balances aircraft utilisation with operational resilience.",
   High:"Provides more recovery time, but reduces usable aircraft capacity."
  },
  "Crew Reserve":{
   Lean:"Keeps staffing costs lower, but provides less backup during crew disruptions.",
   Standard:"Balances staffing cost with normal disruption-recovery capability.",
   High:"Provides stronger crew backup, but increases staffing cost."
  },
  "Maintenance":{
   "Cost-focused":"Reduces maintenance spending, but places greater pressure on aircraft reliability.",
   Balanced:"Balances maintenance spending with aircraft reliability.",
   "Reliability-focused":"Prioritises aircraft reliability, but requires higher maintenance spending."
  },
  "Ancillary":{
   Low:"Uses a lighter ancillary-revenue approach with less emphasis on add-on sales.",
   Medium:"Balances ancillary revenue generation with passenger appeal.",
   High:"Pursues stronger ancillary revenue, but may reduce passenger appeal."
  }
 };
 return <article className="caseCard">
  <h3>{title}</h3>
  <div className="opsDecision">
   <div>{options.map(o=><button key={o} className={value===o?'selected':''} onClick={()=>set(o)}>{o}</button>)}</div>
   <p className="opsDecisionHelp">{descriptions[title]?.[value]}</p>
  </div>
 </article>
}
