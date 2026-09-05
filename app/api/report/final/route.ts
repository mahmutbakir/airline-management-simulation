
import { createClient } from "@/lib/supabase/server";
import { isInstructor } from "@/lib/auth";
import { finalScore, classification, narrative } from "@/lib/reporting/final";

export async function GET(req:Request){
  const url=new URL(req.url); const gameId=url.searchParams.get("game");
  if(!gameId)return new Response("Missing game",{status:400});
  const s=await createClient(); const {data:{user}}=await s.auth.getUser();
  if(!user)return new Response("Unauthorized",{status:401});
  const {data:game}=await s.from("games").select("*").eq("id",gameId).single();
  if(!game || (game.user_id!==user.id && !isInstructor(user.email)))return new Response("Forbidden",{status:403});
  const {data:quarters}=await s.from("quarter_results").select("quarter,result_snapshot,decision_snapshot").eq("game_id",gameId).order("quarter");
  const {data:journal}=await s.from("decision_journal").select("quarter,main_decision,reflection").eq("game_id",gameId).order("quarter");
  const q=quarters??[]; const last=(q.at(-1) as any)?.result_snapshot??{};
  const subs={financial:Number(last.financial_score??0),strategic:Number(last.strategic_fit??0),commercial:Number(last.commercial_score??0),operations:Number(last.operations_score??0),customer:Number(last.customer_score??0),resilience:Number(last.resilience_score??0)};
  const score=Number(game.final_score??finalScore(subs));
  const esc=(v:any)=>String(v??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"} as any)[m]);
  const rows=q.map((x:any)=>{const r=x.result_snapshot??{};return `<tr><td>Q${x.quarter}</td><td>${esc(r.operating_profit)}</td><td>${esc(r.cash)}</td><td>${esc(r.load_factor)}</td><td>${esc(r.cask)}</td><td>${esc(r.rask)}</td><td>${esc(r.otp)}</td><td>${esc(r.strategic_fit)}</td></tr>`}).join("");
  const jr=(journal??[]).map((j:any)=>`<section><h3>Q${j.quarter}</h3><p><b>Main decision:</b> ${esc(j.main_decision)}</p><p><b>Reflection:</b> ${esc(j.reflection)}</p></section>`).join("");
  const html=`<!doctype html><html><head><meta charset="utf-8"><title>${esc(game.airline_name)} Final Report</title>
  <style>body{font-family:Arial,sans-serif;max-width:900px;margin:32px auto;padding:0 20px;color:#172033}h1{margin-bottom:4px}.score{font-size:54px;font-weight:800}table{width:100%;border-collapse:collapse;margin:20px 0}th,td{border:1px solid #d9dee7;padding:8px;text-align:right}th:first-child,td:first-child{text-align:left}.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.card{border:1px solid #d9dee7;border-radius:12px;padding:12px}@media print{button{display:none}}@media(max-width:650px){.grid{grid-template-columns:1fr}}</style></head>
  <body><button onclick="print()">Print / Save as PDF</button><h1>${esc(game.airline_name)}</h1><p>${esc(game.business_model)} · ${esc(game.base)} · Eight-quarter management report</p>
  <div class="score">${score.toFixed(1)} / 100</div><h2>${classification(score)}</h2><p>${esc(narrative(game.business_model,subs,last))}</p>
  <div class="grid">${Object.entries(subs).map(([k,v])=>`<div class="card"><b>${esc(k)}</b><div style="font-size:28px">${Number(v).toFixed(0)}</div></div>`).join("")}</div>
  <h2>Quarter history</h2><table><thead><tr><th>Quarter</th><th>Profit</th><th>Cash</th><th>LF %</th><th>CASK</th><th>RASK</th><th>OTP %</th><th>Strategic Fit</th></tr></thead><tbody>${rows}</tbody></table>
  <h2>Decision Journal</h2>${jr||"<p>No journal entries.</p>"}</body></html>`;
  return new Response(html,{headers:{"content-type":"text/html; charset=utf-8"}});
}
