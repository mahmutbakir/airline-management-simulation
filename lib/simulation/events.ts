export type QuarterEvent={name:string;brief:string;fuel:number;business:number;leisure:number;priceSensitivity:number;otp:number;cancel:number};
export const EVENTS:Record<number,QuarterEvent>={
 1:{name:'Normal Market',brief:'Your airline begins operations in a stable market. Winter seasonality remains important in tourism-heavy markets.',fuel:1,business:1,leisure:1,priceSensitivity:0,otp:0,cancel:0},
 2:{name:'Fuel Price Shock',brief:'Jet fuel prices rise sharply. Cost control and pricing decisions become more important.',fuel:1.27,business:1,leisure:1,priceSensitivity:0,otp:0,cancel:0},
 3:{name:'Tourism Boom',brief:'Inbound summer tourism demand is stronger than expected, especially for coastal international markets.',fuel:1.05,business:1.02,leisure:1.12,priceSensitivity:0,otp:0,cancel:0},
 4:{name:'European ATC Strike',brief:'European ATC disruption raises delay and cancellation exposure on international European routes.',fuel:1.03,business:1,leisure:1,priceSensitivity:0,otp:-8,cancel:2.5},
 5:{name:'Economic Slowdown',brief:'Business demand weakens and leisure passengers become more price-sensitive.',fuel:.96,business:.85,leisure:.92,priceSensitivity:1,otp:0,cancel:0},
 6:{name:'Competitor Capacity Reduction',brief:'A competitor reduces capacity on one of your active international markets, creating a selective growth opportunity.',fuel:.98,business:1.03,leisure:1.04,priceSensitivity:0,otp:0,cancel:0},
 7:{name:'Technical Aircraft Unavailability',brief:'One heavily used aircraft is temporarily unavailable. Your schedule resilience is tested.',fuel:1,business:1,leisure:1,priceSensitivity:0,otp:-4,cancel:2},
 8:{name:'Competitive Fare Pressure',brief:'Competitors apply aggressive pricing pressure on important routes.',fuel:1,business:.98,leisure:1.02,priceSensitivity:1,otp:0,cancel:0}
};
