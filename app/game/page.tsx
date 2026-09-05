import {createClient} from '@/lib/supabase/server';
import {isInstructor} from '@/lib/auth';
import {redirect} from 'next/navigation';
import GameClient from '@/components/GameClient';
export default async function GamePage({searchParams}:{searchParams:Promise<{mode?:string}>}){
 const s=await createClient(); const {data:{user}}=await s.auth.getUser();
 if(!user)redirect('/auth/login'); if(isInstructor(user.email))redirect('/instructor');
 const sp=await searchParams; const mode=sp.mode==='assessment'?'assessment':'practice';
 return <GameClient mode={mode}/>;
}
