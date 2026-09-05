
import { createClient } from "@/lib/supabase/server";
import { isInstructor } from "@/lib/auth";
function esc(v:any){const s=String(v??"");return `"${s.replaceAll(`"`,`""`)}"`;}
export async function GET(){
 const s=await createClient(); const {data:{user}}=await s.auth.getUser();
 if(!user || !isInstructor(user.email))return new Response("Forbidden",{status:403});
 const {data,error}=await s.from("quarter_results").select("game_id,user_id,quarter,result_snapshot,created_at").order("created_at");
 if(error)return new Response(error.message,{status:500});
 const h=["game_id","user_id","quarter","revenue","operating_cost","operating_profit","cash","passengers","load_factor","cask","rask","otp","cancellation_rate","financial_score","commercial_score","operations_score","customer_score","resilience_score","strategic_fit"];
 const rows=(data??[]).map((x:any)=>{const r=x.result_snapshot??{}; return [x.game_id,x.user_id,x.quarter,r.revenue,r.operating_cost,r.operating_profit,r.cash,r.passengers,r.load_factor,r.cask,r.rask,r.otp,r.cancellation_rate,r.financial_score,r.commercial_score,r.operations_score,r.customer_score,r.resilience_score,r.strategic_fit]});
 const body=[h,...rows].map(r=>r.map(esc).join(",")).join("\n");
 return new Response(body,{headers:{"content-type":"text/csv; charset=utf-8","content-disposition":'attachment; filename="assessment-quarterly.csv"'}});
}
