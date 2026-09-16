import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
const CASES=new Set(['A','B','C','D']);
export async function POST(req:Request){
 const s=await createClient(); const {data:{user}}=await s.auth.getUser();
 if(!user)return NextResponse.json({error:'Unauthorized'},{status:401});
 const b=await req.json(), caseId=String(b.caseId||'').toUpperCase(), q=Number(b.quarter);
 if(!CASES.has(caseId)||!Number.isInteger(q)||q<1||q>4)return NextResponse.json({error:'Invalid case/quarter'},{status:400});
 const {data:run,error:runErr}=await s.from('challenge_runs').select('id').eq('user_id',user.id).eq('case_id',caseId).maybeSingle();
 if(runErr||!run)return NextResponse.json({error:runErr?.message||'Challenge run not found'},{status:400});
 const row={run_id:run.id,user_id:user.id,case_id:caseId,quarter:q,engine_version:'1.0',scenario_version:'1.0',decisions:b.decisions||{},result:b.result||{},submitted_at:new Date().toISOString()};
 const {data,error}=await s.from('challenge_quarter_results').upsert(row,{onConflict:'run_id,quarter'}).select().single();
 return NextResponse.json(error?{error:error.message}:{quarter:data},{status:error?400:200});
}
