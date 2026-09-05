import { createClient } from "@/lib/supabase/server";
import { isInstructor } from "@/lib/auth";
import { redirect } from "next/navigation";
export default async function Student(){
 const s=await createClient(); const {data:{user}}=await s.auth.getUser();
 if(!user)redirect("/auth/login"); if(isInstructor(user.email))redirect("/instructor");
 const {data:games}=await s.from("games").select("id,mode,airline_name,current_quarter,status,updated_at").order("updated_at",{ascending:false});
 return <main className="shell"><div className="top"><div><h1>Student Dashboard</h1><p className="muted">{user.email}</p></div></div>
 <div className="grid"><div className="card stack"><h2>Assessment</h2><p className="muted">Quarter submissions are locked after submission. Detailed assessment history is retained.</p><a className="btn" href="/game?mode=assessment">Open Assessment simulation</a></div>
 <div className="card stack"><h2>Practice</h2><p className="muted">Practice saves persist, but granular audit logging is not required.</p><a className="btn alt" href="/game?mode=practice">Open Practice simulation</a></div></div>
 <div className="card" style={{marginTop:14}}><h2>Cloud save records</h2><pre>{JSON.stringify(games??[],null,2)}</pre></div></main>
}