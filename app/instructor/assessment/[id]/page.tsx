import SignOutButton from "@/components/SignOutButton";
import { createClient } from "@/lib/supabase/server";
import { isInstructor } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
export default async function Page({params}:{params:Promise<{id:string}>}){
 const {id}=await params; const s=await createClient(); const {data:{user}}=await s.auth.getUser();
 if(!user)redirect("/auth/login"); if(!isInstructor(user.email))redirect("/student");
 const {data:g}=await s.from("games").select("*").eq("id",id).eq("mode","assessment").single(); if(!g)notFound();
 const {data:q}=await s.from("quarter_results").select("quarter,result_snapshot").eq("game_id",id).order("quarter");
 const {data:j}=await s.from("decision_journal").select("quarter,main_decision,reflection").eq("game_id",id).order("quarter");
 return <main className="shell"><div className="dashboardHeader"><h1>{g.airline_name||"Assessment"}</h1><SignOutButton /></div><p className="muted">{g.business_model} · {g.base} · {g.status}</p>
 <p><a className="btn" href={`/api/report/final?game=${g.id}`} target="_blank">Open final report</a></p>
 <div className="card"><h2>Quarter results</h2><pre>{JSON.stringify(q??[],null,2)}</pre></div>
 <div className="card" style={{marginTop:14}}><h2>Decision Journal</h2><pre>{JSON.stringify(j??[],null,2)}</pre></div></main>
}