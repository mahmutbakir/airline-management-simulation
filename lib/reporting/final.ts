
export type FinalSubscores = {
  financial:number; strategic:number; commercial:number;
  operations:number; customer:number; resilience:number;
};

export function finalScore(s:FinalSubscores){
  return +(0.30*s.financial+0.25*s.strategic+0.15*s.commercial+0.15*s.operations+0.10*s.customer+0.05*s.resilience).toFixed(1);
}

export function classification(score:number){
  if(score>=90)return "Outstanding Airline Management";
  if(score>=80)return "Strong Performance";
  if(score>=70)return "Sound but Uneven Performance";
  if(score>=60)return "Strategically Vulnerable";
  if(score>=50)return "Major Management Challenges";
  return "Unsustainable Performance";
}

export function narrative(model:"LCC"|"FSC", s:FinalSubscores, k:any){
  const strengths:string[]=[]; const risks:string[]=[];
  if(s.financial>=80) strengths.push("financial performance and cash discipline");
  if(s.strategic>=80) strengths.push(`${model} strategic coherence`);
  if(s.operations>=80) strengths.push("operational reliability");
  if(s.commercial>=80) strengths.push("commercial and capacity decisions");
  if(s.customer>=80) strengths.push("customer performance");
  if(s.resilience>=80) strengths.push("response to disruption");
  if(s.financial<60) risks.push("weak financial sustainability");
  if(s.strategic<60) risks.push("limited fit between business model and operating choices");
  if(s.operations<60) risks.push("operational fragility");
  if(s.commercial<60) risks.push("pricing or capacity-demand mismatch");
  if(s.customer<60) risks.push("customer proposition");
  if(s.resilience<60) risks.push("limited resilience to shocks");
  const intro = `Across eight quarters, the airline demonstrated ${strengths.length?strengths.join(", "):"a mixed performance profile"}.`;
  const second = risks.length ? `The main areas requiring management attention were ${risks.join(", ")}.` : `No major structural weakness dominated the final profile.`;
  const lf = k?.load_factor!=null ? ` Average load factor was ${Number(k.load_factor).toFixed(1)}%.` : "";
  const spread = (k?.rask!=null && k?.cask!=null) ? ` The final RASK–CASK spread was ${(Number(k.rask)-Number(k.cask)).toFixed(2)} euro cents per ASK.` : "";
  return intro+" "+second+lf+spread;
}
