import {createClient} from '@/lib/supabase/server';
import {NextResponse} from 'next/server';
export async function POST(req:Request){
 const s=await createClient(); const {data:{user}}=await s.auth.getUser();
 if(!user)return NextResponse.json({error:'Unauthorized'},{status:401});
 const body=await req.json(); if(!['practice','assessment'].includes(body.mode))return NextResponse.json({error:'Invalid mode'},{status:400});
 const allowed={mode:body.mode,airline_name:body.airline_name||null,business_model:body.business_model||null,base:body.base||null,current_quarter:body.current_quarter||1,status:body.status||'setup',state:body.state||{},updated_at:new Date().toISOString()};
 if(!body.id)return NextResponse.json({error:'Game id is required'},{status:400});
 const {data,error}=await s.from('games').update(allowed).eq('id',body.id).eq('user_id',user.id).eq('mode',body.mode).select().single();
 return NextResponse.json(error?{error:error.message}:{game:data},{status:error?400:200});
}
