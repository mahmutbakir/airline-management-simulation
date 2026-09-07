import type {BaseCode} from './types';

export const BASES:{code:BaseCode;name:string;market:number;international:number;business:number;competition:number;pros:string[];cons:string[];economics:{airportCostIndex:number;lccFit:number;fscConnectivityFit:number;lccStrategicBonus:number;fscStrategicBonus:number}}[]=[
 {code:'IST',name:'Istanbul Airport',market:5,international:5,business:5,competition:5,pros:['Very large market','Strong connecting-passenger potential'],cons:['Very high airport costs','Very strong competition'],economics:{airportCostIndex:1.28,lccFit:.91,fscConnectivityFit:1.08,lccStrategicBonus:-10,fscStrategicBonus:8}},
 {code:'SAW',name:'Istanbul Sabiha Gökçen',market:5,international:4,business:3,competition:5,pros:['Large Istanbul market','Strong fit with price-sensitive demand'],cons:['Intense LCC competition','Capacity pressure'],economics:{airportCostIndex:.95,lccFit:1.08,fscConnectivityFit:.96,lccStrategicBonus:12,fscStrategicBonus:-2}},
 {code:'ESB',name:'Ankara Esenboğa',market:3,international:3,business:4,competition:2,pros:['Relatively low competition','Stable business demand'],cons:['Smaller total market','More limited international leisure demand'],economics:{airportCostIndex:.84,lccFit:.99,fscConnectivityFit:1.03,lccStrategicBonus:1,fscStrategicBonus:5}},
 {code:'ADB',name:'Izmir Adnan Menderes',market:4,international:4,business:3,competition:3,pros:['Balanced domestic/international market','Strong tourism potential'],cons:['Meaningful seasonality','Moderate business demand'],economics:{airportCostIndex:.96,lccFit:1.01,fscConnectivityFit:1.00,lccStrategicBonus:3,fscStrategicBonus:2}},
 {code:'AYT',name:'Antalya',market:5,international:5,business:1,competition:4,pros:['Very strong tourism demand','High international potential'],cons:['Very high seasonality','Weak business segment'],economics:{airportCostIndex:1.06,lccFit:1.07,fscConnectivityFit:.94,lccStrategicBonus:9,fscStrategicBonus:-4}}
];

export function baseAirportCostStars(index:number){
 if(index>=1.20)return 5;
 if(index>=1.03)return 4;
 if(index>=.93)return 3;
 if(index>=.86)return 2;
 return 1;
}


export const AIRCRAFT=[
 {id:'A220300',name:'Airbus A220-300',cabin:{lccY:145,fscC:12,fscY:120},range:'~6,300 km',rangeKm:6300,lease:270000,fuelIndex:1.98,cruiseClass:'narrowbody',category:'narrowbody',role:'Thin and medium routes',interior:'Modern five-abreast cabin. Good comfort with lower capacity than an A320.',best:['Thin-to-medium international routes','Business-oriented smaller markets'],adv:['Efficient','Flexible capacity','Lower capacity risk'],con:['Less scale on very busy routes']},
 {id:'A320N',name:'Airbus A320neo',cabin:{lccY:186,fscC:12,fscY:150},range:'~6,300 km',rangeKm:6300,lease:330000,fuelIndex:2.28,cruiseClass:'narrowbody',category:'narrowbody',role:'Core narrowbody',interior:'Standard single-aisle cabin for short- and medium-haul flying.',best:['Domestic trunk routes','Medium/high-demand European routes'],adv:['Versatile','Efficient','Strong Airbus family commonality'],con:['Can be too large for thin routes']},
 {id:'B738',name:'Boeing 737-800',cabin:{lccY:189,fscC:12,fscY:153},range:'~5,765 km',rangeKm:5765,lease:245000,fuelIndex:2.65,cruiseClass:'narrowbody',category:'narrowbody',role:'Low-cost workhorse',interior:'Six-abreast single-aisle cabin. Older but widely used and relatively cheap to lease.',best:['LCC domestic networks','European leisure and Visiting Friends and Relatives (VFR) markets'],adv:['Lower lease cost','Large global operating base','Good capacity for LCC use'],con:['Higher fuel burn than newer narrowbodies','Shorter range than the MAX 8']},
 {id:'B38M',name:'Boeing 737 MAX 8',cabin:{lccY:189,fscC:12,fscY:153},range:'~6,500 km',rangeKm:6500,lease:330000,fuelIndex:2.32,cruiseClass:'narrowbody',category:'narrowbody',role:'Modern core narrowbody',interior:'Six-abreast single-aisle cabin with a similar market role to the A320neo.',best:['Domestic trunk routes','Medium/high-demand international routes'],adv:['Efficient','Good range','High capacity'],con:['A mixed Boeing/Airbus fleet increases complexity']},
 {id:'A321N',name:'Airbus A321neo',cabin:{lccY:220,fscC:16,fscY:180},range:'~6,500 km',rangeKm:6500,lease:410000,fuelIndex:2.62,cruiseClass:'narrowbody',category:'narrowbody',role:'Dense narrowbody routes',interior:'Longer single-aisle cabin with much more seat capacity.',best:['Very dense domestic routes','High-volume European markets','Longer regional routes'],adv:['Low unit cost when well filled','High revenue capacity'],con:['High overcapacity risk on weak routes']},
 {id:'A333',name:'Airbus A330-300',cabin:{lccY:360,fscC:30,fscY:270},range:'~11,750 km',rangeKm:11750,lease:500000,fuelIndex:5.65,cruiseClass:'widebody',category:'widebody',role:'Value long-haul widebody',interior:'Twin-aisle cabin with high capacity. A proven aircraft for regional widebody and long-haul flying.',best:['High-demand medium/long-haul routes','Long-haul markets where lease cost matters'],adv:['Large capacity','Lower lease cost than newer widebodies','Good cargo potential'],con:['Higher fuel burn than newer widebodies','Too large for thin markets']},
 {id:'B789',name:'Boeing 787-9 Dreamliner',cabin:{lccY:350,fscC:30,fscY:270},range:'~15,370 km',rangeKm:15370,lease:720000,fuelIndex:4.95,cruiseClass:'widebody',category:'widebody',role:'Efficient long-haul widebody',interior:'Modern twin-aisle cabin with large windows and strong long-haul efficiency.',best:['JFK, NRT and BKK-type long-haul markets','Long routes with medium-to-high demand'],adv:['Very long range','Strong fuel efficiency for a widebody','Good long-haul flexibility'],con:['High lease cost','Requires strong long-haul revenue']},
 {id:'A359',name:'Airbus A350-900',cabin:{lccY:360,fscC:30,fscY:300},range:'~15,750 km',rangeKm:15750,lease:760000,fuelIndex:5.05,cruiseClass:'widebody',category:'widebody',role:'Modern long-haul flagship',interior:'Modern twin-aisle Airspace cabin with high comfort and efficient long-range performance.',best:['High-value long-haul routes','JFK, NRT and BKK-type markets'],adv:['Excellent range','Strong fuel efficiency','High passenger comfort'],con:['High lease cost','Large capacity needs strong demand']},
 {id:'B77W',name:'Boeing 777-300ER',cabin:{lccY:396,fscC:36,fscY:324},range:'~13,890 km',rangeKm:13890,lease:680000,fuelIndex:6.65,cruiseClass:'widebody',category:'widebody',role:'High-capacity long-haul aircraft',interior:'Large twin-aisle cabin with very high passenger and cargo capacity.',best:['Very high-demand long-haul routes','Large hub-to-hub markets'],adv:['Very high revenue capacity','Strong cargo capability','Useful on dense long-haul routes'],con:['High fuel and airport costs','Very high overcapacity risk on weak routes']}
] as const;

export const BUSINESS_SEAT_SPACE_EQUIV=2;

export function cabinSeatsFor(type:string,model:'LCC'|'FSC',mode:string='balanced',customC?:number){
 const a=AIRCRAFT.find(x=>x.id===type)||AIRCRAFT.find(x=>x.id==='A320N')!;
 if(model==='LCC')return {c:0,y:a.cabin.lccY,total:a.cabin.lccY,space:a.cabin.lccY};
 let c:number=a.cabin.fscC,y:number=a.cabin.fscY;
 const space=a.cabin.fscY+BUSINESS_SEAT_SPACE_EQUIV*a.cabin.fscC;
 if(mode==='economy'){c=Math.max(4,c-4);y=Math.min(space-BUSINESS_SEAT_SPACE_EQUIV*c,y+8)}
 if(mode==='premium'){c=Math.min(Math.floor(space/BUSINESS_SEAT_SPACE_EQUIV),c+4);y=Math.max(0,space-BUSINESS_SEAT_SPACE_EQUIV*c)}
 if(mode==='custom'){
  c=Math.max(0,Math.min(Math.floor(space/BUSINESS_SEAT_SPACE_EQUIV),Math.round(customC||0)));
  y=Math.max(0,space-BUSINESS_SEAT_SPACE_EQUIV*c);
 }
 return {c,y,total:c+y,space};
}

export function formatLccCabin(a:(typeof AIRCRAFT)[number]){
 return `${a.cabin.lccY} Economy seats`;
}
export function formatFscCabin(a:(typeof AIRCRAFT)[number]){
 return `${a.cabin.fscC}C + ${a.cabin.fscY}Y seats`;
}
export function fuelEfficiencyPerSeatStars(a:(typeof AIRCRAFT)[number]){
 const index=a.fuelIndex/a.cabin.lccY;
 if(index<=.0125)return 5;
 if(index<=.0142)return 4;
 if(index<=.0158)return 3;
 if(index<=.0170)return 2;
 return 1;
}


export type Market={destination:string;name:string;domestic:boolean;distance:number;demand:'Medium'|'High'|'Very High';refFare:number;business:number;competition:number;seasonality:number;lf:[number,number]};
export const MARKETS:Record<BaseCode,Market[]>={
 IST:[
  {destination:'ADB',name:'Izmir',domestic:true,distance:330,demand:'Very High',refFare:65,business:35,competition:5,seasonality:2,lf:[78,90]},
  {destination:'AYT',name:'Antalya',domestic:true,distance:480,demand:'Very High',refFare:70,business:20,competition:5,seasonality:4,lf:[73,88]},
  {destination:'ESB',name:'Ankara',domestic:true,distance:380,demand:'Very High',refFare:70,business:50,competition:5,seasonality:1,lf:[80,92]},
  {destination:'TZX',name:'Trabzon',domestic:true,distance:900,demand:'High',refFare:80,business:25,competition:4,seasonality:3,lf:[75,89]},
  {destination:'GZT',name:'Gaziantep',domestic:true,distance:850,demand:'High',refFare:80,business:30,competition:4,seasonality:2,lf:[76,89]},
  {destination:'DLM',name:'Dalaman',domestic:true,distance:470,demand:'High',refFare:75,business:10,competition:4,seasonality:5,lf:[75,90]},
  {destination:'BJV',name:'Milas-Bodrum',domestic:true,distance:460,demand:'High',refFare:75,business:10,competition:4,seasonality:5,lf:[74,89]},
  {destination:'COV',name:'Çukurova',domestic:true,distance:740,demand:'High',refFare:80,business:25,competition:4,seasonality:2,lf:[76,89]},
  {destination:'DIY',name:'Diyarbakır',domestic:true,distance:1020,demand:'High',refFare:80,business:20,competition:4,seasonality:2,lf:[75,89]},
  {destination:'ASR',name:'Kayseri',domestic:true,distance:640,demand:'High',refFare:75,business:25,competition:4,seasonality:2,lf:[76,89]},
  {destination:'SZF',name:'Samsun Çarşamba',domestic:true,distance:620,demand:'High',refFare:75,business:20,competition:4,seasonality:2,lf:[75,88]},
  {destination:'FRA',name:'Frankfurt',domestic:false,distance:1860,demand:'Very High',refFare:155,business:45,competition:5,seasonality:1,lf:[77,89]},
  {destination:'LHR',name:'London Heathrow',domestic:false,distance:2500,demand:'Very High',refFare:180,business:55,competition:5,seasonality:1,lf:[76,88]},
  {destination:'CDG',name:'Paris Charles de Gaulle',domestic:false,distance:2250,demand:'Very High',refFare:165,business:40,competition:5,seasonality:2,lf:[76,89]},
  {destination:'AMS',name:'Amsterdam',domestic:false,distance:2200,demand:'High',refFare:160,business:40,competition:4,seasonality:2,lf:[74,87]},
  {destination:'BER',name:'Berlin',domestic:false,distance:1740,demand:'High',refFare:145,business:25,competition:4,seasonality:3,lf:[73,88]},
  {destination:'FCO',name:'Rome Fiumicino',domestic:false,distance:1380,demand:'High',refFare:135,business:25,competition:4,seasonality:3,lf:[74,89]},
  {destination:'DXB',name:'Dubai',domestic:false,distance:3000,demand:'Very High',refFare:180,business:40,competition:5,seasonality:2,lf:[77,90]},
  {destination:'JFK',name:'New York John F. Kennedy',domestic:false,distance:8060,demand:'Very High',refFare:480,business:50,competition:5,seasonality:2,lf:[72,86]},
  {destination:'NRT',name:'Tokyo Narita',domestic:false,distance:8950,demand:'High',refFare:520,business:45,competition:4,seasonality:2,lf:[70,84]},
  {destination:'BKK',name:'Bangkok Suvarnabhumi',domestic:false,distance:7490,demand:'High',refFare:420,business:25,competition:4,seasonality:3,lf:[73,87]},
  {destination:'VKO',name:'Moscow Vnukovo',domestic:false,distance:1750,demand:'High',refFare:145,business:20,competition:4,seasonality:3,lf:[75,89]},
  {destination:'AUH',name:'Abu Dhabi',domestic:false,distance:3000,demand:'High',refFare:170,business:35,competition:4,seasonality:2,lf:[75,89]}
 ],
 SAW:[
  {destination:'AYT',name:'Antalya',domestic:true,distance:460,demand:'Very High',refFare:55,business:15,competition:5,seasonality:4,lf:[82,94]},
  {destination:'ADB',name:'Izmir',domestic:true,distance:330,demand:'Very High',refFare:55,business:20,competition:5,seasonality:2,lf:[83,94]},
  {destination:'TZX',name:'Trabzon',domestic:true,distance:900,demand:'High',refFare:70,business:15,competition:4,seasonality:3,lf:[76,90]},
  {destination:'GZT',name:'Gaziantep',domestic:true,distance:850,demand:'High',refFare:70,business:20,competition:4,seasonality:2,lf:[77,90]},
  {destination:'DIY',name:'Diyarbakır',domestic:true,distance:1020,demand:'High',refFare:70,business:15,competition:4,seasonality:2,lf:[76,89]},
  {destination:'DLM',name:'Dalaman',domestic:true,distance:440,demand:'High',refFare:60,business:5,competition:4,seasonality:5,lf:[79,92]},
  {destination:'BJV',name:'Milas-Bodrum',domestic:true,distance:430,demand:'High',refFare:60,business:5,competition:4,seasonality:5,lf:[78,92]},
  {destination:'COV',name:'Çukurova',domestic:true,distance:690,demand:'High',refFare:70,business:15,competition:4,seasonality:2,lf:[77,90]},
  {destination:'SZF',name:'Samsun Çarşamba',domestic:true,distance:570,demand:'High',refFare:65,business:10,competition:4,seasonality:2,lf:[77,90]},
  {destination:'FRA',name:'Frankfurt',domestic:false,distance:1900,demand:'Very High',refFare:125,business:25,competition:5,seasonality:2,lf:[80,92]},
  {destination:'DUS',name:'Düsseldorf',domestic:false,distance:2050,demand:'Very High',refFare:125,business:15,competition:4,seasonality:3,lf:[81,93]},
  {destination:'BER',name:'Berlin',domestic:false,distance:1770,demand:'High',refFare:115,business:15,competition:5,seasonality:3,lf:[78,91]},
  {destination:'AMS',name:'Amsterdam',domestic:false,distance:2250,demand:'High',refFare:130,business:25,competition:4,seasonality:2,lf:[77,90]},
  {destination:'VIE',name:'Vienna',domestic:false,distance:1300,demand:'High',refFare:105,business:25,competition:4,seasonality:2,lf:[78,90]},
  {destination:'ATH',name:'Athens',domestic:false,distance:560,demand:'Medium',refFare:85,business:15,competition:3,seasonality:3,lf:[72,87]},
  {destination:'TBS',name:'Tbilisi',domestic:false,distance:1330,demand:'High',refFare:110,business:20,competition:4,seasonality:2,lf:[76,89]},
  {destination:'VKO',name:'Moscow Vnukovo',domestic:false,distance:1780,demand:'High',refFare:120,business:10,competition:4,seasonality:4,lf:[77,91]},
  {destination:'AUH',name:'Abu Dhabi',domestic:false,distance:3020,demand:'High',refFare:150,business:20,competition:4,seasonality:2,lf:[75,88]},
  {destination:'BKK',name:'Bangkok Suvarnabhumi',domestic:false,distance:7520,demand:'Medium',refFare:385,business:15,competition:3,seasonality:3,lf:[66,80]},
  {destination:'JFK',name:'New York John F. Kennedy',domestic:false,distance:8090,demand:'Medium',refFare:440,business:25,competition:4,seasonality:2,lf:[64,78]}
 ],
 ESB:[
  {destination:'AYT',name:'Antalya',domestic:true,distance:410,demand:'High',refFare:65,business:20,competition:4,seasonality:4,lf:[72,87]},
  {destination:'ADB',name:'Izmir',domestic:true,distance:520,demand:'High',refFare:70,business:35,competition:3,seasonality:1,lf:[76,89]},
  {destination:'TZX',name:'Trabzon',domestic:true,distance:590,demand:'High',refFare:70,business:25,competition:3,seasonality:3,lf:[74,88]},
  {destination:'GZT',name:'Gaziantep',domestic:true,distance:520,demand:'Medium',refFare:70,business:35,competition:2,seasonality:1,lf:[72,86]},
  {destination:'DIY',name:'Diyarbakır',domestic:true,distance:670,demand:'Medium',refFare:70,business:25,competition:3,seasonality:2,lf:[71,85]},
  {destination:'DLM',name:'Dalaman',domestic:true,distance:500,demand:'Medium',refFare:70,business:10,competition:3,seasonality:5,lf:[71,86]},
  {destination:'BJV',name:'Milas-Bodrum',domestic:true,distance:570,demand:'Medium',refFare:70,business:10,competition:3,seasonality:5,lf:[70,85]},
  {destination:'COV',name:'Çukurova',domestic:true,distance:390,demand:'High',refFare:65,business:30,competition:3,seasonality:1,lf:[75,88]},
  {destination:'SZF',name:'Samsun Çarşamba',domestic:true,distance:330,demand:'Medium',refFare:65,business:25,competition:2,seasonality:2,lf:[72,86]},
  {destination:'FRA',name:'Frankfurt',domestic:false,distance:2200,demand:'High',refFare:145,business:35,competition:3,seasonality:2,lf:[75,88]},
  {destination:'DUS',name:'Düsseldorf',domestic:false,distance:2350,demand:'High',refFare:140,business:25,competition:3,seasonality:3,lf:[74,88]},
  {destination:'BER',name:'Berlin',domestic:false,distance:2050,demand:'High',refFare:130,business:25,competition:3,seasonality:2,lf:[73,87]},
  {destination:'AMS',name:'Amsterdam',domestic:false,distance:2450,demand:'Medium',refFare:145,business:35,competition:2,seasonality:1,lf:[70,84]},
  {destination:'BRU',name:'Brussels',domestic:false,distance:2500,demand:'Medium',refFare:150,business:40,competition:2,seasonality:1,lf:[70,84]},
  {destination:'BAK',name:'Baku',domestic:false,distance:1450,demand:'Medium',refFare:125,business:35,competition:3,seasonality:1,lf:[72,86]},
  {destination:'VIE',name:'Vienna',domestic:false,distance:1600,demand:'Medium',refFare:125,business:35,competition:2,seasonality:1,lf:[72,85]},
  {destination:'VKO',name:'Moscow Vnukovo',domestic:false,distance:1850,demand:'Medium',refFare:135,business:20,competition:3,seasonality:3,lf:[70,84]},
  {destination:'AUH',name:'Abu Dhabi',domestic:false,distance:2600,demand:'Medium',refFare:155,business:35,competition:3,seasonality:1,lf:[70,84]},
  {destination:'BKK',name:'Bangkok Suvarnabhumi',domestic:false,distance:7100,demand:'Medium',refFare:405,business:20,competition:3,seasonality:3,lf:[66,80]}
 ],
 ADB:[
  {destination:'IST',name:'Istanbul',domestic:true,distance:330,demand:'Very High',refFare:65,business:35,competition:5,seasonality:2,lf:[79,91]},
  {destination:'SAW',name:'Istanbul Sabiha Gökçen',domestic:true,distance:330,demand:'Very High',refFare:55,business:20,competition:5,seasonality:2,lf:[80,92]},
  {destination:'ESB',name:'Ankara',domestic:true,distance:520,demand:'High',refFare:70,business:35,competition:3,seasonality:1,lf:[76,89]},
  {destination:'AYT',name:'Antalya',domestic:true,distance:360,demand:'Medium',refFare:60,business:10,competition:3,seasonality:4,lf:[70,87]},
  {destination:'TZX',name:'Trabzon',domestic:true,distance:1100,demand:'Medium',refFare:80,business:15,competition:3,seasonality:3,lf:[71,86]},
  {destination:'COV',name:'Çukurova',domestic:true,distance:730,demand:'Medium',refFare:75,business:20,competition:3,seasonality:2,lf:[71,86]},
  {destination:'DIY',name:'Diyarbakır',domestic:true,distance:1080,demand:'Medium',refFare:80,business:15,competition:3,seasonality:2,lf:[70,85]},
  {destination:'ASR',name:'Kayseri',domestic:true,distance:750,demand:'Medium',refFare:75,business:20,competition:2,seasonality:2,lf:[71,85]},
  {destination:'SZF',name:'Samsun Çarşamba',domestic:true,distance:1000,demand:'Medium',refFare:80,business:15,competition:2,seasonality:3,lf:[70,85]},
  {destination:'DUS',name:'Düsseldorf',domestic:false,distance:2120,demand:'Very High',refFare:135,business:15,competition:4,seasonality:4,lf:[78,92]},
  {destination:'FRA',name:'Frankfurt',domestic:false,distance:1960,demand:'High',refFare:140,business:25,competition:4,seasonality:3,lf:[76,89]},
  {destination:'BER',name:'Berlin',domestic:false,distance:1900,demand:'High',refFare:125,business:15,competition:3,seasonality:4,lf:[75,90]},
  {destination:'AMS',name:'Amsterdam',domestic:false,distance:2300,demand:'High',refFare:140,business:25,competition:3,seasonality:3,lf:[74,88]},
  {destination:'VIE',name:'Vienna',domestic:false,distance:1400,demand:'Medium',refFare:110,business:25,competition:3,seasonality:2,lf:[72,86]},
  {destination:'ATH',name:'Athens',domestic:false,distance:300,demand:'Medium',refFare:85,business:15,competition:2,seasonality:3,lf:[72,87]},
  {destination:'BEG',name:'Belgrade',domestic:false,distance:1250,demand:'Medium',refFare:105,business:15,competition:2,seasonality:2,lf:[71,85]},
  {destination:'VKO',name:'Moscow Vnukovo',domestic:false,distance:2050,demand:'High',refFare:125,business:10,competition:3,seasonality:4,lf:[75,90]},
  {destination:'AUH',name:'Abu Dhabi',domestic:false,distance:2950,demand:'Medium',refFare:155,business:20,competition:3,seasonality:2,lf:[70,84]},
  {destination:'JFK',name:'New York John F. Kennedy',domestic:false,distance:8200,demand:'Medium',refFare:455,business:25,competition:3,seasonality:3,lf:[63,78]}
 ],
 AYT:[
  {destination:'IST',name:'Istanbul',domestic:true,distance:480,demand:'Very High',refFare:70,business:20,competition:5,seasonality:3,lf:[77,91]},
  {destination:'SAW',name:'Istanbul Sabiha Gökçen',domestic:true,distance:460,demand:'Very High',refFare:55,business:15,competition:5,seasonality:3,lf:[79,92]},
  {destination:'ESB',name:'Ankara',domestic:true,distance:410,demand:'High',refFare:65,business:20,competition:4,seasonality:4,lf:[72,89]},
  {destination:'ADB',name:'Izmir',domestic:true,distance:360,demand:'Medium',refFare:60,business:10,competition:3,seasonality:4,lf:[70,88]},
  {destination:'DIY',name:'Diyarbakır',domestic:true,distance:850,demand:'Medium',refFare:75,business:10,competition:3,seasonality:3,lf:[70,86]},
  {destination:'ASR',name:'Kayseri',domestic:true,distance:470,demand:'Medium',refFare:65,business:15,competition:3,seasonality:2,lf:[72,86]},
  {destination:'SZF',name:'Samsun Çarşamba',domestic:true,distance:720,demand:'Medium',refFare:75,business:10,competition:3,seasonality:3,lf:[70,86]},
  {destination:'DUS',name:'Düsseldorf',domestic:false,distance:2450,demand:'Very High',refFare:125,business:5,competition:5,seasonality:5,lf:[80,95]},
  {destination:'BER',name:'Berlin',domestic:false,distance:2200,demand:'Very High',refFare:120,business:5,competition:5,seasonality:5,lf:[80,95]},
  {destination:'FRA',name:'Frankfurt',domestic:false,distance:2300,demand:'Very High',refFare:125,business:10,competition:5,seasonality:5,lf:[79,94]},
  {destination:'MAN',name:'Manchester',domestic:false,distance:3130,demand:'Very High',refFare:145,business:5,competition:4,seasonality:5,lf:[79,94]},
  {destination:'LGW',name:'London Gatwick',domestic:false,distance:2900,demand:'Very High',refFare:150,business:10,competition:4,seasonality:5,lf:[79,94]},
  {destination:'AMS',name:'Amsterdam',domestic:false,distance:2650,demand:'High',refFare:135,business:10,competition:4,seasonality:5,lf:[77,92]},
  {destination:'WAW',name:'Warsaw',domestic:false,distance:1850,demand:'High',refFare:120,business:5,competition:3,seasonality:5,lf:[78,94]},
  {destination:'CPH',name:'Copenhagen',domestic:false,distance:2500,demand:'High',refFare:135,business:5,competition:3,seasonality:5,lf:[76,92]},
  {destination:'VKO',name:'Moscow Vnukovo',domestic:false,distance:2150,demand:'Very High',refFare:120,business:5,competition:5,seasonality:5,lf:[82,95]},
  {destination:'AUH',name:'Abu Dhabi',domestic:false,distance:2650,demand:'Medium',refFare:145,business:10,competition:3,seasonality:3,lf:[71,86]},
 ]
};
