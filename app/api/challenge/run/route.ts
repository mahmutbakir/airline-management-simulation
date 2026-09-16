import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

const CASES = new Set(['A','B','C','D']);
const quarterFor = (caseId:string) => caseId === 'A' ? 2 : 1;

export async function GET(req:Request){
  const s=await createClient(); const {data:{user}}=await s.auth.getUser();
  if(!user)return NextResponse.json({error:'Unauthorized'},{status:401});
  const caseId=new URL(req.url).searchParams.get('caseId')?.toUpperCase()||'';
  if(!CASES.has(caseId))return NextResponse.json({error:'Invalid case'},{status:400});
  const {data,error}=await s.from('challenge_runs').select('*').eq('user_id',user.id).eq('case_id',caseId).maybeSingle();
  return NextResponse.json(error?{error:error.message}:{run:data},{status:error?400:200});
}

export async function POST(req:Request){
  const s=await createClient(); const {data:{user}}=await s.auth.getUser();
  if(!user)return NextResponse.json({error:'Unauthorized'},{status:401});
  const body=await req.json(); const caseId=String(body.caseId||'').toUpperCase();
  if(!CASES.has(caseId))return NextResponse.json({error:'Invalid case'},{status:400});
  const payload={user_id:user.id,case_id:caseId,engine_version:'1.0',scenario_version:'1.0',current_quarter:body.currentQuarter||quarterFor(caseId),status:body.status==='completed'?'completed':'in_progress',state:body.state||{},updated_at:new Date().toISOString(),completed_at:body.status==='completed'?new Date().toISOString():null};
  const {data,error}=await s.from('challenge_runs').upsert(payload,{onConflict:'user_id,case_id'}).select().single();
  return NextResponse.json(error?{error:error.message}:{run:data},{status:error?400:200});
}
