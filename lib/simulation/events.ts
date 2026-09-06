import type {GameState} from './types';

export type QuarterEvent={id:string;name:string;brief:string;fuel:number;business:number;leisure:number;priceSensitivity:number;otp:number;cancel:number};

export const EVENT_LIBRARY:Record<string,QuarterEvent>={
 normal:{id:'normal',name:'Normal Market',brief:'The market is stable. Seasonality is the main demand change.',fuel:1,business:1,leisure:1,priceSensitivity:0,otp:0,cancel:0},
 fuel:{id:'fuel',name:'Fuel Price Shock',brief:'Jet fuel prices rise sharply. Fuel cost becomes more important.',fuel:1.27,business:1,leisure:1,priceSensitivity:0,otp:0,cancel:0},
 tourism:{id:'tourism',name:'Tourism Boom',brief:'Tourism demand is stronger than expected, especially on leisure routes.',fuel:1.05,business:1.02,leisure:1.12,priceSensitivity:0,otp:0,cancel:0},
 atc:{id:'atc',name:'European ATC Strike',brief:'Air Traffic Control (ATC) disruption increases delays and cancellations on European routes.',fuel:1.03,business:1,leisure:1,priceSensitivity:0,otp:-8,cancel:2.5},
 slowdown:{id:'slowdown',name:'Economic Slowdown',brief:'Business demand is weaker. Leisure passengers also become more price-sensitive.',fuel:.96,business:.85,leisure:.92,priceSensitivity:1,otp:0,cancel:0},
 competitor:{id:'competitor',name:'Competitor Capacity Reduction',brief:'A competitor reduces capacity. Some international markets may offer more room to grow.',fuel:.98,business:1.03,leisure:1.04,priceSensitivity:0,otp:0,cancel:0},
 technical:{id:'technical',name:'Technical Aircraft Unavailability',brief:'One heavily used aircraft is temporarily unavailable. Your schedule resilience is tested.',fuel:1,business:1,leisure:1,priceSensitivity:0,otp:-4,cancel:2},
 pricewar:{id:'pricewar',name:'Competitive Fare Pressure',brief:'Competitors reduce fares on important routes. Price-sensitive demand becomes harder to protect.',fuel:1,business:.98,leisure:1.02,priceSensitivity:1,otp:0,cancel:0}
};

export const ASSESSMENT_EVENT_ORDER=['normal','fuel','tourism','atc','slowdown','competitor','technical','pricewar'];

export function createPracticeEventOrder(){
 const shockPool=['fuel','tourism','atc','slowdown','competitor','technical','pricewar'];
 for(let i=shockPool.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1));
   [shockPool[i],shockPool[j]]=[shockPool[j],shockPool[i]];
 }
 const shockCount=3+Math.floor(Math.random()*4); // 3, 4, 5 or 6 shock quarters
 const chosen=shockPool.slice(0,shockCount);

 // Q1 is always normal. Across Q2-Q8, choose random quarters for the selected shocks.
 const slots=[1,2,3,4,5,6,7];
 for(let i=slots.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1));
   [slots[i],slots[j]]=[slots[j],slots[i]];
 }
 const order=['normal','normal','normal','normal','normal','normal','normal','normal'];
 chosen.forEach((shock,i)=>{ order[slots[i]+1]=shock; });
 return order;
}

export function eventForState(state:GameState){
 const key=state.eventOrder?.[Math.max(0,state.quarter-1)] ?? ASSESSMENT_EVENT_ORDER[Math.max(0,state.quarter-1)] ?? 'normal';
 return EVENT_LIBRARY[key] ?? EVENT_LIBRARY.normal;
}

// Backward-compatible fixed Assessment map.
export const EVENTS:Record<number,QuarterEvent>=Object.fromEntries(
 ASSESSMENT_EVENT_ORDER.map((id,i)=>[i+1,EVENT_LIBRARY[id]])
) as Record<number,QuarterEvent>;
