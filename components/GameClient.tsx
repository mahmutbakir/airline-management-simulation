'use client';
import {useEffect,useMemo,useRef,useState} from 'react';
import {AIRCRAFT,BASES,MARKETS,baseAirportCostStars,fuelEfficiencyPerSeatStars,cabinSeatsFor,formatLccCabin,formatFscCabin,BUSINESS_SEAT_SPACE_EQUIV} from '@/lib/simulation/data';
import {eventForState} from '@/lib/simulation/events';
import {calculateQuarter,estimateRouteDemand,estimateRouteCommercials} from '@/lib/simulation/engine';
import {KPI_HELP,OPS_HELP} from '@/lib/simulation/pedagogy';
import {nextRegistration} from '@/lib/simulation/registrations';
import {HARD_HOURS_DAY,HEALTHY_HOURS_DAY,maxAdditionalFrequency,tailDailyHours,turnaroundMinutes,routeRangeFeasible} from '@/lib/simulation/capacity';
import type {BusinessModel,GameMode,GameState,QuarterResult,RouteDecision,Tail} from '@/lib/simulation/types';
import {initialGameState} from '@/lib/simulation/types';

const stars=(n:number)=>'★'.repeat(n)+'☆'.repeat(5-n);
const money=(n:number)=>new Intl.NumberFormat('en-US',{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(n);
const pct=(n:number,d=1)=>`${n.toFixed(d)}%`;
const cent=(n:number)=>`${(n*100).toFixed(2)} €c`;
const num=(n:number)=>new Intl.NumberFormat('en-US',{maximumFractionDigits:0}).format(n);

const MODEL_GUIDE={
 LCC:{
  title:'Low-Cost Carrier (LCC)',
  tagline:'Keep costs low and use aircraft efficiently.',
  description:'A Low-Cost Carrier (LCC) tries to keep the cost of each seat low. It usually uses one Economy cabin, simple service and many point-to-point routes. Low fares can attract more passengers, but the airline still needs enough revenue to cover its costs.',
  priorities:['Keep Cost per Available Seat Kilometer (CASK) low','Use aircraft for many productive hours','Use simple, high-density Economy seating','Earn extra money from optional services','Choose price-sensitive leisure and Visiting Friends and Relatives (VFR) markets'],
  strengths:['Lower fares can create extra demand','More seats can reduce cost per seat','Simple service can reduce operating cost'],
  risks:['Very low fares can reduce profit','Too many flights can reduce Load Factor','Expensive airports can weaken the low-cost model'],
  ask:'Can you offer attractive fares and still keep the airline profitable?',
  benefit:'Market stimulation benefit: up to +6% demand',
  benefitHow:'When your fare is competitive, an LCC can create extra demand in price-sensitive leisure markets. The benefit is small and depends on the route and your fare.'
 },
 FSC:{
  title:'Full-Service Carrier (FSC)',
  tagline:'Use network connections, service and Business Class to earn higher revenue.',
  description:'A Full-Service Carrier (FSC) normally offers Economy Class (Y) and Business Class (C), more included service and a network with connecting flights. Its costs are higher, so it needs stronger fares, Business Class revenue and transfer passengers.',
  priorities:['Build domestic feeder routes and international connections','Use Business Class (C) only where demand is strong','Improve Revenue per Available Seat Kilometer (RASK)','Offer a clear service level','Use a hub-and-spoke network when it fits the base'],
  strengths:['Can earn more from Business Class passengers','Transfer passengers can add traffic to international routes','A strong network can support higher revenue'],
  risks:['Service and airport costs are higher','Too many Business Class (C) seats can waste cabin space','A weak network can create high costs without enough transfer traffic'],
  ask:'Can your network and service earn enough extra revenue to pay for the higher cost?',
  benefit:'Transfer traffic benefit: up to +8% demand',
  benefitHow:'If you build both domestic feeder routes and international routes, some passengers can connect through your base. A stronger network creates a small extra transfer-traffic benefit.'
 }
} as const;

function KpiHelp({id}:{id:string}){
 const h=KPI_HELP[id]; if(!h)return null;
 return <details className="teachDetails"><summary>What does this mean?</summary><div className="helpbox stack"><b>{h.title}</b><p>{h.definition}</p>{h.formula&&<p><b>Formula:</b> {h.formula}</p>}<p><b>How to interpret it:</b> {h.direction}</p><div><b>Management levers:</b><ul>{h.actions.map(x=><li key={x}>{x}</li>)}</ul></div></div></details>
}
function ConceptTip({id,label}:{id:string;label:string}){
 const h=KPI_HELP[id]; if(!h)return <>{label}</>;
 return <span className="conceptTip" tabIndex={0}>{label}<span className="infoDot">i</span><span className="conceptBubble"><b>{h.title}</b>{h.definition}</span></span>
}
function CheatSheet(){
 return <details className="cheatSheet"><summary>Airline Economics Cheat Sheet</summary><div className="cheatGrid">
  <div><b>Load Factor (LF)</b><p>How much of your offered seat capacity passengers actually use. High LF is useful, but high LF alone does not guarantee profit.</p></div>
  <div><b>Break-even Load Factor (BELF)</b><p>The Load Factor needed to break even at the current revenue and cost level. Actual LF should normally be above BELF.</p></div>
  <div><b>RASK</b><p>Revenue per Available Seat Kilometer. It shows how much revenue each unit of seat capacity produces.</p></div><div><b>Yield</b><p>Passenger ticket revenue per Revenue Passenger Kilometre (RPK). Yield shows revenue quality of carried traffic; RASK also reflects how much capacity you offered.</p></div>
  <div><b>Direct CASK</b><p>Direct Cost per Available Seat Kilometer. It includes route-caused costs such as fuel, crew, airport and ATC charges.</p></div>
  <div><b>Total CASK</b><p>Direct CASK plus allocated aircraft lease and other fixed fleet costs. RASK normally needs to exceed Total CASK for a positive route operating result.</p></div>
  <div><b>Route Contribution</b><p>Route revenue minus direct route costs. A positive contribution helps pay the airline's fixed costs.</p></div>
  <div><b>Operating Result</b><p>Route contribution after allocated fixed fleet costs. It can be negative even when route contribution is positive.</p></div>
  <div><b>OTP</b><p>On-Time Performance. Higher OTP means more flights operate close to schedule and normally supports customer value.</p></div>
 </div></details>
}
function OpsCard({group,value}:{group:'scheduleBuffer'|'crewReserve'|'maintenance';value:string}){
 const x=(OPS_HELP as any)[group][value];
 return <div className="helpbox stack"><p><b>What it means:</b> {x.meaning}</p><p><b>Why select it:</b> {x.why}</p><p><b>Trade-off:</b> {x.trade}</p><p><b>Best suited when:</b> {x.fit}</p><div>{x.effects.map((e:string)=><span className="effect" key={e}>{e}</span>)}</div>{group==='maintenance'&&<p className="muted"><b>Safety note:</b> All approaches assume full compliance with mandatory aviation safety and regulatory maintenance requirements. This choice represents resources devoted to preventive planning and operational reliability, not different safety standards.</p>}</div>
}

type AppModalState={title:string;message:string;confirmText?:string;danger?:boolean;onConfirm?:()=>void};
function AppModal({modal,onClose}:{modal:AppModalState;onClose:()=>void}){
 return <div className="modalBackdrop" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}>
  <div className="appModal" role="dialog" aria-modal="true" aria-labelledby="app-modal-title">
   <h3 id="app-modal-title">{modal.title}</h3>
   <p>{modal.message}</p>
   <div className="modalActions">
    {modal.onConfirm&&<button type="button" className="btn alt" onClick={onClose}>Cancel</button>}
    <button type="button" className={modal.danger?'dangerButton':'btn'} onClick={()=>{const action=modal.onConfirm;onClose();action?.()}}>{modal.confirmText||'OK'}</button>
   </div>
  </div>
 </div>
}

function ModelTeachingCard({model}:{model:BusinessModel}){
 const g=MODEL_GUIDE[model];
 return <div className="modelGuide stack">
   <div><span className="eyebrow">BUSINESS MODEL EXPLAINER</span><h3>{g.title}</h3><p className="lead">{g.tagline}</p></div>
   <p>{g.description}</p>
   <div className="threeCols">
    <div><h4>Strategic priorities</h4><ul>{g.priorities.map(x=><li key={x}>{x}</li>)}</ul></div>
    <div><h4>Potential advantages</h4><ul>{g.strengths.map(x=><li key={x}>{x}</li>)}</ul></div>
    <div><h4>Management risks</h4><ul>{g.risks.map(x=><li key={x}>{x}</li>)}</ul></div>
   </div>
   <div className="modelBenefit"><b>{g.benefit}</b><p>{g.benefitHow}</p></div><div className="questionBox"><b>Management question:</b> {g.ask}</div>
 </div>
}

function FareControl({label,value,min,max,disabled,onChange}:{label:string;value:number;min:number;max:number;disabled?:boolean;onChange:(v:number)=>void}){
 const safe=Math.max(min,Math.min(max,Number(value)||min));
 return <div className="controlBlock">
  <div className="controlTitle"><b>{label}</b><span className="controlValue">€{safe}</span></div>
  <div className="compoundControl">
   <button type="button" className="squareBtn" disabled={disabled||safe<=min} onClick={()=>onChange(Math.max(min,safe-5))}>−</button>
   <input className="numberInput" disabled={disabled} type="number" min={min} max={max} value={safe} onChange={e=>onChange(Math.max(min,Math.min(max,Number(e.target.value)||min)))}/>
   <button type="button" className="squareBtn" disabled={disabled||safe>=max} onClick={()=>onChange(Math.min(max,safe+5))}>+</button>
  </div>
  <input className="range" disabled={disabled} type="range" min={min} max={max} step={5} value={safe} onChange={e=>onChange(Number(e.target.value))}/>
  <div className="rangeEnds"><span>€{min}</span><span>€{max}</span></div>
 </div>
}

function FrequencyControl({state,route,destination,disabled,onChange}:{state:GameState;route:RouteDecision;destination:string;disabled?:boolean;onChange:(v:number)=>void}){
 const maximum=Math.max(3,maxAdditionalFrequency(state,route.tail,destination,route.frequency));
 const current=Math.max(3,Math.min(maximum,route.frequency));
 const usedOther=tailDailyHours(state,route.tail,destination);
 const a=state.tails.find(t=>t.reg===route.tail);
 const ac=AIRCRAFT.find(x=>x.id===a?.type);
 const atLimit=current>=maximum;
 const projected=(()=>{const market=state.base?MARKETS[state.base].find(x=>x.destination===destination):undefined;if(!market)return 0;const airborne=.55+market.distance/760;const sector=airborne+turnaroundMinutes(state,route)/60;return usedOther+sector*current/7})();
 return <div className="controlBlock">
   <div className="controlTitle"><b>Weekly Frequency</b><span className="controlValue">{current} flights/week</span></div>
   <div className="compoundControl">
    <button type="button" className="squareBtn" disabled={disabled||current<=3} onClick={()=>onChange(current-1)}>−</button>
    <input className="numberInput" disabled={disabled} type="number" min={3} max={maximum} value={current} onChange={e=>onChange(Math.max(3,Math.min(maximum,Number(e.target.value)||3)))}/>
    <button type="button" className="squareBtn" disabled={disabled||atLimit} onClick={()=>onChange(Math.min(maximum,current+1))}>+</button>
   </div>
   <input className="range" disabled={disabled} type="range" min={3} max={Math.max(3,maximum)} value={current} onChange={e=>onChange(Number(e.target.value))}/>
   <div className="frequencyMeta">
    <span><b>Maximum feasible:</b> {maximum}/week</span>
    <span><b>Planned turnaround:</b> {turnaroundMinutes(state,route)} min</span>
    <span><b>{route.tail}</b> projected use: {projected.toFixed(1)} h/day</span>
   </div>
   {projected>HEALTHY_HOURS_DAY&&projected<=HARD_HOURS_DAY&&<div className="warn compact"><b>High utilisation:</b> This schedule is physically feasible, but it is above the healthy planning zone of {HEALTHY_HOURS_DAY} h/day and leaves less recovery capacity.</div>}
   {atLimit&&<div className="danger compact"><b>Fleet capacity limit reached.</b> {route.tail} can operate a maximum of {maximum} weekly flights on this route with its current assignments. Use another aircraft, reduce another route, or lease additional capacity to fly more.</div>}
   <p className="muted smallText">{ac?.name} · Hard physical planning ceiling: {HARD_HOURS_DAY} h/day.</p>
 </div>
}


const PAGE_ORDER = ['overview','fleet','network','operations','journal'] as const;
type GamePageKey = typeof PAGE_ORDER[number];

function SectionPager({page,setPage}:{page:GamePageKey;setPage:(p:GamePageKey)=>void}){
 const idx=PAGE_ORDER.indexOf(page);
 const prev=idx>0?PAGE_ORDER[idx-1]:null;
 const next=idx<PAGE_ORDER.length-1?PAGE_ORDER[idx+1]:null;
 const label=(p:GamePageKey)=>({
  overview:'Quarter Overview',
  fleet:'Fleet Management',
  network:'Network Planning',
  operations:'Operations',
  journal:'Decision Journal'
 } as Record<GamePageKey,string>)[p];
 return <div className="sectionPager">
  <div>{prev&&<button className="btn alt" type="button" onClick={()=>setPage(prev)}>← Back to {label(prev)}</button>}</div>
  <div>{next&&<button className="btn" type="button" onClick={()=>setPage(next)}>Next: {label(next)} →</button>}</div>
 </div>
}


type CabinLayout={economy:number[];business:number[];label:string};
function cabinLayout(type:string):CabinLayout{
 const layouts:Record<string,CabinLayout>={
  A220300:{economy:[2,3],business:[2,2],label:'2 + 3 · single aisle'},
  A320N:{economy:[3,3],business:[2,2],label:'3 + 3 · single aisle'},
  B738:{economy:[3,3],business:[2,2],label:'3 + 3 · single aisle'},
  B38M:{economy:[3,3],business:[2,2],label:'3 + 3 · single aisle'},
  A321N:{economy:[3,3],business:[2,2],label:'3 + 3 · single aisle'},
  A333:{economy:[2,4,2],business:[1,2,1],label:'2 + 4 + 2 · twin aisle'},
  B789:{economy:[3,3,3],business:[1,2,1],label:'3 + 3 + 3 · twin aisle'},
  A359:{economy:[3,3,3],business:[1,2,1],label:'3 + 3 + 3 · twin aisle'},
  B77W:{economy:[3,4,3],business:[1,2,1],label:'3 + 4 + 3 · twin aisle'}
 };
 return layouts[type]||layouts.A320N;
}
function VisualSeatRow({layout,kind}:{layout:number[];kind:'business'|'economy'}){
 return <div className={`visualSeatRow ${kind}`}>
  {layout.map((group,gi)=><div className="visualSeatGroup" key={gi}>
   {Array.from({length:group}).map((_,si)=><span className="visualSeat" key={si}></span>)}
  </div>)}
 </div>
}
function CabinSection({kind,count,layout,maxRows}:{kind:'business'|'economy';count:number;layout:number[];maxRows:number}){
 if(count<=0)return null;
 const seatsPerRow=layout.reduce((a,b)=>a+b,0);
 const realRows=Math.ceil(count/seatsPerRow);
 const shownRows=Math.max(3,Math.min(maxRows,Math.round(Math.sqrt(realRows)*2.2)));
 return <div className={`scaledCabinSection ${kind}`}>
  <div className="cabinSectionLabel"><b>{kind==='business'?'C':'Y'}</b><span>{count} seats</span></div>
  <div className="scaledSeatRows" aria-label={`${count} ${kind} seats; scaled teaching layout`}>
   {Array.from({length:shownRows}).map((_,i)=><VisualSeatRow key={i} layout={layout} kind={kind}/>)}
  </div>
 </div>
}
function SeatMap({state,route}:{state:GameState;route:RouteDecision}){
 const tail=state.tails.find(t=>t.reg===route.tail); if(!tail)return null;
 const a=AIRCRAFT.find(x=>x.id===tail.type); if(!a)return null;
 const layout=cabinLayout(tail.type);
 let c=0,y=0;
 if(state.businessModel==='LCC')y=cabinSeatsFor(tail.type,'LCC').y;
 else{const cs=cabinSeatsFor(tail.type,'FSC',route.cabinMode||'balanced',route.customC);c=cs.c;y=cs.y}
 const widebody=a.category==='widebody';
 return <div className="seatMapCard compactHorizontal">
   <div className="seatMapHead">
    <div><span className="eyebrow">CABIN VISUALISATION</span><h4>{tail.reg} · {a.name}</h4><p className="muted">{state.businessModel==='LCC'?`${y} Economy seats`:`${c} Business Class (C) + ${y} Economy Class (Y) seats`}</p></div>
    <div className="seatLegend">{state.businessModel==='FSC'&&<span><i className="seatLegendDot business"></i>Business Class (C)</span>}<span><i className="seatLegendDot economy"></i>Economy Class (Y)</span></div>
   </div>
   <div className={`aircraftTeachingMap ${widebody?'widebody':'narrowbody'}`}>
    <div className="aircraftNose"><span>✈</span></div>
    <div className="cabinInterior">
     {c>0&&<CabinSection kind="business" count={c} layout={layout.business} maxRows={widebody?5:4}/>}
     <CabinSection kind="economy" count={y} layout={layout.economy} maxRows={widebody?11:10}/>
    </div>
    <div className="aircraftTail"><span></span></div>
   </div>
   <div className="layoutDescriptor"><b>Typical teaching layout:</b> {state.businessModel==='FSC'&&c>0?`${widebody?'1 + 2 + 1':'2 + 2'} Business · `:''}{layout.label}</div>
   <div className="seatMapNote"><b>Teaching visual:</b> cabin capacity and class mix are exact simulation values. Seat layout is simplified and scaled for learning.</div>
 </div>
}

function premiumForecast(state:GameState,r:RouteDecision,m:any){
 if(state.businessModel!=='FSC')return null;
 const tail=state.tails.find(t=>t.reg===r.tail);
 if(!tail)return null;
 const cs=cabinSeatsFor(tail.type,'FSC',r.cabinMode||'balanced',r.customC);
 const premiumMarket=Math.max(.10,Math.min(.38,.10+m.business/180));
 const cFare=r.businessFare||m.refFare*3;
 const cFareRatio=Math.max(.50,Math.min(1.80,cFare/(m.refFare*3)));
 const cFareEffect=Math.max(.55,Math.min(1.50,Math.pow(cFareRatio,-1.05)));
 const servicePremiumEffect=r.serviceLevel==='Premium'?1.08:r.serviceLevel==='Basic'?0.93:1;
 const serviceDemandEffect=r.serviceLevel==='Premium'?1.035:r.serviceLevel==='Basic'?0.975:1;
 const baseDemand=estimateRouteDemand(state,r,m,eventForState(state)).demand;
 const cDemand=baseDemand*premiumMarket*cFareEffect*servicePremiumEffect;
 const cCapacity=cs.c*r.frequency*13;
 const cSellThrough=cFareRatio>1?Math.max(.75,Math.min(1,Math.pow(cFareRatio,-.55))):1;
 const expectedBusinessPassengers=Math.min(cCapacity*cSellThrough,cDemand);
 return {
   businessDemand:cDemand,
   businessLf:cCapacity?100*expectedBusinessPassengers/cCapacity:0,
   businessDemandPressure:cCapacity?100*cDemand/cCapacity:0,
   unservedBusinessDemand:cCapacity?Math.max(0,cDemand-cCapacity):0,
   businessFareEffectPct:(cFareEffect-1)*100,
   servicePremiumEffectPct:(servicePremiumEffect-1)*100,
   serviceTotalEffectPct:(serviceDemandEffect-1)*100
 };
}

export default function GameClient({mode,forceNewPractice=false}:{mode:GameMode;forceNewPractice?:boolean}){
 const [gameId,setGameId]=useState<string|null>(null);
 const [state,setState]=useState<GameState>(initialGameState);
 const [loading,setLoading]=useState(true);
 const [saveState,setSaveState]=useState('');
 const [review,setReview]=useState<QuarterResult|null>(null);
 const [journal,setJournal]=useState({mainDecision:'',reflection:''});
 const [submitMsg,setSubmitMsg]=useState('');
 const [page,setPage]=useState<GamePageKey>('overview');
 const [aircraftSlide,setAircraftSlide]=useState<Record<string,number>>({});
 const [modal,setModal]=useState<AppModalState|null>(null);
 const [toast,setToast]=useState('');
 const saveTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
 const toastTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
 function notify(message:string){
  setToast(message);
  if(toastTimer.current)clearTimeout(toastTimer.current);
  toastTimer.current=setTimeout(()=>setToast(''),2200);
 }
 function showMessage(title:string,message:string){setModal({title,message});}

 useEffect(()=>{(async()=>{
  let r=forceNewPractice
    ? new Response(JSON.stringify({game:null}),{headers:{'content-type':'application/json'}})
    : await fetch('/api/game/load?mode='+mode);
  let j=await r.json();
  if(!j.game){
    r=await fetch('/api/game/create',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({mode,forceNewPractice})});
    j=await r.json()
  }
  if(j.game){setGameId(j.game.id);setState({...initialGameState,...(j.game.state||{}),quarter:j.game.current_quarter||1});}
  setLoading(false)
 })()},[mode]);

 useEffect(()=>{
  if(loading||!gameId||review)return;
  if(saveTimer.current)clearTimeout(saveTimer.current);
  setSaveState('Saving…');
  saveTimer.current=setTimeout(async()=>{
   const r=await fetch('/api/game/save',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({id:gameId,mode,airline_name:state.airlineName,business_model:state.businessModel,base:state.base,current_quarter:state.quarter,status:state.setupComplete?'active':'setup',state})});
   setSaveState(r.ok?'Saved':'Save failed')
  },900)
 },[state,gameId,loading,mode,review]);

 useEffect(()=>{
  if(mode!=='assessment'||!gameId)return;
  let visibleSince=Date.now();
  const tick=async()=>{if(document.visibilityState!=='visible'){visibleSince=Date.now();return}const now=Date.now();if(now-visibleSince>=55000){visibleSince=now;await fetch('/api/game/heartbeat',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({gameId,seconds:60})})}};
  const id=setInterval(tick,60000); const vis=()=>{visibleSince=Date.now()};
  document.addEventListener('visibilitychange',vis);
  return()=>{clearInterval(id);document.removeEventListener('visibilitychange',vis)}
 },[mode,gameId]);

 const update=(patch:Partial<GameState>)=>setState(s=>({...s,...patch}));
 const event=eventForState(state);
 const markets=state.base?MARKETS[state.base].filter(x=>state.currentTab==='domestic'?x.domestic:!x.domestic):[];
 const activeTails=state.tails.filter(t=>t.availableQuarter<=state.quarter&&!t.returnQuarter);
 const activeRoutes=Object.values(state.routes).filter(r=>r.status==='active');
 const startupCount=state.tails.filter(t=>t.availableQuarter===1&&!t.returnQuarter).length;
 const connectivity=state.businessModel==='FSC'?Math.min(100,20+activeRoutes.filter(r=>r.domestic).length*8+activeRoutes.filter(r=>!r.domestic).length*7+Math.min(20,activeRoutes.reduce((a,r)=>a+r.frequency,0)/4)):0;

 function addAircraft(type:string){
  if(state.quarter===1&&!state.setupComplete&&state.tails.length>=6)return;
  const reg=nextRegistration(state.airlineName,state.tails.map(t=>t.reg));
  const t:Tail={reg,type,availableQuarter:state.quarter===1&&!state.setupComplete?1:state.quarter+1,leaseStartQuarter:state.quarter};
  update({tails:[...state.tails,t]});
  notify(state.quarter===1&&!state.setupComplete?`${reg} added to your initial fleet.`:`${reg} leased for delivery next quarter.`);
 }
 function removeStartupAircraft(type:string){
  if(state.setupComplete||state.quarter!==1)return;
  const candidates=state.tails.filter(t=>t.type===type&&!t.returnQuarter);
  const target=candidates.at(-1); if(!target)return;
  update({tails:state.tails.filter(t=>t.reg!==target.reg)})
 }
 function returnAircraft(reg:string){
  if(Object.values(state.routes).some(r=>r.tail===reg&&r.status==='active')){showMessage('Aircraft still assigned','Reassign or suspend all active routes using this aircraft first.');return}
  const t=state.tails.find(x=>x.reg===reg); if(!t)return;
  if(state.quarter===1&&!state.setupComplete){update({tails:state.tails.filter(x=>x.reg!==reg)});return}
  const a=AIRCRAFT.find(x=>x.id===t.type)!; const early=state.quarter-t.leaseStartQuarter<4; const penalty=early?a.lease*2:0;
  setModal({
   title:early?'Return aircraft early?':'Return aircraft?',
   message:early?`This aircraft is still within its four-quarter minimum commitment. Early return penalty: ${money(penalty)}.`:'Return this aircraft at the end of the current planning period?',
   confirmText:'Return aircraft',danger:early,
   onConfirm:()=>{update({tails:state.tails.map(x=>x.reg===reg?{...x,returnQuarter:state.quarter}:x),cash:state.cash-penalty});notify(`${reg} scheduled for return.`)}
  });
  return
 }
 function addRoute(dest:string){
  if(!state.base||!activeTails.length)return;
  const m=MARKETS[state.base].find(x=>x.destination===dest)!;
  const candidate=activeTails.find(t=>routeRangeFeasible(state,t.reg,dest)&&maxAdditionalFrequency(state,t.reg,dest,3)>=3);
  if(!candidate){showMessage('No feasible aircraft','No current aircraft has enough range and remaining capacity for the minimum 3 weekly flights.');return}
  const r:RouteDecision={destination:dest,domestic:m.domestic,tail:candidate.reg,frequency:3,economyFare:m.refFare,businessFare:Math.round(m.refFare*3),ancillary:'Medium',serviceLevel:'Standard',cabinMode:'balanced',status:'active'};
  update({routes:{...state.routes,[dest]:r}});notify(`${state.base}–${dest} added to your network.`)
 }
 function setRoute(dest:string,patch:Partial<RouteDecision>){
  const r=state.routes[dest]; if(!r)return;
  let next={...r,...patch};
  if(patch.tail||patch.frequency!==undefined){
   const max=Math.max(3,maxAdditionalFrequency({...state,routes:{...state.routes,[dest]:next}},next.tail,dest,next.frequency));
   next.frequency=Math.max(3,Math.min(next.frequency,max))
  }
  if(next.cabinMode==='custom'){
   const tail=state.tails.find(t=>t.reg===next.tail);
   if(tail){const base=cabinSeatsFor(tail.type,'FSC','balanced');const space=base.space;
    if(patch.customY!==undefined){const y=Math.max(0,Math.min(space,Math.round(Number(patch.customY)||0)));const c=Math.max(0,Math.floor((space-y)/BUSINESS_SEAT_SPACE_EQUIV));next.customC=c;next.customY=space-BUSINESS_SEAT_SPACE_EQUIV*c}
    else{const cs=cabinSeatsFor(tail.type,'FSC','custom',next.customC??base.c);next.customC=cs.c;next.customY=cs.y}
   }
  }
  update({routes:{...state.routes,[dest]:next}})
 }
 function suspend(dest:string){const r=state.routes[dest];if(r)update({routes:{...state.routes,[dest]:{...r,status:r.status==='active'?'suspended':'active'}}})}

 async function deletePracticeNow(){
  if(mode!=='practice'||!gameId)return;
  const r=await fetch('/api/game/delete-practice',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({gameId})});
  const j=await r.json().catch(()=>({}));
  if(!r.ok){showMessage('Could not delete Practice session',j.error||'Please try again.');return}
  window.location.href='/game?mode=practice&new=1';
 }
 function deletePracticeAndRestart(){
  if(mode!=='practice'||!gameId)return;
  setModal({
   title:'Delete Practice session?',
   message:'This permanently deletes the current Practice game and its saved progress. Your Assessment is not affected.',
   confirmText:'Delete & restart',danger:true,onConfirm:()=>{void deletePracticeNow()}
  });
 }

 async function submitQuarter(){
  if(!gameId)return; setSubmitMsg('');
  if(!state.setupComplete)return setSubmitMsg('Complete airline setup first.');
  if(activeRoutes.length===0)return setSubmitMsg('Open at least one active route.');
  if(mode==='assessment'&&(!journal.mainDecision.trim()||!journal.reflection.trim()))return setSubmitMsg('Both Decision Journal entries are required in Assessment Mode.');
  const r=await fetch('/api/quarter/submit',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({gameId,mode,state,journal})});
  const j=await r.json(); if(!r.ok)return setSubmitMsg(j.error||'Quarter submission failed');
  setReview(j.result);setState(j.state);setJournal({mainDecision:'',reflection:''});
 }
 function beginPlanning(){setReview(null);setSubmitMsg('');window.scrollTo({top:0,behavior:'smooth'})}

 if(loading)return <main className="shell"><div className="card">Loading game…</div></main>;
 if(review)return <>
 <QuarterReview result={review} state={state} mode={mode} onContinue={beginPlanning} onReviewQuarter={q=>{const found=state.results.find(r=>r.quarter===q);if(found)setReview(found)}} onDeletePractice={deletePracticeAndRestart}/>
 {modal&&<AppModal modal={modal} onClose={()=>setModal(null)}/>}
</>;

 return <main className="shell stack">
  <CheatSheet/>
  
  <header className="gameHeader">
   <div><span className="eyebrow">{mode==='assessment'?'ASSESSMENT MODE':'PRACTICE MODE'}</span><h1>Airline Management Simulation</h1><p className="muted">{state.setupComplete?`${state.airlineName} · ${state.businessModel} · ${state.base} · Q${state.quarter}/8`:'Build your start-up airline and make the choices fit.'}</p></div>
   <div className={`saveBadge ${saveState==='Saving…'?'saving':saveState==='Saved'?'saved':''}`}>{saveState==='Saved'?'Saved ✓':saveState||'Cloud save ready'}</div>
  </header>

  {state.setupComplete&&<nav className="gamePageNav" aria-label="Simulation sections">
   <button className={page==='overview'?'active':''} onClick={()=>setPage('overview')}>Quarter Overview</button>
   <button className={page==='fleet'?'active':''} onClick={()=>setPage('fleet')}>Fleet Management</button>
   <button className={page==='network'?'active':''} onClick={()=>setPage('network')}>Network Planning</button>
   <button className={page==='operations'?'active':''} onClick={()=>setPage('operations')}>Operations</button>
   <button className={page==='journal'?'active':''} onClick={()=>setPage('journal')}>Decision Journal</button>
  </nav>}

  {(!state.setupComplete||page==='overview')&&<div className="pagePanel">
  {state.setupComplete&&<section className="card stack">
   <div className="sectionHead"><div><span className="stepTag">QUARTER BRIEFING</span><h2>Q{state.quarter} Market Outlook</h2></div><span className="quarterBadge">Q{state.quarter}/8</span></div>
   <div className="notice"><h3>{event.name}</h3><p>{event.brief}</p></div>
   <div className="metrics">
    <div className="metric"><small>Cash</small><strong>{money(state.cash)}</strong></div>
    <div className="metric"><small>Active aircraft</small><strong>{activeTails.length}</strong></div>
    <div className="metric"><small>Active routes</small><strong>{activeRoutes.length}</strong></div>
    {state.businessModel==='FSC'&&<div className="metric"><small>Connectivity Score</small><strong>{connectivity.toFixed(0)}/100</strong></div>}
   </div>
   {state.businessModel==='FSC'&&<p className="muted">Connectivity reflects feeder breadth, international breadth and frequency. It can enlarge the effective market for an FSC, particularly at bases naturally suited to hub operations.</p>}
  </section>}

  {!state.setupComplete&&<section className="card stack">
   <div className="sectionHead"><div><span className="stepTag">SETUP</span><h2>Airline & Business Model</h2></div>{state.businessModel&&<span className="selectionBadge">{state.businessModel}</span>}</div>
   <label className="fieldLabel">Airline name<input className="input" placeholder="e.g., Anatolia Air" value={state.airlineName} disabled={state.setupComplete} onChange={e=>update({airlineName:e.target.value})}/></label>
   <div className="modelChoices">
    {(['LCC','FSC'] as BusinessModel[]).map(b=><button key={b} type="button" disabled={state.setupComplete} className={'modelChoice '+(state.businessModel===b?'selected':'')} onClick={()=>update({businessModel:b})}><span className="modelCode">{b}</span><span><b>{b==='LCC'?'Low-Cost Carrier':'Full-Service Carrier'}</b><small>{b==='LCC'?'Cost discipline · dense capacity · ancillary revenue':'Multiple cabins · connectivity · yield and service'}</small></span></button>)}
   </div>
   {state.businessModel&&<ModelTeachingCard model={state.businessModel}/>}
  </section>}

  {!state.setupComplete&&<section className="card stack">
   <div className="sectionHead"><div><span className="stepTag">BASE AIRPORT</span><h2>Choose Your Base</h2></div>{state.base&&<span className="selectionBadge">{state.base}</span>}</div>
   <p className="muted">Your base changes market access, airport cost, competition, passenger mix and seasonality. There is no universally best base.</p>
   <div className="baseGrid">{BASES.map(b=><button key={b.code} className={'baseCard '+(state.base===b.code?'selected':'')} onClick={()=>update({base:b.code})}>
    <div className="top"><div><span className="airportCode">{b.code}</span><h3>{b.name}</h3></div>{state.base===b.code&&<span className="selectedMark">Selected</span>}</div>
    <div className="starRows"><span>Market <b>{stars(b.market)}</b></span><span>International <b>{stars(b.international)}</b></span><span>Business <b>{stars(b.business)}</b></span><span>Airport Cost <b>{stars(baseAirportCostStars(b.economics.airportCostIndex))}</b></span><span>Competition <b>{stars(b.competition)}</b></span></div>
    <div className="prosCons"><p><b>Advantages</b><br/>{b.pros.join(' · ')}</p><p><b>Trade-offs</b><br/>{b.cons.join(' · ')}</p></div>
   </button>)}</div>
  </section>}

  {state.setupComplete&&page==='overview'&&<SectionPager page={page} setPage={setPage}/>} 
  </div>}

  {(!state.setupComplete||page==='fleet')&&<section className="card stack">
   <div className="sectionHead"><div><span className="stepTag">{state.setupComplete?'FLEET MANAGEMENT':'INITIAL FLEET'}</span><h2>{state.setupComplete?'Fleet Management':'Create Your Initial Fleet'}</h2></div><span className={'fleetCounter '+(!state.setupComplete&&startupCount>=2?'good':'')}>{state.setupComplete?`${activeTails.length} active aircraft`:`${startupCount}/6 aircraft selected`}</span></div>
   {!state.setupComplete?<>
    <p className="muted">Select between <b>2 and 6 aircraft</b> in any combination. A smaller fleet preserves cash but limits network capacity and operational flexibility. Registrations beginning with <b>TC-</b> are assigned automatically from your airline name.</p>
    <div className="notice compact">{startupCount<2?`Select at least ${2-startupCount} more aircraft to complete setup.`:startupCount<6?`You may select ${6-startupCount} more startup aircraft, or continue with the fleet you have.`:'You have reached the six-aircraft startup limit.'}</div>
   </>:<p className="muted">Additional aircraft ordered from Q2 onward are delivered in the following quarter. Each aircraft keeps its unique TC-XXX registration throughout the simulation.</p>}

   <div className="aircraftCatalog">
   {AIRCRAFT.map(a=>{
    const tails=state.tails.filter(t=>t.type===a.id&&!t.returnQuarter);
    const startupTypeCount=tails.filter(t=>t.availableQuarter===1).length;
    return <article className="aircraftCard" key={a.id}>
     <div className="aircraftTop">
      <div><span className="eyebrow">AIRCRAFT TYPE</span><h3>{a.name}</h3><p className="lead">{a.role}</p></div>
      <div className="seatBox"><small>{state.businessModel==='FSC'?'Default FSC configuration':'LCC configuration'}</small><strong>{state.businessModel==='FSC'?formatFscCabin(a):formatLccCabin(a)}</strong></div>
     </div>
     <div className="aircraftFacts">
      <div><small>Default configuration</small><b>{state.businessModel==='FSC'?formatFscCabin(a):formatLccCabin(a)}</b></div>
      <div><small>Range</small><b>{a.range}</b></div>
      <div><small>Monthly lease</small><b>{money(a.lease)}</b></div>
      <div><small>Fuel efficiency per seat</small><b>{stars(fuelEfficiencyPerSeatStars(a))}</b></div>
      <div><small>Quarterly commitment</small><b>{money(a.lease*3)}</b></div>
      <div><small>Selected</small><b>{state.setupComplete?tails.length:startupTypeCount}</b></div>
     </div>

     <div className="aircraftSlider">
      <div className="aircraftSlideViewport">
       {((aircraftSlide[a.id]||0)===0)&&<div className="aircraftSlidePanel">
         <h4>Cabin & role</h4><p><b>Cabin / interior:</b> {a.interior}</p><p><b>Main role:</b> {a.role}</p><p className="muted"><b>Why this matters:</b> fuel-efficiency stars compare fuel use per seat. A larger aircraft can burn more fuel in total but still be efficient per seat when it is well filled.</p>
       </div>}
       {((aircraftSlide[a.id]||0)===1)&&<div className="aircraftSlidePanel">
         <h4>Where it works well</h4><ul>{a.best.map(x=><li key={x}>{x}</li>)}</ul>
       </div>}
       {((aircraftSlide[a.id]||0)===2)&&<div className="aircraftSlidePanel">
         <h4>Advantages</h4><ul>{a.adv.map(x=><li key={x}>{x}</li>)}</ul>
       </div>}
       {((aircraftSlide[a.id]||0)===3)&&<div className="aircraftSlidePanel">
         <h4>Trade-offs</h4><ul>{a.con.map(x=><li key={x}>{x}</li>)}</ul>
       </div>}
      </div>
      <div className="aircraftSlideControls">
       <button className="squareBtn" type="button" disabled={(aircraftSlide[a.id]||0)<=0} onClick={()=>setAircraftSlide(s=>({...s,[a.id]:Math.max(0,(s[a.id]||0)-1)}))}>←</button>
       <span>{(aircraftSlide[a.id]||0)+1} / 4</span>
       <button className="squareBtn" type="button" disabled={(aircraftSlide[a.id]||0)>=3} onClick={()=>setAircraftSlide(s=>({...s,[a.id]:Math.min(3,(s[a.id]||0)+1)}))}>→</button>
      </div>
     </div>
     {tails.length>0&&<div className="tailList">{tails.map(t=><div className="tailRow" key={t.reg}><div><b>{t.reg}</b><small>{t.availableQuarter>state.quarter?`On order · available Q${t.availableQuarter}`:`${tailDailyHours(state,t.reg).toFixed(1)} h/day currently scheduled`}</small></div>{state.setupComplete?<button type="button" className="linkBtn" onClick={()=>returnAircraft(t.reg)}>Return aircraft</button>:null}</div>)}</div>}
     {!state.setupComplete?<div className="quantityRow">
       <div><small>Selected</small><strong>{startupTypeCount}</strong></div>
       <div className="quantityControl"><button className="squareBtn large" type="button" disabled={startupTypeCount===0} onClick={()=>removeStartupAircraft(a.id)}>−</button><span>{startupTypeCount}</span><button className="squareBtn large" type="button" disabled={startupCount>=6} onClick={()=>addAircraft(a.id)}>+</button></div>
      </div>:<div className="leaseRow"><div><b>Minimum lease commitment:</b> 4 quarters</div><button className="btn alt" type="button" onClick={()=>addAircraft(a.id)}>Lease another {a.name}</button></div>}
    </article>
   })}
   </div>
   {state.setupComplete&&page==='fleet'&&<SectionPager page={page} setPage={setPage}/>}
  </section>}

  {!state.setupComplete&&<section className="card setupFooter">
   <div><b>Ready to establish the airline?</b><p className="muted">You can change the airline name, business model, base and startup fleet until you complete setup.</p></div>
   <button className="btn" disabled={!state.airlineName.trim()||!state.businessModel||!state.base||startupCount<2||startupCount>6} onClick={()=>update({setupComplete:true})}>Complete Airline Setup →</button>
  </section>}

  {state.setupComplete&&page==='network'&&state.base&&activeTails.length>=2&&<section className="card stack">
   <div className="sectionHead"><div><span className="stepTag">NETWORK PLANNING</span><h2>Browse Markets & Build Your Network</h2></div><span className="selectionBadge">{state.base} base</span></div>
   <p className="muted">Choose Domestic or International and scroll through the available markets. The game does not assign routes for you. Compare market conditions first, then select only the routes you want to operate.</p>
   <div className="metrics"><div className="metric"><small>Destinations</small><strong>{activeRoutes.length}</strong></div><div className="metric"><small>Domestic routes</small><strong>{activeRoutes.filter(r=>r.domestic).length}</strong></div><div className="metric"><small>International routes</small><strong>{activeRoutes.filter(r=>!r.domestic).length}</strong></div><div className="metric"><small>Weekly departures</small><strong>{activeRoutes.reduce((a,r)=>a+r.frequency,0)}</strong></div></div>
   <div className="tabBar"><button className={'tabBtn '+(state.currentTab==='domestic'?'selected':'')} onClick={()=>update({currentTab:'domestic'})}>Domestic Markets</button><button className={'tabBtn '+(state.currentTab==='international'?'selected':'')} onClick={()=>update({currentTab:'international'})}>International Markets</button></div>
   <div className="marketList">
   {markets.map(m=>{
    const r=state.routes[m.destination]; const tail=r?state.tails.find(t=>t.reg===r.tail):undefined;
    const cs=r&&tail&&state.businessModel==='FSC'?cabinSeatsFor(tail.type,'FSC',r.cabinMode||'balanced',r.customC):null;
    const priceMin=Math.max(25,Math.round(m.refFare*.55/5)*5); const priceMax=Math.round(m.refFare*1.8/5)*5;
    const bMin=Math.max(80,Math.round(m.refFare*1.5/10)*10); const bMax=Math.round(m.refFare*5/10)*10;
    return <article className={'marketCard '+(r?'selectedRoute':'')} key={m.destination}>
     <div className="marketTop">
      <div><span className="routeCode">{state.base} → {m.destination}</span><h3>{m.name}</h3><p>{m.distance} km</p></div>
      <div className="forecastBox"><small>Market reference fare</small><b>{money(m.refFare)}</b><small>Reference-condition LF range</small><strong>{m.lf[0]}–{m.lf[1]}%</strong><small>Assumes approximately reference fare, A320-class capacity and ~7 weekly flights.</small></div>
     </div>
     <div className="marketFacts"><span>Demand <b>{m.demand}</b></span><span>Business share <b>{m.business}%</b></span><span>Competition <b>{stars(m.competition)}</b></span><span>Seasonality <b>{stars(m.seasonality)}</b></span></div>{m.distance>7400&&<div className="rangeNotice"><b>Long-haul route:</b> A widebody aircraft with enough range is required.</div>}
     {!r?<button className="btn" onClick={()=>addRoute(m.destination)}>Select This Route</button>:<>
      <div className="routeEditor routeEditorProgressive">
       <details className="routeEditorSection" open>
        <summary><span>1</span><b>Aircraft & capacity</b><small>Select the aircraft and review cabin capacity.</small></summary>
        <div className="routeEditorSectionBody">
         <label className="fieldLabel">Aircraft / tail
          <select className="input" disabled={r.status==='suspended'} value={r.tail} onChange={e=>setRoute(m.destination,{tail:e.target.value})}>
           {activeTails.filter(t=>routeRangeFeasible(state,t.reg,m.destination)).map(t=><option key={t.reg} value={t.reg}>{t.reg} · {AIRCRAFT.find(a=>a.id===t.type)?.name} · {Math.max(0,HARD_HOURS_DAY-tailDailyHours(state,t.reg,m.destination)).toFixed(1)} h/day free before this route</option>)}
          </select>
         </label>
         <div className="seatMapWrap"><SeatMap state={state} route={r}/></div>
        </div>
       </details>

       <details className="routeEditorSection">
        <summary><span>2</span><b>Fare & frequency</b><small>Balance capacity, demand and revenue.</small></summary>
        <div className="routeEditorSectionBody">
         <FrequencyControl state={state} route={r} destination={m.destination} disabled={r.status==='suspended'} onChange={v=>setRoute(m.destination,{frequency:v})}/>
         <FareControl label="Economy Fare (Y)" value={r.economyFare} min={priceMin} max={priceMax} disabled={r.status==='suspended'} onChange={v=>setRoute(m.destination,{economyFare:v})}/>
         {state.businessModel==='FSC'&&<FareControl label="Business Fare (C)" value={r.businessFare||Math.round(m.refFare*3)} min={bMin} max={bMax} disabled={r.status==='suspended'} onChange={v=>setRoute(m.destination,{businessFare:v})}/>}
        </div>
       </details>

       <details className="routeEditorSection">
        <summary><span>3</span><b>{state.businessModel==='FSC'?'Cabin & service':'Product strategy'}</b><small>{state.businessModel==='FSC'?'Set cabin mix and service level.':'Choose the ancillary-revenue approach.'}</small></summary>
        <div className="routeEditorSectionBody">
        {state.businessModel==='FSC'?<>
         <label className="fieldLabel">Cabin allocation<select className="input" disabled={r.status==='suspended'} value={r.cabinMode} onChange={e=>setRoute(m.destination,{cabinMode:e.target.value as any})}><option value="economy">Economy-heavy</option><option value="balanced">Balanced (default)</option><option value="premium">Premium-heavy</option><option value="custom">Custom</option></select></label>
         <div className="serviceBlock"><label className="fieldLabel">FSC Service Level<select className="input" disabled={r.status==='suspended'} value={r.serviceLevel} onChange={e=>setRoute(m.destination,{serviceLevel:e.target.value as any})}><option>Basic</option><option>Standard</option><option>Premium</option></select></label>
         <div className="helpbox serviceHelp">{r.serviceLevel==='Basic'?<><b>Basic service</b><p>Lower passenger-service cost. Total demand is slightly lower and Business Class is less attractive.</p><p><b>Effect:</b> about −2.5% total demand, −7% Business Class demand, lower service cost.</p></>:r.serviceLevel==='Premium'?<><b>Premium service</b><p>Higher passenger-service cost, but the product is more attractive, especially to Business Class passengers.</p><p><b>Effect:</b> about +3.5% total demand, +8% Business Class demand, higher service cost.</p></>:<><b>Standard service</b><p>Balanced product and cost. No direct demand bonus or penalty.</p><p><b>Effect:</b> neutral demand and standard service cost.</p></>}</div></div>
         {r.cabinMode==='custom'&&cs&&<div className="customCabin"><div className="customCabinHead"><div><b>Custom Cabin Allocation</b><p>1 C seat uses the simplified cabin space of {BUSINESS_SEAT_SPACE_EQUIV} Y seats.</p></div><span>{cs.c}C + {cs.y}Y seats</span></div><div className="grid"><label>Business Class seats (C)<input className="input" type="number" min={0} value={cs.c} onChange={e=>setRoute(m.destination,{customC:Number(e.target.value)})}/></label><label>Economy Class seats (Y)<input className="input" type="number" min={0} value={cs.y} readOnly/></label></div></div>}
        </>:<div className="ancillaryBlock"><label className="fieldLabel">Ancillary strategy<select className="input" disabled={r.status==='suspended'} value={r.ancillary} onChange={e=>setRoute(m.destination,{ancillary:e.target.value as any})}><option>Low</option><option>Medium</option><option>High</option></select></label>
         <div className="helpbox ancillaryHelp">{r.ancillary==='Low'?<><b>Low ancillary strategy</b><p>Fewer optional charges and a simpler total price. Expected ancillary revenue is about €11 per passenger, but demand receives a small positive effect.</p><p><b>Trade-off:</b> easier customer proposition, lower ancillary revenue.</p></>:r.ancillary==='High'?<><b>High ancillary strategy</b><p>More paid extras and stronger monetisation. Expected ancillary revenue is about €31 per passenger, but demand is slightly reduced because the perceived trip price is higher.</p><p><b>Trade-off:</b> higher revenue per passenger, greater demand/customer-value risk.</p></>:<><b>Medium ancillary strategy</b><p>Balanced optional-service pricing. Expected ancillary revenue is about €20 per passenger with no direct demand adjustment.</p><p><b>Trade-off:</b> balanced monetisation and customer acceptance.</p></>}</div></div>}
        </div>
       </details>
      </div>
      {(()=>{const e=estimateRouteDemand(state,r,m,event);const c=estimateRouteCommercials(state,r,m,event);return <>
       <div className="forecastSummary">
        <div><small>Expected passengers</small><strong>{num(c.passengers)}</strong><span>per quarter</span></div>
        <div><small>Expected Load Factor</small><strong>{pct(c.expectedLf)}</strong></div>
        <div><small>Estimated route revenue</small><strong>{money(c.totalRevenue)}</strong><span>Forecast only — not profit</span></div>
       </div>
       <details className="forecastDetails">
        <summary>Show detailed forecast</summary>
        <div className="demandPreview detailed">
         <div><small><ConceptTip id="yield" label="Estimated Yield"/></small><strong>{cent(c.yield)}</strong></div>
         <div><small>Fare effect on demand</small><strong>{e.fareDemandEffect>=1?'+':''}{((e.fareDemandEffect-1)*100).toFixed(1)}%</strong></div>
         <div><small>Frequency effect on total demand</small><strong>{((e.frequencyDemandEffect-1)*100)>=0?'+':''}{((e.frequencyDemandEffect-1)*100).toFixed(1)}%</strong></div>
         <div><small>{state.businessModel==='FSC'?'Transfer traffic benefit':'LCC market stimulation'}</small><strong>+{(e.modelBenefitPct||0).toFixed(1)}%</strong></div>
         {state.businessModel==='FSC'&&(()=>{const p=premiumForecast(state,r,m);return p?<><div><small>Business fare effect on C demand</small><strong>{p.businessFareEffectPct>=0?'+':''}{p.businessFareEffectPct.toFixed(1)}%</strong></div><div><small>Expected Business Class LF</small><strong>{pct(p.businessLf)}</strong></div><div><small>Business demand pressure</small><strong>{pct(p.businessDemandPressure)}</strong></div><div><small>Unserved Business demand</small><strong>{num(p.unservedBusinessDemand)}</strong></div><div><small>Service effect on total demand</small><strong>{p.serviceTotalEffectPct>=0?'+':''}{p.serviceTotalEffectPct.toFixed(1)}%</strong></div><div><small>Service effect on C demand</small><strong>{p.servicePremiumEffectPct>=0?'+':''}{p.servicePremiumEffectPct.toFixed(1)}%</strong></div></>:null})()}
        </div>
       </details>
      </>})()}
      <div className="routeActions"><span className={'statusPill '+r.status}>{r.status==='active'?'Active route':'Suspended'}</span><button className="btn alt" onClick={()=>suspend(m.destination)}>{r.status==='active'?'Suspend Route':'Reactivate Route'}</button></div>
      {state.results.some(q=>q.routeResults.some(x=>x.destination===m.destination))&&<details className="historyDetails"><summary>View route history</summary><div style={{overflowX:'auto'}}><table cellPadding="7"><thead><tr><th>Quarter</th><th>Aircraft</th><th>Freq</th><th>Y fare</th><th>C fare</th><th>LF</th><th>Operating result</th><th>BELF</th></tr></thead><tbody>{state.results.map(q=>{const h=q.routeResults.find(x=>x.destination===m.destination);if(!h)return null;const d=q.routeDecisions?.[m.destination];return <tr key={q.quarter}><td>Q{q.quarter}</td><td>{d?.tail||'—'}</td><td>{d?.frequency??'—'}</td><td>{d?money(d.economyFare):'—'}</td><td>{d?.businessFare?money(d.businessFare):'—'}</td><td>{pct(h.loadFactor)}</td><td>{money(h.operatingResult)}</td><td>{pct(h.belf)}</td></tr>})}</tbody></table></div></details>}
     </>}
    </article>
   })}
   </div>
   <SectionPager page={page} setPage={setPage}/>
  </section>}

  {state.setupComplete&&page==='operations'&&<section className="card stack">
   <div className="sectionHead"><div><span className="stepTag">OPERATIONS</span><h2>Operational Policy</h2></div></div>
   <p className="muted">These choices represent management-level trade-offs. Select an option to see what it means, why you might choose it, and what you give up in return.</p>
   <div className="operationsGrid">
    <div className="operationBlock"><label><b>Schedule Buffer</b><select className="input" value={state.operations.scheduleBuffer} onChange={e=>update({operations:{...state.operations,scheduleBuffer:e.target.value as any}})}><option>Lean</option><option>Balanced</option><option>High</option></select></label><OpsCard group="scheduleBuffer" value={state.operations.scheduleBuffer}/></div>
    <div className="operationBlock"><label><b>Crew Reserve</b><select className="input" value={state.operations.crewReserve} onChange={e=>update({operations:{...state.operations,crewReserve:e.target.value as any}})}><option>Lean</option><option>Standard</option><option>High</option></select></label><OpsCard group="crewReserve" value={state.operations.crewReserve}/></div>
    <div className="operationBlock"><label><b>Maintenance Approach</b><select className="input" value={state.operations.maintenance} onChange={e=>update({operations:{...state.operations,maintenance:e.target.value as any}})}><option>Cost-focused</option><option>Balanced</option><option>Reliability-focused</option></select></label><OpsCard group="maintenance" value={state.operations.maintenance}/></div>
   </div>
   <SectionPager page={page} setPage={setPage}/>
  </section>}

  {state.setupComplete&&page==='journal'&&<>
   <section className="card stack"><div className="sectionHead"><div><span className="stepTag">DECISION JOURNAL</span><h2>Management Reflection</h2></div></div><p className="muted">{mode==='assessment'?'Both entries are required before Assessment submission.':'Optional in Practice Mode.'}</p><label>What was the most important management decision you made this quarter?<textarea className="input" maxLength={300} rows={3} value={journal.mainDecision} onChange={e=>setJournal({...journal,mainDecision:e.target.value})}/></label><label>How did this quarter&apos;s market development influence your decisions?<textarea className="input" maxLength={300} rows={3} value={journal.reflection} onChange={e=>setJournal({...journal,reflection:e.target.value})}/></label></section>
   <SectionPager page={page} setPage={setPage}/>
   <section className="card submitCard"><div><h3>Ready to close Q{state.quarter}?</h3><p className="muted">Submitted Assessment quarters cannot be edited. Review routes, aircraft utilisation, fares, cabin allocation and Operations choices first.</p>{submitMsg&&<div className="warn">{submitMsg}</div>}</div><button className="btn bigBtn" onClick={submitQuarter}>Submit Q{state.quarter} & Calculate Results</button></section>
  </>}

  {state.results.length>0&&page==='overview'&&<History state={state}/>}
  {mode==='practice'&&state.setupComplete&&page==='overview'&&<section className="card practiceResetCard">
   <div><span className="stepTag">PRACTICE CONTROL</span><h3>Start over from Q1</h3><p className="muted">Practice can be repeated. This deletes only the current Practice session and does not affect your Assessment attempt.</p></div>
   <button className="dangerButton" type="button" onClick={deletePracticeAndRestart}>Delete Practice & Start Over</button>
  </section>}
  {toast&&<div className="appToast" role="status">{toast}</div>}
  {modal&&<AppModal modal={modal} onClose={()=>setModal(null)}/>}
 </main>
}

function History({state}:{state:GameState}){
 return <section className="card stack"><div className="sectionHead"><div><span className="stepTag">HISTORY</span><h2>Performance History</h2></div></div><div style={{overflowX:'auto'}}><table cellPadding="8"><thead><tr><th>Q</th><th>Profit</th><th>Cash</th><th>LF</th><th>RASK</th><th>CASK</th><th>OTP</th><th>Strategic Fit</th></tr></thead><tbody>{state.results.map(r=><tr key={r.quarter}><td>Q{r.quarter}</td><td>{money(r.operatingProfit)}</td><td>{money(r.cash)}</td><td>{pct(r.loadFactor)}</td><td>{cent(r.rask)}</td><td>{cent(r.cask)}</td><td>{pct(r.otp)}</td><td>{r.strategicFit.toFixed(0)}</td></tr>)}</tbody></table></div></section>
}

function QuarterReview({result,state,mode,onContinue,onReviewQuarter,onDeletePractice}:{result:QuarterResult;state:GameState;mode:GameMode;onContinue:()=>void;onReviewQuarter:(q:number)=>void;onDeletePractice:()=>void}){
 const final=result.quarter===8;
 return <main className="shell stack">
  <header className="gameHeader"><div><span className="eyebrow">{final?'FINAL BOARD REVIEW':'QUARTER REVIEW'}</span><h1>{final?'Two-Year Management Review':`Q${result.quarter} Results`}</h1><p className="muted">{result.eventName}</p></div>{!final&&<span className="quarterBadge">Q{result.quarter}/8 complete</span>}</header>
  {mode==='practice'&&state.results.length>0&&<div className="quarterHistoryNav">
   <button className="btn alt" disabled={!state.results.some(r=>r.quarter===result.quarter-1)} onClick={()=>onReviewQuarter(result.quarter-1)}>← Previous Quarter</button>
   <div><small>Practice result history</small><b>Q{result.quarter}</b></div>
   <button className="btn alt" disabled={!state.results.some(r=>r.quarter===result.quarter+1)} onClick={()=>onReviewQuarter(result.quarter+1)}>Next Quarter →</button>
  </div>}
  {result.emergencyFinancingUsed&&<div className="danger"><b>Liquidity Crisis:</b> €10 million emergency financing was injected. This protects continuity but damages financial performance.</div>}
  <section className="card stack"><h2>Quarter Performance</h2><div className="metrics"><div className="metric"><small>Revenue</small><strong>{money(result.revenue)}</strong></div><div className="metric"><small>Operating Cost</small><strong>{money(result.operatingCost)}</strong></div><div className="metric"><small>Operating Profit</small><strong>{money(result.operatingProfit)}</strong></div><div className="metric"><small>Cash</small><strong>{money(result.cash)}</strong><span className={`cashPill ${(result.cashStatus||"Healthy").toLowerCase()}`}>{result.cashStatus||"Healthy"}</span></div><div className="metric"><small>Load Factor</small><strong>{pct(result.loadFactor)}</strong></div><div className="metric"><small>Quarter Score</small><strong>{result.finalQuarterScore.toFixed(1)}</strong></div></div>{result.cashMessage&&<div className={`cashWarning ${(result.cashStatus||"Healthy").toLowerCase()}`}><b>Cash status: {result.cashStatus}</b><p>{result.cashMessage}</p></div>}
  {result.costBreakdown&&<div className="costBreakdown"><h3>Operating Cost Breakdown</h3><p className="muted">Costs respond to the aircraft you operate, sector length, airport environment, fuel conditions, fleet structure and your Operations choices.</p><div className="costGrid">
   <div><small>Fuel</small><b>{money(result.costBreakdown.fuel)}</b></div><div><small>Crew / wages</small><b>{money(result.costBreakdown.crew)}</b></div><div><small>Airport fees</small><b>{money(result.costBreakdown.airport)}</b></div><div><small>ATC / navigation</small><b>{money(result.costBreakdown.atc)}</b></div><div><small>Maintenance</small><b>{money(result.costBreakdown.maintenance)}</b></div><div><small>Passenger service</small><b>{money(result.costBreakdown.service)}</b></div><div><small>Aircraft lease</small><b>{money(result.costBreakdown.aircraftLease)}</b></div><div><small>Fleet complexity</small><b>{money(result.costBreakdown.fleetComplexity)}</b></div>
  </div></div>}</section>
  <section className="card stack"><h2>Learn from the KPIs</h2><p className="muted">Use the explanations below to diagnose the quarter before you change the airline for the next planning period.</p><div className="grid"><div className="card"><h3>RASK · {cent(result.rask)}</h3><KpiHelp id="rask"/></div><div className="card"><h3>CASK · {cent(result.cask)}</h3><KpiHelp id="cask"/></div><div className="card"><h3>Load Factor · {pct(result.loadFactor)}</h3><KpiHelp id="loadFactor"/></div><div className="card"><h3>OTP · {pct(result.otp)}</h3><KpiHelp id="otp"/></div></div><div className="notice"><b>How to read this quarter:</b> First compare RASK with CASK. Then compare each route&apos;s actual Load Factor with BELF. A route may make a positive direct contribution and still have a negative operating result after fixed fleet costs are allocated.</div></section>
  {mode==='practice'&&result.decisionFeedback&&<section className="card stack"><h2>Decision Feedback</h2><p className="muted">Practice Mode explains what helped and what hurt your result. Use this feedback to test a different decision in the next quarter.</p><div className="feedbackGrid"><div className="goodFeedback"><h3>What worked well</h3>{result.decisionFeedback.good.length?result.decisionFeedback.good.map((x,i)=><p key={i}>✓ {x}</p>):<p>No strong positive signal was identified this quarter.</p>}</div><div className="badFeedback"><h3>What hurt performance</h3>{result.decisionFeedback.bad.length?result.decisionFeedback.bad.map((x,i)=><p key={i}>⚠ {x}</p>):<p>No major negative signal was identified this quarter.</p>}</div></div></section>}
  <section className="card stack"><h2>Why did I get this Quarter Score?</h2><p className="muted">Your Quarter Score is a weighted management score. These same weights are used in Practice and Assessment.</p><div className="scoreBars">
   {[
    ['Financial Performance',result.financialScore,30],
    ['Strategic Fit',result.strategicFit,25],
    ['Commercial Decisions',result.commercialScore,15],
    ['Operations',result.operationsScore,15],
    ['Customer',result.customerScore,10],
    ['Resilience',result.resilienceScore,5]
   ].map(([name,value,weight]:any)=><div className="scoreBar" key={name}><div><b>{name}</b><span>{Number(value).toFixed(0)}/100 · {weight}% weight</span></div><div className="barTrack"><i style={{width:`${Math.max(0,Math.min(100,Number(value)))}%`}}></i></div><strong>{(Number(value)*weight/100).toFixed(1)} pts</strong></div>)}
   </div><div className="scoreFormula"><b>Quarter Score:</b> 30% Financial + 25% Strategic Fit + 15% Commercial + 15% Operations + 10% Customer + 5% Resilience = <strong>{result.finalQuarterScore.toFixed(1)}</strong></div></section>
  <section className="card stack"><h2>Management Scores</h2><div className="metrics"><div className="metric"><small>Financial</small><strong>{result.financialScore.toFixed(0)}</strong></div><div className="metric"><small>Strategic Fit</small><strong>{result.strategicFit.toFixed(0)}</strong></div><div className="metric"><small>Commercial</small><strong>{result.commercialScore.toFixed(0)}</strong></div><div className="metric"><small>Operations</small><strong>{result.operationsScore.toFixed(0)}</strong></div><div className="metric"><small>Customer</small><strong>{result.customerScore.toFixed(0)}</strong></div><div className="metric"><small>Resilience</small><strong>{result.resilienceScore.toFixed(0)}</strong></div></div></section>
  <section className="card stack"><h2>Route Results</h2>{result.routeResults.map(r=><div className="card stack" key={r.destination}><div className="top"><div><h3>{state.base} → {r.destination}</h3><p>Passengers {num(r.passengers)} · <ConceptTip id="loadFactor" label="LF"/> {pct(r.loadFactor)} · <ConceptTip id="belf" label="BELF"/> {pct(r.belf)}</p>{r.businessLoadFactor!==undefined&&<p>C Load Factor {pct(r.businessLoadFactor)} · Y Load Factor {pct(r.economyLoadFactor||0)}</p>}</div><div><b>{money(r.operatingResult)}</b><br/><span className="muted">Operating result</span></div></div><div className="metrics"><div className="metric"><small>Route contribution</small><strong>{money(r.contribution)}</strong></div><div className="metric"><small>Unserved demand</small><strong>{num(r.unservedDemand)}</strong></div><div className="metric"><small><ConceptTip id="rask" label="RASK"/></small><strong>{cent(r.rask)}</strong></div><div className="metric"><small><ConceptTip id="directCask" label="Direct CASK"/></small><strong>{cent(r.cask)}</strong></div><div className="metric"><small><ConceptTip id="totalCask" label="Total CASK"/></small><strong>{cent(r.totalCask??r.cask)}</strong></div><div className="metric"><small><ConceptTip id="yield" label="Yield"/></small><strong>{cent(r.yield||0)}</strong></div></div>
<div className="unitEconomicsChart">
       {(()=>{const values=[r.rask,r.cask,r.totalCask??r.cask];const max=Math.max(...values,.0001);return <>
        <div className="unitBarRow"><span>RASK</span><div className="unitBarTrack"><i className="raskBar" style={{width:`${Math.max(4,100*r.rask/max)}%`}}></i></div><b>{cent(r.rask)}</b></div>
        <div className="unitBarRow"><span>Direct CASK</span><div className="unitBarTrack"><i className="directCaskBar" style={{width:`${Math.max(4,100*r.cask/max)}%`}}></i></div><b>{cent(r.cask)}</b></div>
        <div className="unitBarRow"><span>Total CASK</span><div className="unitBarTrack"><i className="totalCaskBar" style={{width:`${Math.max(4,100*(r.totalCask??r.cask)/max)}%`}}></i></div><b>{cent(r.totalCask??r.cask)}</b></div>
       </>})()}
       <p className="unitEconomicsMessage">{r.rask>=(r.totalCask??r.cask)?'RASK is above Total CASK: this route covered both direct and allocated fixed costs.':r.rask>=r.cask?'RASK is above Direct CASK but below Total CASK: the route covered direct operating costs but not all allocated fixed costs.':'RASK is below Direct CASK: the route did not cover its direct operating costs.'}</p>
      </div>
      <div className="caskLearning">
       <div><b>Direct CASK</b><p>Includes costs directly caused by operating this route, such as fuel, crew, airport charges and Air Traffic Control (ATC) charges.</p></div>
       <div><b>Total CASK</b><p>Also includes the route's share of aircraft lease and other fixed airline fleet costs.</p></div>
       <div className="caskRule"><b>How to read the numbers</b><p><b>RASK &gt; Direct CASK</b> means the route contributes toward fixed costs. <b>RASK &gt; Total CASK</b> normally means the route is profitable after allocated fixed fleet costs.</p></div>
      </div>
      <div className="kpiHelpRow"><KpiHelp id="directCask"/><KpiHelp id="totalCask"/></div>
      {r.costBreakdown&&<details className="teachDetails"><summary>View route cost breakdown</summary><div className="costGrid routeCosts"><div><small>Fuel</small><b>{money(r.costBreakdown.fuel)}</b></div><div><small>Crew</small><b>{money(r.costBreakdown.crew)}</b></div><div><small>Airport</small><b>{money(r.costBreakdown.airport)}</b></div><div><small>ATC</small><b>{money(r.costBreakdown.atc)}</b></div><div><small>Maintenance</small><b>{money(r.costBreakdown.maintenance)}</b></div><div><small>Service</small><b>{money(r.costBreakdown.service)}</b></div><div><small>Allocated lease</small><b>{money(r.costBreakdown.allocatedLease)}</b></div></div></details>}<KpiHelp id="belf"/><KpiHelp id="contribution"/><KpiHelp id="unserved"/></div>)}</section>
  {final?<FinalReview state={state}/>:<section className="card nextPlanning"><div><h2>{result.quarter<state.quarter?'Return to Current Planning':`Plan Q${result.quarter+1}`}</h2><p>{result.quarter<state.quarter?`You are reviewing a completed ${mode==='assessment'?'Assessment':'Practice'} quarter. Return to the current planning quarter when you are ready.`:'Use these results to revise routes, specific TC-XXX aircraft assignments, weekly frequency, fares, FSC cabin allocation, fleet size and Operations choices.'}</p></div><button className="btn bigBtn" onClick={onContinue}>{result.quarter<state.quarter?`Return to Q${state.quarter} Planning →`:`Begin Q${result.quarter+1} Planning & Adjustments →`}</button></section>}
 {mode==='practice'&&<section className="card practiceResetCard">
 <div>
  <span className="stepTag">PRACTICE CONTROL</span>
  <h3>Start over from Q1</h3>
  <p className="muted">Want to try a completely different strategy? Delete this Practice session and start again from Q1. Your Assessment attempt will not be affected.</p>
 </div>
 <button className="dangerButton" type="button" onClick={onDeletePractice}>Delete Practice & Start Over</button>
</section>}
</main>
}

function FinalReview({state}:{state:GameState}){
 return <section className="card stack"><h2>Two-Year Management Review</h2><div className="metric finalScore"><small>Final Score</small><strong>{state.finalScore?.toFixed(1)??'—'} / 100</strong></div><h3>Your Decision Journal</h3>{state.journals.map(j=>{const r=state.results.find(x=>x.quarter===j.quarter);return <div className="card" key={j.quarter}><b>Q{j.quarter}</b><p><b>Your main decision:</b> {j.mainDecision}</p><p><b>Your reflection:</b> {j.reflection}</p>{r&&<p className="muted">Actual outcome: Profit {money(r.operatingProfit)} · LF {pct(r.loadFactor)} · RASK {cent(r.rask)} vs CASK {cent(r.cask)} · Strategic Fit {r.strategicFit.toFixed(0)}/100</p>}</div>})}</section>
}
