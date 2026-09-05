import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { isInstructor } from "@/lib/auth";
import { redirect } from "next/navigation";
export default async function Home(){
  const supabase=await createClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(user) redirect(isInstructor(user.email)?"/instructor":"/student");
  return <main className="shell"><div className="card stack"><h1>Airline Management Simulation</h1><p className="muted">Build an airline. Make the choices fit.</p><div><Link className="btn" href="/auth/login">Sign in</Link> <Link className="btn alt" href="/auth/sign-up">Create student account</Link></div></div></main>
}