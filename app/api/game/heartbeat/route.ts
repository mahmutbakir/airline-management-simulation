import {createClient} from '@/lib/supabase/server';
import {NextResponse} from 'next/server';
export async function POST(req:Request){
 const s=await createClient(); const {data:{user}}=await s.auth.getUser();
 if(!user)return NextResponse.json({error:'Unauthorized'},{status:401});
 const {gameId,seconds=60}=await req.json();
 const {error}=await s.rpc('add_assessment_activity_time',{p_game_id:gameId,p_seconds:Math.min(120,Math.max(1,Number(seconds)||60))});
 return NextResponse.json(error?{error:error.message}:{ok:true},{status:error?400:200});
}
