import {createClient} from '@/lib/supabase/server';
import {isInstructor} from '@/lib/auth';
import {redirect,notFound} from 'next/navigation';
export default async function InstructorGame({params}:{params:Promise<{id:string}>}){
 const s=await createClient();const {data:{user}}=await s.auth.getUser();if(!user)redirect('/auth/login');if(!isInstructor(user.email))redirect('/student');
 const {id}=await params;const {data:game}=await s.from('games').select('*').eq('id',id).single();if(!game)notFound();
 const {data:profile}=await s.from('profiles').select('email').eq('id',game.user_id).maybeSingle();
 const {data:quarters}=await s.from('quarter_results').select('quarter,result_snapshot,created_at').eq('game_id',id).order('quarter');
 const {data:journals}=await s.from('decision_journal').select('quarter,main_decision,reflection').eq('game_id',id).order('quarter');
 const jmap=new Map((journals??[]).map(j=>[j.quarter,j]));
 return <main className="shell stack"><div className="card"><h1>{game.airline_name||'Assessment Game'}</h1><p className="muted">{profile?.email||game.user_id} · {game.business_model||'—'} · {game.base||'—'} · {game.status}</p><div className="metrics"><div className="metric"><small>Quarter</small><strong>{game.current_quarter}/8</strong></div><div className="metric"><small>Active play time</small><strong>{(game.active_seconds/3600).toFixed(1)} h</strong></div><div className="metric"><small>Final score</small><strong>{game.final_score??'—'}</strong></div><div className="metric"><small>Emergency financing</small><strong>{game.emergency_financing_count}</strong></div></div></div>
 <section className="card stack"><h2>Quarter History</h2>{(quarters??[]).map((q:any)=>{const r=q.result_snapshot||{};const j=jmap.get(q.quarter);return <div className="card" key={q.quarter}><h3>Q{q.quarter} · {r.eventName||''}</h3><div className="pills"><span className="pill">Profit {Number(r.operatingProfit||0).toLocaleString('en-US',{style:'currency',currency:'EUR',maximumFractionDigits:0})}</span><span className="pill">LF {Number(r.loadFactor||0).toFixed(1)}%</span><span className="pill">RASK {(Number(r.rask||0)*100).toFixed(2)} €c</span><span className="pill">CASK {(Number(r.cask||0)*100).toFixed(2)} €c</span><span className="pill">Strategic Fit {Number(r.strategicFit||0).toFixed(0)}</span></div>{j&&<><p><b>Main decision:</b> {j.main_decision}</p><p><b>Reflection:</b> {j.reflection}</p></>}</div>})}</section></main>
}
