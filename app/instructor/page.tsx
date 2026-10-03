import SignOutButton from "@/components/SignOutButton";
import { createClient } from "@/lib/supabase/server";
import { isInstructor } from "@/lib/auth";
import { redirect } from "next/navigation";
export default async function Instructor(){
 const s=await createClient(); const {data:{user}}=await s.auth.getUser();
 if(!user)redirect("/auth/login"); if(!isInstructor(user.email))redirect("/student");
 const {data:games}=await s.from("games").select("id,user_id,mode,airline_name,business_model,base,current_quarter,status,active_seconds,final_score,updated_at").eq("mode","assessment").order("updated_at",{ascending:false});
 const rows=games??[];
const ids=[...new Set(rows.map(x=>x.user_id))];
const {data:profiles}=ids.length
  ?await s.from('profiles').select('id,email,name').in('id',ids)
  :{data:[] as any[]};
const profilesMap=new Map((profiles??[]).map((p:any)=>[p.id,{email:p.email,name:p.name}]));
 const completed=rows.filter(x=>x.status==="completed"); const avg=completed.length?completed.reduce((a,x)=>a+(Number(x.final_score)||0),0)/completed.length:0;
 return <main className="shell"><div className="dashboardHeader"><div><h1>Instructor Dashboard</h1><p className="muted">Authorized account: mahmut.bakir@samsun.edu.tr</p></div><SignOutButton /></div><p><a className="btn" href="/api/instructor/export-summary">Export summary CSV</a> <a className="btn alt" href="/api/instructor/export-quarterly">Export quarterly CSV</a></p>
 <div className="kpis"><div className="card"><b>Assessment games</b><h2>{rows.length}</h2></div><div className="card"><b>Completed</b><h2>{completed.length}</h2></div><div className="card"><b>Active</b><h2>{rows.filter(x=>x.status==="active").length}</h2></div><div className="card"><b>Average final score</b><h2>{avg.toFixed(1)}</h2></div></div>
 <div className="card" style={{marginTop:14,overflowX:"auto"}}><h2>Assessment records</h2><table cellPadding="8"><thead><tr><th>Student</th><th>Airline</th><th>Model</th><th>Base</th><th>Quarter</th><th>Status</th><th>Active time</th><th>Score</th><th></th></tr></thead><tbody>{rows.map(g=><tr key={g.id}><td>
  <b>{profilesMap.get(g.user_id)?.name||"—"}</b>
  <br />
  <small>{profilesMap.get(g.user_id)?.email||g.user_id}</small>
</td><td><a href={`/instructor/assessment/${g.id}`}>{g.airline_name||"—"}</a></td><td>{g.business_model||"—"}</td><td>{g.base||"—"}</td><td>{g.current_quarter}</td><td>{g.status}</td><td>{Math.round((g.active_seconds||0)/360)/10} h</td><td>{g.final_score??"—"}</td><td><a href={`/instructor/game/${g.id}`}>View</a></td></tr>)}</tbody></table></div></main>
}
