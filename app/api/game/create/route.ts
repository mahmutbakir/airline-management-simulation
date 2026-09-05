import {createClient} from '@/lib/supabase/server';
import {NextResponse} from 'next/server';
import {initialGameState} from '@/lib/simulation/types';
export async function POST(req:Request){
 const s=await createClient(); const {data:{user}}=await s.auth.getUser();
 if(!user)return NextResponse.json({error:'Unauthorized'},{status:401});
 const {mode}=await req.json(); if(!['practice','assessment'].includes(mode))return NextResponse.json({error:'Invalid mode'},{status:400});
 if(mode==='assessment'){
  const {data:existing}=await s.from('games').select('id').eq('user_id',user.id).eq('mode','assessment').in('status',['setup','active']).maybeSingle();
  if(existing)return NextResponse.json({error:'You already have an active Assessment game.'},{status:409});
 }
 const {data,error}=await s.from('games').insert({user_id:user.id,mode,status:'setup',current_quarter:1,state:initialGameState}).select().single();
 return NextResponse.json(error?{error:error.message}:{game:data},{status:error?400:200});
}
