import type {BaseCode} from './types';

export const BASES:{code:BaseCode;name:string;market:number;international:number;business:number;cost:number;competition:number;pros:string[];cons:string[]}[]=[
 {code:'IST',name:'Istanbul Airport',market:5,international:5,business:5,cost:5,competition:5,pros:['Very large market','Strong connecting-passenger potential'],cons:['Very high airport costs','Very strong competition']},
 {code:'SAW',name:'Istanbul Sabiha Gökçen',market:5,international:4,business:3,cost:3,competition:5,pros:['Large Istanbul market','Strong fit with price-sensitive demand'],cons:['Intense LCC competition','Capacity pressure']},
 {code:'ESB',name:'Ankara Esenboğa',market:3,international:3,business:4,cost:2,competition:2,pros:['Relatively low competition','Stable business demand'],cons:['Smaller total market','More limited international leisure demand']},
 {code:'ADB',name:'Izmir Adnan Menderes',market:4,international:4,business:3,cost:3,competition:3,pros:['Balanced domestic/international market','Strong tourism potential'],cons:['Meaningful seasonality','Moderate business demand']},
 {code:'AYT',name:'Antalya',market:5,international:5,business:1,cost:4,competition:4,pros:['Very strong tourism demand','High international potential'],cons:['Very high seasonality','Weak business segment']}
];

export const AIRCRAFT=[
 {id:'E190E2',name:'Embraer E190-E2',lcc:'114 economy seats',fsc:'8C + 96Y seats',range:'~5,300 km',lease:210000,eff:5,role:'Thin routes',interior:'Smaller narrowbody cabin with lower total capacity.',best:['Thin domestic routes','Lower-demand international markets'],adv:['Right-sizing','Lower capacity risk'],con:['Higher unit cost than larger narrowbodies on dense routes']},
 {id:'A220300',name:'Airbus A220-300',lcc:'145 economy seats',fsc:'12C + 120Y seats',range:'~6,300 km',lease:270000,eff:5,role:'Thin-medium routes',interior:'Modern five-abreast cabin with strong passenger comfort.',best:['Thin-to-medium international routes','Business-oriented smaller markets'],adv:['Efficient','Flexible capacity'],con:['Less scale on dense trunk routes']},
 {id:'A320N',name:'Airbus A320neo',lcc:'186 economy seats',fsc:'12C + 150Y seats',range:'~6,300 km',lease:330000,eff:5,role:'Core narrowbody',interior:'Standard single-aisle cabin suitable for broad short/medium-haul use.',best:['Domestic trunk routes','Medium/high-demand European routes'],adv:['Versatile','Strong fleet-family commonality'],con:['Can be too large for thin routes']},
 {id:'B38M',name:'Boeing 737 MAX 8',lcc:'189 economy seats',fsc:'12C + 153Y seats',range:'~6,500 km',lease:330000,eff:5,role:'Core narrowbody',interior:'Single-aisle cabin with similar market role to the A320neo.',best:['Domestic trunk routes','Medium/high-demand international routes'],adv:['High capacity','Efficient'],con:['Mixed fleet with Airbus increases complexity']},
 {id:'A321N',name:'Airbus A321neo',lcc:'220 economy seats',fsc:'16C + 180Y seats',range:'~7,400 km',lease:410000,eff:5,role:'Dense routes',interior:'Longer narrowbody cabin providing materially higher seat capacity.',best:['Very dense domestic routes','High-volume European markets'],adv:['Low unit cost when full','High revenue capacity'],con:['High overcapacity risk']},
 {id:'A321LR',name:'Airbus A321LR',lcc:'206 economy seats',fsc:'16C + 168Y seats',range:'Long-range narrowbody',lease:460000,eff:4,role:'Long thin routes',interior:'Long-range narrowbody configuration trading some density for range.',best:['Longer international sectors','Long thin FSC markets'],adv:['Range','Narrowbody economics'],con:['Higher lease cost','Range capability can be wasted on short sectors']}
] as const;

export type Market={destination:string;name:string;domestic:boolean;distance:number;demand:'Medium'|'High'|'Very High';refFare:number;business:number;competition:number;seasonality:number;lf:[number,number]};
export const MARKETS:Record<BaseCode,Market[]>={
 IST:[
  {destination:'ADB',name:'Izmir',domestic:true,distance:330,demand:'Very High',refFare:65,business:35,competition:5,seasonality:2,lf:[78,90]},
  {destination:'AYT',name:'Antalya',domestic:true,distance:480,demand:'Very High',refFare:70,business:20,competition:5,seasonality:4,lf:[73,88]},
  {destination:'ESB',name:'Ankara',domestic:true,distance:380,demand:'Very High',refFare:70,business:50,competition:5,seasonality:1,lf:[80,92]},
  {destination:'TZX',name:'Trabzon',domestic:true,distance:900,demand:'High',refFare:80,business:25,competition:4,seasonality:3,lf:[75,89]},
  {destination:'GZT',name:'Gaziantep',domestic:true,distance:850,demand:'High',refFare:80,business:30,competition:4,seasonality:2,lf:[76,89]},
  {destination:'FRA',name:'Frankfurt',domestic:false,distance:1860,demand:'Very High',refFare:155,business:45,competition:5,seasonality:1,lf:[77,89]},
  {destination:'LHR',name:'London Heathrow',domestic:false,distance:2500,demand:'Very High',refFare:180,business:55,competition:5,seasonality:1,lf:[76,88]},
  {destination:'CDG',name:'Paris Charles de Gaulle',domestic:false,distance:2250,demand:'Very High',refFare:165,business:40,competition:5,seasonality:2,lf:[76,89]},
  {destination:'AMS',name:'Amsterdam',domestic:false,distance:2200,demand:'High',refFare:160,business:40,competition:4,seasonality:2,lf:[74,87]},
  {destination:'BER',name:'Berlin',domestic:false,distance:1740,demand:'High',refFare:145,business:25,competition:4,seasonality:3,lf:[73,88]},
  {destination:'FCO',name:'Rome Fiumicino',domestic:false,distance:1380,demand:'High',refFare:135,business:25,competition:4,seasonality:3,lf:[74,89]},
  {destination:'DXB',name:'Dubai',domestic:false,distance:3000,demand:'Very High',refFare:180,business:40,competition:5,seasonality:2,lf:[77,90]}
 ],
 SAW:[
  {destination:'AYT',name:'Antalya',domestic:true,distance:460,demand:'Very High',refFare:55,business:15,competition:5,seasonality:4,lf:[82,94]},
  {destination:'ADB',name:'Izmir',domestic:true,distance:330,demand:'Very High',refFare:55,business:20,competition:5,seasonality:2,lf:[83,94]},
  {destination:'TZX',name:'Trabzon',domestic:true,distance:900,demand:'High',refFare:70,business:15,competition:4,seasonality:3,lf:[76,90]},
  {destination:'GZT',name:'Gaziantep',domestic:true,distance:850,demand:'High',refFare:70,business:20,competition:4,seasonality:2,lf:[77,90]},
  {destination:'DIY',name:'Diyarbakır',domestic:true,distance:1020,demand:'High',refFare:70,business:15,competition:4,seasonality:2,lf:[76,89]},
  {destination:'FRA',name:'Frankfurt',domestic:false,distance:1900,demand:'Very High',refFare:125,business:25,competition:5,seasonality:2,lf:[80,92]},
  {destination:'DUS',name:'Düsseldorf',domestic:false,distance:2050,demand:'Very High',refFare:125,business:15,competition:4,seasonality:3,lf:[81,93]},
  {destination:'BER',name:'Berlin',domestic:false,distance:1770,demand:'High',refFare:115,business:15,competition:5,seasonality:3,lf:[78,91]},
  {destination:'AMS',name:'Amsterdam',domestic:false,distance:2250,demand:'High',refFare:130,business:25,competition:4,seasonality:2,lf:[77,90]},
  {destination:'VIE',name:'Vienna',domestic:false,distance:1300,demand:'High',refFare:105,business:25,competition:4,seasonality:2,lf:[78,90]},
  {destination:'ATH',name:'Athens',domestic:false,distance:560,demand:'Medium',refFare:85,business:15,competition:3,seasonality:3,lf:[72,87]},
  {destination:'TBS',name:'Tbilisi',domestic:false,distance:1330,demand:'High',refFare:110,business:20,competition:4,seasonality:2,lf:[76,89]}
 ],
 ESB:[
  {destination:'AYT',name:'Antalya',domestic:true,distance:410,demand:'High',refFare:65,business:20,competition:4,seasonality:4,lf:[72,87]},
  {destination:'ADB',name:'Izmir',domestic:true,distance:520,demand:'High',refFare:70,business:35,competition:3,seasonality:1,lf:[76,89]},
  {destination:'TZX',name:'Trabzon',domestic:true,distance:590,demand:'High',refFare:70,business:25,competition:3,seasonality:3,lf:[74,88]},
  {destination:'GZT',name:'Gaziantep',domestic:true,distance:520,demand:'Medium',refFare:70,business:35,competition:2,seasonality:1,lf:[72,86]},
  {destination:'DIY',name:'Diyarbakır',domestic:true,distance:670,demand:'Medium',refFare:70,business:25,competition:3,seasonality:2,lf:[71,85]},
  {destination:'FRA',name:'Frankfurt',domestic:false,distance:2200,demand:'High',refFare:145,business:35,competition:3,seasonality:2,lf:[75,88]},
  {destination:'DUS',name:'Düsseldorf',domestic:false,distance:2350,demand:'High',refFare:140,business:25,competition:3,seasonality:3,lf:[74,88]},
  {destination:'BER',name:'Berlin',domestic:false,distance:2050,demand:'High',refFare:130,business:25,competition:3,seasonality:2,lf:[73,87]},
  {destination:'AMS',name:'Amsterdam',domestic:false,distance:2450,demand:'Medium',refFare:145,business:35,competition:2,seasonality:1,lf:[70,84]},
  {destination:'BRU',name:'Brussels',domestic:false,distance:2500,demand:'Medium',refFare:150,business:40,competition:2,seasonality:1,lf:[70,84]},
  {destination:'BAK',name:'Baku',domestic:false,distance:1450,demand:'Medium',refFare:125,business:35,competition:3,seasonality:1,lf:[72,86]},
  {destination:'VIE',name:'Vienna',domestic:false,distance:1600,demand:'Medium',refFare:125,business:35,competition:2,seasonality:1,lf:[72,85]}
 ],
 ADB:[
  {destination:'IST',name:'Istanbul',domestic:true,distance:330,demand:'Very High',refFare:65,business:35,competition:5,seasonality:2,lf:[79,91]},
  {destination:'SAW',name:'Istanbul Sabiha Gökçen',domestic:true,distance:330,demand:'Very High',refFare:55,business:20,competition:5,seasonality:2,lf:[80,92]},
  {destination:'ESB',name:'Ankara',domestic:true,distance:520,demand:'High',refFare:70,business:35,competition:3,seasonality:1,lf:[76,89]},
  {destination:'AYT',name:'Antalya',domestic:true,distance:360,demand:'Medium',refFare:60,business:10,competition:3,seasonality:4,lf:[70,87]},
  {destination:'TZX',name:'Trabzon',domestic:true,distance:1100,demand:'Medium',refFare:80,business:15,competition:3,seasonality:3,lf:[71,86]},
  {destination:'DUS',name:'Düsseldorf',domestic:false,distance:2120,demand:'Very High',refFare:135,business:15,competition:4,seasonality:4,lf:[78,92]},
  {destination:'FRA',name:'Frankfurt',domestic:false,distance:1960,demand:'High',refFare:140,business:25,competition:4,seasonality:3,lf:[76,89]},
  {destination:'BER',name:'Berlin',domestic:false,distance:1900,demand:'High',refFare:125,business:15,competition:3,seasonality:4,lf:[75,90]},
  {destination:'AMS',name:'Amsterdam',domestic:false,distance:2300,demand:'High',refFare:140,business:25,competition:3,seasonality:3,lf:[74,88]},
  {destination:'VIE',name:'Vienna',domestic:false,distance:1400,demand:'Medium',refFare:110,business:25,competition:3,seasonality:2,lf:[72,86]},
  {destination:'ATH',name:'Athens',domestic:false,distance:300,demand:'Medium',refFare:85,business:15,competition:2,seasonality:3,lf:[72,87]},
  {destination:'BEG',name:'Belgrade',domestic:false,distance:1250,demand:'Medium',refFare:105,business:15,competition:2,seasonality:2,lf:[71,85]}
 ],
 AYT:[
  {destination:'IST',name:'Istanbul',domestic:true,distance:480,demand:'Very High',refFare:70,business:20,competition:5,seasonality:3,lf:[77,91]},
  {destination:'SAW',name:'Istanbul Sabiha Gökçen',domestic:true,distance:460,demand:'Very High',refFare:55,business:15,competition:5,seasonality:3,lf:[79,92]},
  {destination:'ESB',name:'Ankara',domestic:true,distance:410,demand:'High',refFare:65,business:20,competition:4,seasonality:4,lf:[72,89]},
  {destination:'ADB',name:'Izmir',domestic:true,distance:360,demand:'Medium',refFare:60,business:10,competition:3,seasonality:4,lf:[70,88]},
  {destination:'DUS',name:'Düsseldorf',domestic:false,distance:2450,demand:'Very High',refFare:125,business:5,competition:5,seasonality:5,lf:[80,95]},
  {destination:'BER',name:'Berlin',domestic:false,distance:2200,demand:'Very High',refFare:120,business:5,competition:5,seasonality:5,lf:[80,95]},
  {destination:'FRA',name:'Frankfurt',domestic:false,distance:2300,demand:'Very High',refFare:125,business:10,competition:5,seasonality:5,lf:[79,94]},
  {destination:'MAN',name:'Manchester',domestic:false,distance:3130,demand:'Very High',refFare:145,business:5,competition:4,seasonality:5,lf:[79,94]},
  {destination:'LGW',name:'London Gatwick',domestic:false,distance:2900,demand:'Very High',refFare:150,business:10,competition:4,seasonality:5,lf:[79,94]},
  {destination:'AMS',name:'Amsterdam',domestic:false,distance:2650,demand:'High',refFare:135,business:10,competition:4,seasonality:5,lf:[77,92]},
  {destination:'WAW',name:'Warsaw',domestic:false,distance:1850,demand:'High',refFare:120,business:5,competition:3,seasonality:5,lf:[78,94]},
  {destination:'CPH',name:'Copenhagen',domestic:false,distance:2500,demand:'High',refFare:135,business:5,competition:3,seasonality:5,lf:[76,92]}
 ]
};
