import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isInstructor } from "@/lib/auth";
import CaseDWorkspace from "./CaseDWorkspace";
export default async function Page(){
 const s=await createClient(); const {data:{user}}=await s.auth.getUser();
 if(!user)redirect("/auth/login"); if(isInstructor(user.email))redirect("/instructor");
 return <CaseDWorkspace/>;
}
