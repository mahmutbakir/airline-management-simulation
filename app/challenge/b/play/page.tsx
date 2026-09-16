import { redirect } from 'next/navigation';
import { isInstructor } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import CaseBWorkspace from './CaseBWorkspace';
export default async function CaseBPlayPage(){const s=await createClient();const {data:{user}}=await s.auth.getUser();if(!user)redirect('/auth/login');if(isInstructor(user.email))redirect('/instructor');return <CaseBWorkspace/>}
