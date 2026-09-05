import {createClient} from '@/lib/supabase/server';
import {NextResponse} from 'next/server';
export async function GET(req:Request){
 const s=await createClient(); const {data:{user}}=await s.auth.getUser();
 if(!user)return NextResponse.json({error:'Unauthorized'},{status:401});
 const mode=new URL(req.url).searchParams.get('mode');
 if(!['practice','assessment'].includes(mode||''))return NextResponse.json({error:'Invalid mode'},{status:400});
 const {data,error}=await s.from('games').select('*').eq('user_id',user.id).eq('mode',mode).in('status',['setup','active']).order('updated_at',{ascending:false}).limit(1).maybeSingle();
 return NextResponse.json(error?{error:error.message}:{game:data},{status:error?400:200});
}
