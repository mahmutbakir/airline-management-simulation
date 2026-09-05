
import { createClient } from "@/lib/supabase/server";
import { isInstructor } from "@/lib/auth";
function csvEscape(v:any){const s=String(v??""); return `"${s.replaceAll(`"`,`""`)}"`;}
export async function GET(){
  const s=await createClient(); const {data:{user}}=await s.auth.getUser();
  if(!user || !isInstructor(user.email)) return new Response("Forbidden",{status:403});
  const {data,error}=await s.from("games").select("id,user_id,airline_name,business_model,base,current_quarter,status,active_seconds,final_score,state,updated_at").eq("mode","assessment").order("updated_at",{ascending:false});
  if(error)return new Response(error.message,{status:500});
  const headers=["game_id","user_id","airline_name","model","base","quarter","status","active_hours","final_score","revenue","profit","cash","load_factor","cask","rask","otp","strategic_fit"];
  const rows=(data??[]).map((g:any)=>{
    const q=g.state?.last_result??{};
    return [g.id,g.user_id,g.airline_name,g.business_model,g.base,g.current_quarter,g.status,((g.active_seconds||0)/3600).toFixed(2),g.final_score,q.revenue,q.operating_profit,q.cash,q.load_factor,q.cask,q.rask,q.otp,q.strategic_fit];
  });
  const body=[headers,...rows].map(r=>r.map(csvEscape).join(",")).join("\n");
  return new Response(body,{headers:{"content-type":"text/csv; charset=utf-8","content-disposition":'attachment; filename="assessment-summary.csv"'}});
}
